import secrets
import string

from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..models import Couple, User


def get_active_couple(db: Session, user_id: int) -> Couple | None:
    """Активная пара пользователя (он может быть стороной A или B)."""
    return (
        db.query(Couple)
        .filter(
            Couple.status == "active",
            or_(Couple.user_a_id == user_id, Couple.user_b_id == user_id),
        )
        .order_by(Couple.id.desc())
        .first()
    )


def get_partner(db: Session, couple: Couple, user_id: int) -> User | None:
    partner_id = couple.user_b_id if couple.user_a_id == user_id else couple.user_a_id
    return db.get(User, partner_id) if partner_id else None


def generate_invite_code() -> str:
    alphabet = string.ascii_uppercase + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(6))
