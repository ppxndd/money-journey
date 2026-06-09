from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field

from app.models.transaction import TransactionType


class TransactionCreate(BaseModel):
    type: TransactionType
    amount: Decimal = Field(gt=0, decimal_places=2)
    category_id: int
    subcategory_id: int | None = None
    date_time: datetime
    note: str | None = None


class TransactionUpdate(BaseModel):
    type: TransactionType | None = None
    amount: Decimal | None = Field(default=None, gt=0, decimal_places=2)
    category_id: int | None = None
    subcategory_id: int | None = None
    date_time: datetime | None = None
    note: str | None = None


class CategoryBrief(BaseModel):
    id: int
    name: str

    model_config = {"from_attributes": True}


class TransactionOut(BaseModel):
    id: int
    type: TransactionType
    amount: Decimal
    category_id: int
    subcategory_id: int | None
    date_time: datetime
    note: str | None
    category: CategoryBrief
    subcategory: CategoryBrief | None = None

    model_config = {"from_attributes": True}
