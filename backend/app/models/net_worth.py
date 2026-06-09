from datetime import date
from decimal import Decimal

from sqlalchemy import Date, ForeignKey, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class NetWorthSnapshot(Base):
    __tablename__ = "net_worth_snapshots"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    snapshot_date: Mapped[date] = mapped_column(Date, index=True)
    assets_total: Mapped[Decimal] = mapped_column(Numeric(14, 2))
    liabilities_total: Mapped[Decimal] = mapped_column(Numeric(14, 2))

    user: Mapped["User"] = relationship(back_populates="net_worth_snapshots")

    @property
    def net_worth(self) -> Decimal:
        return self.assets_total - self.liabilities_total
