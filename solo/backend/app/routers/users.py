from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..deps import get_current_user, get_db
from ..models import User
from ..schemas import UserOut, UserPatch

router = APIRouter(tags=["users"])


@router.get("/me", response_model=UserOut)
def get_me(user: User = Depends(get_current_user)):
    return user


@router.patch("/me", response_model=UserOut)
def patch_me(
    body: UserPatch,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if body.first_name is not None:
        user.first_name = body.first_name
    if body.gender is not None:
        user.gender = body.gender
    db.commit()
    db.refresh(user)
    return user
