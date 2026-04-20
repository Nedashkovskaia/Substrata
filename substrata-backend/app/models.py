from sqlalchemy import (
    Column, Integer, String, Boolean, Float, Text, ForeignKey, DateTime
)
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base


class User(Base):
    __tablename__ = "users"

    id              = Column(Integer, primary_key=True, index=True)
    name            = Column(String, nullable=False)
    email           = Column(String, unique=True, nullable=False)
    title           = Column(String)
    role            = Column(String, default="ae")  # ae | manager | cs | admin
    avatar_url      = Column(String)
    profile_completion_pct = Column(Integer, default=0)
    is_current_user = Column(Boolean, default=False)
    created_at      = Column(DateTime, default=datetime.utcnow)

    owned_companies = relationship("Company", back_populates="owner")


class Company(Base):
    __tablename__ = "companies"

    id                  = Column(String, primary_key=True)   # C1, C2, ...
    name                = Column(String, nullable=False)
    industry            = Column(String)
    logo                = Column(String)
    stage               = Column(String)  # Discovery | Negotiations | Closed Won | Closed Lost
    deal_value          = Column(Integer)           # raw integer, cents-free (e.g. 94000)
    deal_value_display  = Column(String)            # "$94,000"
    owner_id            = Column(Integer, ForeignKey("users.id"))
    risk_level          = Column(String, default="low")  # none | low | medium | high
    days_since_contact  = Column(Integer)
    last_contact        = Column(String)
    created_at          = Column(DateTime, default=datetime.utcnow)

    owner        = relationship("User", back_populates="owned_companies")
    contacts     = relationship("Contact", back_populates="company", cascade="all, delete-orphan")
    emails       = relationship("EmailThread", back_populates="company", cascade="all, delete-orphan")
    meetings     = relationship("Meeting", back_populates="company", cascade="all, delete-orphan")
    signals      = relationship("Signal", back_populates="company_rel", cascade="all, delete-orphan")


class Contact(Base):
    __tablename__ = "contacts"

    id         = Column(String, primary_key=True)   # C1-P1
    company_id = Column(String, ForeignKey("companies.id"))
    name       = Column(String, nullable=False)
    title      = Column(String)
    email      = Column(String)
    side       = Column(String)   # us | them
    avatar_src = Column(String)
    avatar_bg  = Column(String)

    company = relationship("Company", back_populates="contacts")


class EmailThread(Base):
    __tablename__ = "email_threads"

    id         = Column(String, primary_key=True)   # C1-E1
    company_id = Column(String, ForeignKey("companies.id"))
    subject    = Column(String, nullable=False)

    company  = relationship("Company", back_populates="emails")
    messages = relationship("EmailMessage", back_populates="thread", order_by="EmailMessage.position", cascade="all, delete-orphan")


class EmailMessage(Base):
    __tablename__ = "email_messages"

    id        = Column(Integer, primary_key=True, autoincrement=True)
    thread_id = Column(String, ForeignKey("email_threads.id"))
    from_name = Column(String, nullable=False)
    sent_at   = Column(String)   # keep as string (e.g. "Apr 8, 10:02 AM")
    body      = Column(Text, nullable=False)
    position  = Column(Integer, default=0)

    thread = relationship("EmailThread", back_populates="messages")


class Meeting(Base):
    __tablename__ = "meetings"

    id             = Column(String, primary_key=True)   # C1-M1
    company_id     = Column(String, ForeignKey("companies.id"))
    title          = Column(String, nullable=False)
    meeting_type   = Column(String)   # Intro | Demo | Contract Review | Closing | Follow-Up
    meeting_date   = Column(String)   # "Apr 1, 2026"
    meeting_time   = Column(String)   # "3:00 PM"
    platform       = Column(String)
    duration_mins  = Column(Integer)

    company      = relationship("Company", back_populates="meetings")
    participants = relationship("MeetingParticipant", back_populates="meeting", cascade="all, delete-orphan")
    transcript   = relationship("TranscriptLine", back_populates="meeting", order_by="TranscriptLine.position", cascade="all, delete-orphan")


class MeetingParticipant(Base):
    __tablename__ = "meeting_participants"

    id         = Column(Integer, primary_key=True, autoincrement=True)
    meeting_id = Column(String, ForeignKey("meetings.id"))
    name       = Column(String, nullable=False)
    title      = Column(String)
    company    = Column(String)
    side       = Column(String)   # us | them

    meeting = relationship("Meeting", back_populates="participants")


class TranscriptLine(Base):
    __tablename__ = "transcript_lines"

    id         = Column(Integer, primary_key=True, autoincrement=True)
    meeting_id = Column(String, ForeignKey("meetings.id"))
    speaker    = Column(String, nullable=False)
    text       = Column(Text, nullable=False)
    position   = Column(Integer, default=0)

    meeting = relationship("Meeting", back_populates="transcript")


class Signal(Base):
    __tablename__ = "signals"

    id            = Column(String, primary_key=True)   # s1, s2, ...
    company_id    = Column(String, ForeignKey("companies.id"), nullable=True)
    company_name  = Column(String, nullable=False)

    company_rel   = relationship("Company", back_populates="signals", foreign_keys=[company_id])
    company_logo  = Column(String, nullable=True)
    event_type    = Column(String, nullable=False)
    icon_key      = Column(String)
    event_count   = Column(Integer, nullable=True)
    count_variant = Column(String, nullable=True)   # high | low | null
    timestamp     = Column(String)
    date_group    = Column(String)   # Today | Yesterday
    related_to    = Column(String)
    is_unread     = Column(Boolean, default=False)


class CalendarEvent(Base):
    __tablename__ = "calendar_events"

    id            = Column(Integer, primary_key=True, autoincrement=True)
    title         = Column(String, nullable=False)
    event_time    = Column(String)   # "09:00 AM"
    event_date    = Column(String)   # "Today" | "Tomorrow" | "Wed Apr 22" etc.
    platform      = Column(String)
    priority      = Column(String, default="regular")  # regular | important | routine | follow-up | high
    company_id    = Column(String, ForeignKey("companies.id"), nullable=True)
    ai_coaching   = Column(Boolean, default=False)


class PipelineSnapshot(Base):
    __tablename__ = "pipeline_snapshots"

    id                  = Column(Integer, primary_key=True, autoincrement=True)
    total_value         = Column(String)   # "$3.5M"
    total_deals         = Column(Integer)
    wow_change          = Column(String)   # "+12%"
    win_rate            = Column(Float)
    win_rate_delta      = Column(String)   # "+2.1 pp"
    win_rate_period     = Column(String)   # "30-day rolling"
    avg_deal_cycle_days = Column(Integer)
    avg_deal_cycle_delta= Column(Integer)
    deals_at_risk       = Column(Integer)
    snapshot_date       = Column(String)

    stages = relationship("PipelineStage", back_populates="snapshot", cascade="all, delete-orphan")


class PipelineStage(Base):
    __tablename__ = "pipeline_stages"

    id          = Column(Integer, primary_key=True, autoincrement=True)
    snapshot_id = Column(Integer, ForeignKey("pipeline_snapshots.id"))
    stage_id    = Column(String)   # discovery | negotiations | closed-won | closed-lost
    label       = Column(String)
    count       = Column(Integer)
    value       = Column(String)   # "$2.1M"
    wow         = Column(String)   # "+22"
    trend       = Column(String)   # up | down

    snapshot = relationship("PipelineSnapshot", back_populates="stages")


class Analytics(Base):
    __tablename__ = "analytics"

    id                  = Column(Integer, primary_key=True, autoincrement=True)
    user_id             = Column(Integer, ForeignKey("users.id"), unique=True)
    emails_analyzed     = Column(Integer, default=0)
    meetings_analyzed   = Column(Integer, default=0)
    ai_learning_score   = Column(Integer, default=0)   # 0–100
    updated_at          = Column(DateTime, default=datetime.utcnow)
