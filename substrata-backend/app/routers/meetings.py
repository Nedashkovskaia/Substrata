from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List
from ..database import get_db
from ..models import Meeting, CalendarEvent
from ..schemas import MeetingOut, CalendarEventOut

router = APIRouter(prefix="/api/meetings", tags=["meetings"])


_DATE_ORDER = {"Today": 0, "Tomorrow": 1, "Mon": 2, "Tue": 3, "Wed": 4, "Thu": 5, "Fri": 6, "Sat": 7, "Sun": 8}


def _time_sort_key(t: str) -> int:
    """Convert '03:00 PM' → minutes since midnight for sorting."""
    if not t:
        return 0
    try:
        parts = t.strip().split()
        hm = parts[0].split(":")
        h, m = int(hm[0]), int(hm[1])
        period = parts[1].upper() if len(parts) > 1 else "AM"
        if period == "PM" and h != 12:
            h += 12
        elif period == "AM" and h == 12:
            h = 0
        return h * 60 + m
    except Exception:
        return 0


@router.get("/calendar", response_model=List[CalendarEventOut])
def get_calendar(db: Session = Depends(get_db)):
    events = db.query(CalendarEvent).all()
    events.sort(key=lambda e: (_DATE_ORDER.get(e.event_date, 99), _time_sort_key(e.event_time or "")))
    return events


@router.patch("/calendar/{event_id}/ai-coaching")
def toggle_ai_coaching(event_id: int, db: Session = Depends(get_db)):
    event = db.query(CalendarEvent).filter(CalendarEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    event.ai_coaching = not event.ai_coaching
    db.commit()
    return {"id": event_id, "ai_coaching": event.ai_coaching}


@router.get("/{meeting_id}", response_model=MeetingOut)
def get_meeting(meeting_id: str, db: Session = Depends(get_db)):
    meeting = (
        db.query(Meeting)
        .options(
            joinedload(Meeting.participants),
            joinedload(Meeting.transcript),
        )
        .filter(Meeting.id == meeting_id)
        .first()
    )
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting


@router.get("/company/{company_id}", response_model=List[MeetingOut])
def get_company_meetings(company_id: str, db: Session = Depends(get_db)):
    meetings = (
        db.query(Meeting)
        .options(
            joinedload(Meeting.participants),
            joinedload(Meeting.transcript),
        )
        .filter(Meeting.company_id == company_id)
        .all()
    )
    return meetings
