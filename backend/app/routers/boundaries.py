from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db
from ..models import Boundary, User
from ..schemas import BoundaryOut, BoundaryPatch
from ..services.couples import get_active_couple

router = APIRouter(prefix="/boundaries", tags=["boundaries"])

# Договорённости по умолчанию — включаются при первом запросе пары.
DEFAULT_RULES = [
    "pause_no_offense",
    "no_pressure",
    "pausa_first",
    "green_only_spicy",
    "red_closes_topic",
    "not_stress_relief",
    "talk_after",
    "slip_is_info",
]


@router.get("", response_model=list[BoundaryOut])
def get_boundaries(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    couple = get_active_couple(db, user.id)
    if couple is None:
        return []
    rules = db.query(Boundary).filter(Boundary.couple_id == couple.id).all()
    if not rules:
        rules = [Boundary(couple_id=couple.id, rule_key=key, enabled=True) for key in DEFAULT_RULES]
        db.add_all(rules)
        db.commit()
        for r in rules:
            db.refresh(r)
    return rules


@router.patch("/{boundary_id}", response_model=BoundaryOut)
def patch_boundary(
    boundary_id: int,
    body: BoundaryPatch,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    couple = get_active_couple(db, user.id)
    rule = db.get(Boundary, boundary_id)
    if rule is None or couple is None or rule.couple_id != couple.id:
        raise HTTPException(status_code=404, detail="Правило не найдено")
    rule.enabled = body.enabled
    db.commit()
    db.refresh(rule)
    return rule
