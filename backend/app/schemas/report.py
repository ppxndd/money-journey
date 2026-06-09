from decimal import Decimal

from pydantic import BaseModel


class CategoryTotal(BaseModel):
    category_id: int
    category_name: str
    total: Decimal
    percentage: float


class MonthlyReport(BaseModel):
    year: int
    month: int
    total_income: Decimal
    total_spending: Decimal
    net: Decimal
    top_categories: list[CategoryTotal]
    previous_month_spending: Decimal | None
    spending_change_percent: float | None
