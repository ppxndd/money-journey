from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.database import get_db
from app.models.transaction import Transaction, TransactionType
from app.models.user import User
from app.schemas.report import CategoryTotal, MonthlyReport
from app.services.reports import generate_monthly_report

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/monthly", response_model=MonthlyReport)
def monthly_report(
    year: int | None = Query(default=None),
    month: int | None = Query(default=None, ge=1, le=12),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    today = date.today()
    target_year = year or today.year
    target_month = month or today.month
    return generate_monthly_report(db, current_user.id, target_year, target_month)


@router.get("/category-breakdown", response_model=list[CategoryTotal])
def category_breakdown(
    year: int | None = Query(default=None),
    month: int | None = Query(default=None, ge=1, le=12),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from app.services.reports import _month_bounds
    from app.models.category import Category
    from decimal import Decimal

    today = date.today()
    target_year = year or today.year
    target_month = month or today.month
    start, end = _month_bounds(target_year, target_month)

    rows = (
        db.query(
            Transaction.category_id,
            func.sum(Transaction.amount).label("total"),
        )
        .filter(
            Transaction.user_id == current_user.id,
            Transaction.type == TransactionType.expense,
            Transaction.date_time >= start,
            Transaction.date_time <= end,
        )
        .group_by(Transaction.category_id)
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )

    total_spending = sum(Decimal(row.total) for row in rows)
    results: list[CategoryTotal] = []
    for category_id, total in rows:
        category = db.query(Category).filter(Category.id == category_id).first()
        if not category:
            continue
        amount = Decimal(total)
        percentage = float((amount / total_spending * 100) if total_spending > 0 else 0)
        results.append(
            CategoryTotal(
                category_id=category_id,
                category_name=category.name,
                total=amount,
                percentage=round(percentage, 1),
            )
        )
    return results
