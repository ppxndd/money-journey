from datetime import datetime, timedelta, timezone
from enum import Enum

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.auth.deps import get_current_user
from app.database import get_db
from app.models.category import Category
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.transaction import TransactionCreate, TransactionOut, TransactionUpdate

router = APIRouter(prefix="/transactions", tags=["transactions"])


class TimelinePeriod(str, Enum):
    day = "day"
    week = "week"
    month = "month"


def _period_start(period: TimelinePeriod) -> datetime:
    now = datetime.now(timezone.utc)
    if period == TimelinePeriod.day:
        return now.replace(hour=0, minute=0, second=0, microsecond=0)
    if period == TimelinePeriod.week:
        return (now - timedelta(days=now.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
    return now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)


def _validate_categories(
    db: Session,
    user_id: int,
    category_id: int,
    subcategory_id: int | None,
) -> None:
    category = db.query(Category).filter(Category.id == category_id, Category.user_id == user_id).first()
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    if subcategory_id:
        subcategory = (
            db.query(Category)
            .filter(Category.id == subcategory_id, Category.user_id == user_id)
            .first()
        )
        if not subcategory or subcategory.parent_id != category_id:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid subcategory")


@router.get("", response_model=list[TransactionOut])
def list_transactions(
    period: TimelinePeriod = Query(default=TimelinePeriod.month),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    start = _period_start(period)
    transactions = (
        db.query(Transaction)
        .options(joinedload(Transaction.category), joinedload(Transaction.subcategory))
        .filter(Transaction.user_id == current_user.id, Transaction.date_time >= start)
        .order_by(Transaction.date_time.desc())
        .all()
    )
    return transactions


@router.post("", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _validate_categories(db, current_user.id, payload.category_id, payload.subcategory_id)

    transaction = Transaction(
        user_id=current_user.id,
        type=payload.type,
        amount=payload.amount,
        category_id=payload.category_id,
        subcategory_id=payload.subcategory_id,
        date_time=payload.date_time,
        note=payload.note,
    )
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    return (
        db.query(Transaction)
        .options(joinedload(Transaction.category), joinedload(Transaction.subcategory))
        .filter(Transaction.id == transaction.id)
        .first()
    )


@router.patch("/{transaction_id}", response_model=TransactionOut)
def update_transaction(
    transaction_id: int,
    payload: TransactionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    transaction = (
        db.query(Transaction)
        .filter(Transaction.id == transaction_id, Transaction.user_id == current_user.id)
        .first()
    )
    if not transaction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")

    updates = payload.model_dump(exclude_unset=True)
    category_id = updates.get("category_id", transaction.category_id)
    subcategory_id = updates.get("subcategory_id", transaction.subcategory_id)
    if "category_id" in updates or "subcategory_id" in updates:
        _validate_categories(db, current_user.id, category_id, subcategory_id)

    for key, value in updates.items():
        setattr(transaction, key, value)

    db.commit()
    db.refresh(transaction)
    return (
        db.query(Transaction)
        .options(joinedload(Transaction.category), joinedload(Transaction.subcategory))
        .filter(Transaction.id == transaction.id)
        .first()
    )


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    transaction = (
        db.query(Transaction)
        .filter(Transaction.id == transaction_id, Transaction.user_id == current_user.id)
        .first()
    )
    if not transaction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")
    db.delete(transaction)
    db.commit()
