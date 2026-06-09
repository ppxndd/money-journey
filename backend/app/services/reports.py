from calendar import monthrange
from datetime import date, datetime, time, timezone
from decimal import Decimal

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.transaction import Transaction, TransactionType
from app.schemas.report import CategoryTotal, MonthlyReport


def _month_bounds(year: int, month: int) -> tuple[datetime, datetime]:
    start = datetime(year, month, 1, tzinfo=timezone.utc)
    last_day = monthrange(year, month)[1]
    end = datetime(year, month, last_day, 23, 59, 59, tzinfo=timezone.utc)
    return start, end


def generate_monthly_report(db: Session, user_id: int, year: int, month: int) -> MonthlyReport:
    start, end = _month_bounds(year, month)

    income = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == TransactionType.income,
            Transaction.date_time >= start,
            Transaction.date_time <= end,
        )
        .scalar()
    )
    spending = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == TransactionType.expense,
            Transaction.date_time >= start,
            Transaction.date_time <= end,
        )
        .scalar()
    )

    income = Decimal(income)
    spending = Decimal(spending)
    net = income - spending

    category_rows = (
        db.query(
            Transaction.category_id,
            func.sum(Transaction.amount).label("total"),
        )
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == TransactionType.expense,
            Transaction.date_time >= start,
            Transaction.date_time <= end,
        )
        .group_by(Transaction.category_id)
        .order_by(func.sum(Transaction.amount).desc())
        .limit(5)
        .all()
    )

    from app.models.category import Category

    top_categories: list[CategoryTotal] = []
    for category_id, total in category_rows:
        category = db.query(Category).filter(Category.id == category_id).first()
        if not category:
            continue
        percentage = float((Decimal(total) / spending * 100) if spending > 0 else 0)
        top_categories.append(
            CategoryTotal(
                category_id=category_id,
                category_name=category.name,
                total=Decimal(total),
                percentage=round(percentage, 1),
            )
        )

    prev_month = month - 1 if month > 1 else 12
    prev_year = year if month > 1 else year - 1
    prev_start, prev_end = _month_bounds(prev_year, prev_month)
    prev_spending = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == TransactionType.expense,
            Transaction.date_time >= prev_start,
            Transaction.date_time <= prev_end,
        )
        .scalar()
    )
    prev_spending = Decimal(prev_spending)
    change_percent = None
    if prev_spending > 0:
        change_percent = round(float((spending - prev_spending) / prev_spending * 100), 1)

    return MonthlyReport(
        year=year,
        month=month,
        total_income=income,
        total_spending=spending,
        net=net,
        top_categories=top_categories,
        previous_month_spending=prev_spending if prev_spending > 0 else None,
        spending_change_percent=change_percent,
    )
