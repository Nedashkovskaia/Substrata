from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, Analytics
from ..schemas import UserOut, AnalyticsOut
from typing import List

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/me", response_model=UserOut)
def get_current_user(db: Session = Depends(get_db)):
    user = db.query(User).filter(User.is_current_user == True).first()
    if not user:
        raise HTTPException(status_code=404, detail="Current user not found")
    return user


@router.get("/team", response_model=List[UserOut])
def get_team(db: Session = Depends(get_db)):
    return db.query(User).order_by(User.id).all()


@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.get("/me/analytics", response_model=AnalyticsOut)
def get_my_analytics(db: Session = Depends(get_db)):
    user = db.query(User).filter(User.is_current_user == True).first()
    if not user:
        raise HTTPException(status_code=404, detail="Current user not found")
    analytics = db.query(Analytics).filter(Analytics.user_id == user.id).first()
    if not analytics:
        raise HTTPException(status_code=404, detail="Analytics not found")
    return analytics
