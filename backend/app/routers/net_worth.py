from decimal import Decimal

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.database import get_db
from app.models.net_worth import NetWorthSnapshot
from app.models.user import User
from app.schemas.net_worth import NetWorthCreate, NetWorthOut

router = APIRouter(prefix="/net-worth", tags=["net-worth"])


def _to_out(snapshot: NetWorthSnapshot) -> NetWorthOut:
    return NetWorthOut(
        id=snapshot.id,
        snapshot_date=snapshot.snapshot_date,
        assets_total=snapshot.assets_total,
        liabilities_total=snapshot.liabilities_total,
        net_worth=snapshot.net_worth,
    )


@router.get("", response_model=list[NetWorthOut])
def list_snapshots(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    snapshots = (
        db.query(NetWorthSnapshot)
        .filter(NetWorthSnapshot.user_id == current_user.id)
        .order_by(NetWorthSnapshot.snapshot_date.desc())
        .all()
    )
    return [_to_out(snapshot) for snapshot in snapshots]


@router.post("", response_model=NetWorthOut, status_code=status.HTTP_201_CREATED)
def create_snapshot(
    payload: NetWorthCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    snapshot = NetWorthSnapshot(
        user_id=current_user.id,
        snapshot_date=payload.snapshot_date,
        assets_total=payload.assets_total,
        liabilities_total=payload.liabilities_total,
    )
    db.add(snapshot)
    db.commit()
    db.refresh(snapshot)
    return _to_out(snapshot)
