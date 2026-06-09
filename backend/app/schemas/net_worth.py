from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field


class NetWorthCreate(BaseModel):
    snapshot_date: date
    assets_total: Decimal = Field(ge=0, decimal_places=2)
    liabilities_total: Decimal = Field(ge=0, decimal_places=2)


class NetWorthOut(BaseModel):
    id: int
    snapshot_date: date
    assets_total: Decimal
    liabilities_total: Decimal
    net_worth: Decimal

    model_config = {"from_attributes": True}
