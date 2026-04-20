from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models import Signal
from ..schemas import SignalOut

router = APIRouter(prefix="/api/signals", tags=["signals"])


@router.get("", response_model=List[SignalOut])
def list_signals(
    date_group: Optional[str] = Query(None),
    unread_only: bool = Query(False),
    db: Session = Depends(get_db),
):
    q = db.query(Signal)
    if date_group:
        q = q.filter(Signal.date_group == date_group)
    if unread_only:
        q = q.filter(Signal.is_unread == True)
    return q.order_by(Signal.id).all()


@router.get("/today", response_model=List[SignalOut])
def get_today_signals(db: Session = Depends(get_db)):
    return db.query(Signal).filter(Signal.date_group == "Today").all()


@router.patch("/{signal_id}/read")
def mark_signal_read(signal_id: str, db: Session = Depends(get_db)):
    signal = db.query(Signal).filter(Signal.id == signal_id).first()
    if not signal:
        raise HTTPException(status_code=404, detail="Signal not found")
    signal.is_unread = False
    db.commit()
    return {"id": signal_id, "is_unread": False}


@router.patch("/read-all")
def mark_all_read(db: Session = Depends(get_db)):
    db.query(Signal).filter(Signal.is_unread == True).update({"is_unread": False})
    db.commit()
    return {"message": "All signals marked as read"}
