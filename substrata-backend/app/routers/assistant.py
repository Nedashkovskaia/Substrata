import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import PipelineSnapshot, Company, CalendarEvent, Signal
from ..schemas import AssistantMessageIn, AssistantMessageOut

router = APIRouter(prefix="/api/assistant", tags=["assistant"])

# Response map — mirrors scenario.js responseMap logic
# Each entry: list of keyword fragments to match (lowercase), and the response payload
RESPONSE_MAP = [
    {
        "keywords": ["prioritize"],
        "response": {
            "type": "action-list",
            "header": "Here's your priority list for today, ranked by urgency:",
            "items": [
                {
                    "rank": 1, "urgency": "urgent",
                    "title": "Follow up on Spellar",
                    "detail": "Martin G. hasn't reached out in 9 days. The decision maker updated their LinkedIn title yesterday — possible role change. Send a re-engagement email today.",
                },
                {
                    "rank": 2, "urgency": "high",
                    "title": "Prepare for the 3:00 PM call with Monte",
                    "detail": "Lead with the new API connector — he asked about it last call and it's now live. Aim for a Q4 commitment.",
                },
                {
                    "rank": 3, "urgency": "medium",
                    "title": "Send a check-in to Umbrella Corp",
                    "detail": "14 days of silence, no signal of interest. A short 'still relevant?' note has a high open rate at this stage.",
                },
                {
                    "rank": 4, "urgency": "positive",
                    "title": "Acknowledge Harry K.'s Acme Corp win",
                    "detail": "Use your next team sync to call it out — closed wins lift team momentum.",
                },
            ],
            "ctaActions": [
                {"label": "Draft the Spellar email",  "value": "Draft the re-engagement email for Spellar"},
                {"label": "Brief me on Monte",         "value": "Brief me on the Monte meeting"},
                {"label": "Something else",            "value": "What else can you help me with today?"},
            ],
        },
    },
    {
        "keywords": ["draft", "email", "write", "yes"],
        "response": {
            "type": "text",
            "paragraphs": [
                "Here's a draft for Martin to send to Spellar's contact:",
                "---",
                "Subject: Checking in — and congratulations",
                "",
                "Hi [Name], I wanted to reach out — it's been a few weeks since we last spoke, and I saw your recent update on LinkedIn. Congratulations on the new title. I'd love to catch up and make sure we're still aligned on the Spellar initiative. Would you have 20 minutes this week? Best, Martin",
            ],
            "ctaActions": [
                {"label": "Adjust the subject line",  "value": "Can you adjust the subject line to be warmer?"},
                {"label": "Make it shorter",          "value": "Make it shorter — 3 sentences max"},
                {"label": "Looks good, thanks",       "value": "Looks good. What else should I focus on today?"},
            ],
        },
    },
    {
        "keywords": ["globex"],
        "response": {
            "type": "text",
            "paragraphs": [
                "Globex Ltd. is one of your stronger active deals right now.",
                "$120,000 · Negotiations · Owned by you · Last contact: 2 days ago",
                "Three new emails in the thread — tone analysis shows the conversation shifted from neutral to positive. This is a good moment to push for a next step.",
            ],
            "ctaActions": [
                {"label": "Draft a follow-up",        "value": "Draft a follow-up email to Globex pushing for next steps"},
                {"label": "What's the risk?",         "value": "Is there any risk in the Globex deal I should know about?"},
                {"label": "Show another deal",        "value": "What other deals need my attention?"},
            ],
        },
    },
    {
        "keywords": ["umbrella"],
        "response": {
            "type": "text",
            "paragraphs": [
                "Umbrella Corp has been quiet for 14 days — no signals, no replies.",
                "$29,000 · Discovery · Owned by you · Last contact: 14 days ago",
                "At this stage, a short 'still relevant?' check-in typically has a high open rate — it's low pressure and gives them a way back in.",
            ],
            "ctaActions": [
                {"label": "Yes, draft the check-in",  "value": "Yes, draft that check-in email for Umbrella Corp"},
                {"label": "How urgent is this?",      "value": "How urgent is Umbrella Corp compared to my other deals?"},
                {"label": "Skip for now",             "value": "Skip Umbrella Corp for now — what else needs attention?"},
            ],
        },
    },
    {
        "keywords": ["win rate", "performance"],
        "response": {
            "type": "text",
            "paragraphs": [
                "Here's your team's performance snapshot for the last 30 days:",
                "Win rate: 38.5% (+2.1 pp vs prior period)",
                "Average deal cycle: 34 days (down 3 days from last period — improving)",
                "Pipeline this week: $3.5M total, +12% above last week's pace.",
            ],
            "ctaActions": [
                {"label": "Who's leading the team?",  "value": "Who are the top performers on the team this month?"},
                {"label": "Where are we losing?",     "value": "Where are we losing the most deals in the pipeline?"},
                {"label": "Back to pipeline",         "value": "Show me the full pipeline breakdown"},
            ],
        },
    },
    {
        "keywords": ["meeting", "brief", "monte"],
        "response": {
            "type": "text",
            "paragraphs": [
                "Here's the brief for your 3:00 PM call with Monte at Navi.",
                {"label": "Context:", "body": "Monte is the procurement lead at Navi. Two prior calls. Expressed interest in the reporting module. Mentioned 'Q4 budget' in the last call."},
                {"label": "Lead with:", "body": "The new API connector is now live — he asked about it last call."},
                {"label": "Pricing:", "body": "Propose the mid-tier plan at $65,000/year. Anchor to his Q4 budget comment."},
                {"label": "Watch for:", "body": "Veriflow came up in call 1. If it comes up again, have a counter-position ready — but don't raise it first."},
                {"label": "Tone signal:", "body": "High engagement. Monte opens every email within 2 hours."},
            ],
            "ctaActions": [
                {"label": "Draft talking points",     "value": "Draft my talking points for the Monte call"},
                {"label": "What's the risk?",         "value": "What's the biggest risk in the Monte deal?"},
                {"label": "Got it, thanks",           "value": "Got it — what else should I prepare for today?"},
            ],
        },
    },
    {
        "keywords": ["harry", "laura"],
        "response": {
            "type": "text",
            "paragraphs": [
                "Both Harry K. and Laura P. had strong signals in the last 24 hours.",
                "Harry closed Acme Corp ($85,000). His outreach email got a positive reply — the deal moved to Closed Won.",
                "Laura re-engaged Initech ($34,000) after 5 days of silence. Her outreach got a warm response — sentiment is rebuilding.",
                "These are both good moments to acknowledge in your next team sync.",
            ],
            "ctaActions": [
                {"label": "How to recognise them?",   "value": "How should I recognise Harry and Laura in the team sync?"},
                {"label": "Show their open deals",    "value": "Show me Harry's and Laura's current open deals"},
                {"label": "Back to my priorities",    "value": "What are my top priorities for today?"},
            ],
        },
    },
    {
        "keywords": ["spellar"],
        "response": {
            "type": "insight",
            "dealName": "Spellar",
            "stageName": "Negotiations",
            "metadata": [
                {"label": "Stage", "value": "Negotiations"},
                {"label": "Value", "value": "$48,000"},
                {"label": "Risk score", "value": "82 / 100 — high", "riskLevel": "high"},
            ],
            "sections": [
                {
                    "id": "what-we-know",
                    "heading": "What we know",
                    "bullets": [
                        "Last outreach was Sep 3 — 9 days ago. No response on record.",
                        "On Sep 11, the primary contact's LinkedIn title changed from 'VP of Operations' to 'Chief of Staff.'",
                        "The deal has been in Negotiations for 28 days — above the average for this stage (avg: 21 days).",
                        "No meeting booked. Previous call on Aug 15 ended positively.",
                    ],
                },
                {
                    "id": "why-at-risk",
                    "heading": "Why it's at risk",
                    "body": "If the contact changed roles, they may no longer be the decision maker. The deal could be stalled or need re-qualification.",
                },
                {
                    "id": "recommended-action",
                    "heading": "Recommended action",
                    "body": "Martin G. should send a short re-engagement email today — acknowledge the gap, reference the contact's new title, and confirm whether Spellar is still the right person to talk to.",
                },
            ],
            "cta": "Want me to draft that email?",
            "ctaActions": [
                {"label": "Yes, draft it",            "value": "Yes, draft that email"},
                {"label": "Show other at-risk deals", "value": "What other deals are currently at risk?"},
                {"label": "Not now",                  "value": "Not now — what else should I focus on?"},
            ],
        },
    },
]

FALLBACK_RESPONSE = {
    "type": "text",
    "paragraphs": [
        "I don't have a specific answer for that yet — but here's where your pipeline stands right now:",
        "$3.5M total pipeline · 219 deals active · +12% above last week · 2 deals at risk",
        "You can ask me about specific deals, your team's activity, or today's meetings.",
    ],
    "ctaActions": [
        {"label": "Show today's priorities",  "value": "What are my top priorities for today?"},
        {"label": "Tell me about a deal",     "value": "Tell me about one of my active deals"},
        {"label": "How's the team doing?",    "value": "How is the team performing this week?"},
    ],
}


def lookup_response(text: str) -> dict:
    lower = text.lower()
    for entry in RESPONSE_MAP:
        if any(kw in lower for kw in entry["keywords"]):
            return entry["response"]
    return FALLBACK_RESPONSE


@router.post("/message", response_model=AssistantMessageOut)
def send_message(payload: AssistantMessageIn, db: Session = Depends(get_db)):
    response = lookup_response(payload.text)
    return AssistantMessageOut(
        id=str(uuid.uuid4()),
        role="assistant",
        type=response["type"],
        content=response,
    )


@router.get("/summary")
def get_daily_summary(db: Session = Depends(get_db)):
    """Return the initial dashboard summary message, built from live DB data."""
    # ── Pipeline snapshot ──────────────────────────────────────────────────────
    snapshot = (
        db.query(PipelineSnapshot)
        .order_by(PipelineSnapshot.id.desc())
        .first()
    )
    stages = []
    if snapshot:
        for s in snapshot.stages:
            stages.append({
                "id": s.stage_id,
                "label": s.label,
                "count": s.count,
                "wow": s.wow,
                "trend": s.trend,
            })

    # ── Dynamic insights ───────────────────────────────────────────────────────
    insights = []

    # i-1: Team activity — static framing, always relevant
    insights.append({
        "id": "i-1",
        "text": "Harry K. and Laura P. both got positive replies — 2 deals moving forward.",
    })

    # i-2: Highest-priority at-risk active deal (most days without contact)
    at_risk_co = (
        db.query(Company)
        .filter(Company.risk_level == "high")
        .filter(Company.stage.notin_(["Closed Won", "Closed Lost"]))
        .order_by(Company.days_since_contact.desc())
        .first()
    )
    if at_risk_co:
        owner_first = (at_risk_co.owner.name.split()[0] if at_risk_co.owner else "Your team")
        days = at_risk_co.days_since_contact or 0
        insights.append({
            "id": "i-2",
            "text": (
                f"{at_risk_co.name} is at risk — {owner_first} hasn't followed up in {days} days. "
                f"A nudge from you today could change this."
            ),
            "card": {
                "dealId":      at_risk_co.id,
                "name":        at_risk_co.name,
                "stage":       at_risk_co.stage or "",
                "value":       at_risk_co.deal_value_display or "",
                "status":      "At Risk",
                "riskLevel":   "high",
                "lastContact": at_risk_co.last_contact or "",
                "signal":      f"{days} days no contact",
                "logo":        at_risk_co.logo or "",
            },
        })

    # i-3: Today's signal count with a highlighted company name
    today_signals = (
        db.query(Signal)
        .filter(Signal.date_group == "Today")
        .all()
    )
    if today_signals:
        count = len(today_signals)
        # Pick a named company signal for the summary line (skip generic "Substrata" entries)
        named = next(
            (s for s in today_signals if s.company_name and s.company_name.lower() not in ("substrata",)),
            today_signals[0],
        )
        signal_word = "signal" if count == 1 else "signals"
        insights.append({
            "id": "i-3",
            "text": f"{count} new {signal_word} detected — {named.event_type}.",
        })

    # i-4: Most important meeting today that is linked to an active deal
    today_meeting = (
        db.query(CalendarEvent)
        .filter(CalendarEvent.event_date == "Today")
        .filter(CalendarEvent.company_id.isnot(None))
        .order_by(
            # Sort: high > important > regular > routine > follow-up
            CalendarEvent.priority.in_(["high"]).desc(),
            CalendarEvent.priority.in_(["important"]).desc(),
        )
        .first()
    )
    if today_meeting:
        company = db.query(Company).filter(Company.id == today_meeting.company_id).first()
        # Use short display name (strip " / Navi" style suffixes for readability)
        raw_name = company.name if company else today_meeting.title
        co_name  = raw_name.split(" / ")[0].strip()
        co_stage = company.stage if company else ""
        co_value = company.deal_value_display if company else ""
        co_risk  = company.risk_level if company else "low"
        # Derive logo path from company record or fall back to slug convention
        co_logo  = (company.logo or "") if company else ""
        if not co_logo and company:
            slug = raw_name.lower().replace(" / ", "-").replace(" ", "-").replace("/", "-")
            co_logo = f"/logos/{slug}.svg"
        insights.append({
            "id": "i-4",
            "text": (
                f"Your {today_meeting.event_time} meeting with {co_name} is today "
                f"— I've pulled a brief for you."
            ),
            "card": {
                "dealId":      today_meeting.company_id,
                "name":        co_name,
                "stage":       co_stage,
                "value":       co_value,
                "status":      "At Risk" if co_risk == "high" else "Opportunity",
                "riskLevel":   co_risk or "low",
                "meetingTime": today_meeting.event_time,
                "platform":    today_meeting.platform,
                "signal":      "",
                "logo":        co_logo,
            },
        })

    return {
        "id":          "turn-0",
        "role":        "assistant",
        "type":        "summary",
        "timestamp":   "9:01 AM",
        "greeting":    "Good morning, Rachel. Here's your pipeline snapshot for this week:",
        "stats":       stages,
        "insights":    insights,
        "closingLine": f"Your pipeline is trending {snapshot.wow_change if snapshot else '+12%'} above last week's pace.",
    }
