from pydantic import BaseModel
from typing import Optional, List


# ─── Users ────────────────────────────────────────────────────────────────────

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    title: Optional[str]
    role: str
    avatar_url: Optional[str]
    profile_completion_pct: int
    is_current_user: bool

    model_config = {"from_attributes": True}


# ─── Contacts ─────────────────────────────────────────────────────────────────

class ContactOut(BaseModel):
    id: str
    company_id: Optional[str]
    name: str
    title: Optional[str]
    email: Optional[str]
    side: Optional[str]
    avatar_src: Optional[str]
    avatar_bg: Optional[str]

    model_config = {"from_attributes": True}


# ─── Email Threads ────────────────────────────────────────────────────────────

class EmailMessageOut(BaseModel):
    id: int
    from_name: str
    sent_at: Optional[str]
    body: str
    position: int

    model_config = {"from_attributes": True}


class EmailThreadOut(BaseModel):
    id: str
    subject: str
    messages: List[EmailMessageOut] = []

    model_config = {"from_attributes": True}


# ─── Meetings ─────────────────────────────────────────────────────────────────

class MeetingParticipantOut(BaseModel):
    id: int
    name: str
    title: Optional[str]
    company: Optional[str]
    side: Optional[str]

    model_config = {"from_attributes": True}


class TranscriptLineOut(BaseModel):
    id: int
    speaker: str
    text: str
    position: int

    model_config = {"from_attributes": True}


class MeetingOut(BaseModel):
    id: str
    company_id: Optional[str]
    title: str
    meeting_type: Optional[str]
    meeting_date: Optional[str]
    meeting_time: Optional[str]
    platform: Optional[str]
    duration_mins: Optional[int]
    participants: List[MeetingParticipantOut] = []
    transcript: List[TranscriptLineOut] = []

    model_config = {"from_attributes": True}


class MeetingSummaryOut(BaseModel):
    id: str
    title: str
    meeting_date: Optional[str]
    meeting_time: Optional[str]
    platform: Optional[str]
    duration_mins: Optional[int]
    participant_count: int

    model_config = {"from_attributes": True}


# ─── Companies ────────────────────────────────────────────────────────────────

class CompanySummaryOut(BaseModel):
    id: str
    name: str
    industry: Optional[str]
    logo: Optional[str]
    stage: Optional[str]
    deal_value: Optional[int]
    deal_value_display: Optional[str]
    owner_id: Optional[int]
    owner_name: Optional[str]
    risk_level: Optional[str]
    days_since_contact: Optional[int]
    last_contact: Optional[str]

    model_config = {"from_attributes": True}


class CompanyDetailOut(BaseModel):
    id: str
    name: str
    industry: Optional[str]
    logo: Optional[str]
    stage: Optional[str]
    deal_value: Optional[int]
    deal_value_display: Optional[str]
    owner_id: Optional[int]
    owner_name: Optional[str]
    risk_level: Optional[str]
    days_since_contact: Optional[int]
    last_contact: Optional[str]
    contacts: List[ContactOut] = []
    emails: List[EmailThreadOut] = []
    meetings: List[MeetingSummaryOut] = []

    model_config = {"from_attributes": True}


# ─── Pipeline ─────────────────────────────────────────────────────────────────

class PipelineStageOut(BaseModel):
    stage_id: str
    label: str
    count: int
    value: str
    wow: str
    trend: str

    model_config = {"from_attributes": True}


class PipelineOut(BaseModel):
    total_value: str
    total_deals: int
    wow_change: str
    win_rate: float
    win_rate_delta: str
    win_rate_period: str
    avg_deal_cycle_days: int
    avg_deal_cycle_delta: int
    deals_at_risk: int
    stages: List[PipelineStageOut] = []

    model_config = {"from_attributes": True}


# ─── Signals ──────────────────────────────────────────────────────────────────

class SignalOut(BaseModel):
    id: str
    company_id: Optional[str]
    company_name: str
    company_logo: Optional[str]
    event_type: str
    icon_key: Optional[str]
    event_count: Optional[int]
    count_variant: Optional[str]
    timestamp: Optional[str]
    date_group: Optional[str]
    related_to: Optional[str]
    is_unread: bool

    model_config = {"from_attributes": True}


# ─── Calendar Events ──────────────────────────────────────────────────────────

class CalendarEventOut(BaseModel):
    id: int
    title: str
    event_time: Optional[str]
    event_date: Optional[str]
    platform: Optional[str]
    priority: Optional[str]
    company_id: Optional[str]
    ai_coaching: bool

    model_config = {"from_attributes": True}


# ─── Analytics ────────────────────────────────────────────────────────────────

class AnalyticsOut(BaseModel):
    emails_analyzed: int
    meetings_analyzed: int
    ai_learning_score: int

    model_config = {"from_attributes": True}


# ─── Assistant ────────────────────────────────────────────────────────────────

class AssistantMessageIn(BaseModel):
    text: str


class AssistantMessageOut(BaseModel):
    id: str
    role: str
    type: str
    content: dict
