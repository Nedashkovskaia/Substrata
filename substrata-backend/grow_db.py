#!/usr/bin/env python3
"""
grow_db.py — Nightly database growth simulation.

Adds 1 new company (with contacts, email thread, meeting, calendar event)
plus 2–3 fresh signals for new and existing companies — without touching
existing data.

Run manually:
    cd substrata-backend && python grow_db.py

Install as a nightly macOS LaunchAgent (runs at 9 PM every day):
    cp com.substrata.growdb.plist ~/Library/LaunchAgents/
    launchctl load ~/Library/LaunchAgents/com.substrata.growdb.plist
"""

import sys
import os
import random
from datetime import datetime, date, timedelta

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import engine, SessionLocal, Base
from app import models

# Create tables if they don't exist yet (no-op on an already-seeded DB)
Base.metadata.create_all(bind=engine)
db = SessionLocal()

# ─────────────────────────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────────────────────────

def used_portraits(db):
    """Return set of (gender, number) portrait tuples already in the DB."""
    used = set()
    for c in db.query(models.Contact).all():
        src = c.avatar_src or ""
        if "randomuser.me" in src:
            try:
                num = int(src.rstrip(".jpg").split("/")[-1])
                gender = "men" if "/men/" in src else "women"
                used.add((gender, num))
            except Exception:
                pass
    return used


def pick_portrait(gender, used_set):
    """Return a randomuser.me URL with a portrait number not yet in used_set."""
    candidates = [n for n in range(1, 100) if (gender, n) not in used_set]
    if not candidates:
        candidates = list(range(1, 100))
    n = random.choice(candidates)
    used_set.add((gender, n))
    return f"https://randomuser.me/api/portraits/{gender}/{n}.jpg"


def next_company_id(db):
    existing = {c.id for c in db.query(models.Company).all()}
    i = 1
    while True:
        cid = f"G{i:02d}"
        if cid not in existing:
            return cid
        i += 1


def next_signal_ids(db, count):
    existing = {s.id for s in db.query(models.Signal).all()}
    ids = []
    i = 1
    while len(ids) < count:
        sid = f"gs{i}"
        if sid not in existing:
            ids.append(sid)
        i += 1
    return ids


def date_str(d):
    """'Apr 20, 2026' format."""
    return d.strftime(f"%b {d.day}, %Y")


def relative_date_label(days_ahead):
    if days_ahead == 0:
        return "Today"
    if days_ahead == 1:
        return "Tomorrow"
    return (date.today() + timedelta(days=days_ahead)).strftime("%a %b %-d")


# ─────────────────────────────────────────────────────────────────────────────
# DATA POOLS
# ─────────────────────────────────────────────────────────────────────────────

COMPANY_POOL = [
    dict(name="Meridian Health",    industry="MedTech",               stage="Discovery",    deal_value=42000,  risk_level="low"),
    dict(name="Clarent AI",         industry="AI Infrastructure",      stage="Negotiations", deal_value=87000,  risk_level="medium"),
    dict(name="Novus Capital",      industry="FinTech",                stage="Discovery",    deal_value=56000,  risk_level="low"),
    dict(name="Paragon Systems",    industry="Enterprise Software",    stage="Negotiations", deal_value=103000, risk_level="high"),
    dict(name="Avenir Labs",        industry="RevOps Tech",            stage="Discovery",    deal_value=38000,  risk_level="low"),
    dict(name="Folio Works",        industry="EdTech",                 stage="Discovery",    deal_value=24000,  risk_level="high"),
    dict(name="Sequoia Digital",    industry="MarTech",                stage="Negotiations", deal_value=71000,  risk_level="medium"),
    dict(name="Halcyon Group",      industry="Real Estate Tech",       stage="Discovery",    deal_value=35000,  risk_level="low"),
    dict(name="Cortex Systems",     industry="CyberSec",               stage="Negotiations", deal_value=95000,  risk_level="low"),
    dict(name="Zenith Platforms",   industry="DevOps",                 stage="Discovery",    deal_value=49000,  risk_level="medium"),
    dict(name="Anchor Analytics",   industry="Sales Intelligence",     stage="Negotiations", deal_value=68000,  risk_level="low"),
    dict(name="Luminary Tech",      industry="HR Analytics",           stage="Discovery",    deal_value=31000,  risk_level="high"),
    dict(name="Echelon Group",      industry="InsurTech",              stage="Negotiations", deal_value=82000,  risk_level="medium"),
    dict(name="Prism Data",         industry="Data Observability",     stage="Discovery",    deal_value=44000,  risk_level="low"),
    dict(name="Apex Revenue",       industry="RevOps Tech",            stage="Negotiations", deal_value=57000,  risk_level="low"),
    dict(name="Stratum AI",         industry="AI Infrastructure",      stage="Negotiations", deal_value=116000, risk_level="medium"),
    dict(name="Pinnacle Labs",      industry="BioTech",                stage="Discovery",    deal_value=93000,  risk_level="high"),
    dict(name="Beacon Systems",     industry="ClimaTech",              stage="Discovery",    deal_value=28000,  risk_level="low"),
    dict(name="Kestrel Analytics",  industry="Sales Intelligence",     stage="Negotiations", deal_value=74000,  risk_level="low"),
    dict(name="Aurum Tech",         industry="FinTech",                stage="Discovery",    deal_value=52000,  risk_level="medium"),
    dict(name="Nova Signal",        industry="CyberSec",               stage="Negotiations", deal_value=88000,  risk_level="high"),
    dict(name="Bridgepoint AI",     industry="Enterprise Software",    stage="Discovery",    deal_value=39000,  risk_level="low"),
    dict(name="Cascade Systems",    industry="Cloud Infrastructure",   stage="Negotiations", deal_value=107000, risk_level="medium"),
    dict(name="Solus Analytics",    industry="HR Analytics",           stage="Discovery",    deal_value=46000,  risk_level="low"),
    dict(name="Tidal Commerce",     industry="eCommerce Tech",         stage="Discovery",    deal_value=33000,  risk_level="low"),
    dict(name="Vertex Revenue",     industry="RevOps Tech",            stage="Negotiations", deal_value=79000,  risk_level="medium"),
    dict(name="Ironclad Ops",       industry="Operations Tech",        stage="Discovery",    deal_value=61000,  risk_level="low"),
    dict(name="Lunar Analytics",    industry="Data Intelligence",      stage="Negotiations", deal_value=84000,  risk_level="low"),
    dict(name="Nimbus Platforms",   industry="Cloud Infrastructure",   stage="Discovery",    deal_value=41000,  risk_level="medium"),
    dict(name="Helix Bio",          industry="BioTech",                stage="Discovery",    deal_value=67000,  risk_level="high"),
]

THEM_CONTACTS = [
    dict(name="Mei Tanaka",         title="VP of Revenue",             gender="women"),
    dict(name="Raj Sharma",         title="Chief Revenue Officer",     gender="men"),
    dict(name="Fatima Al-Hassan",   title="Director of Partnerships",  gender="women"),
    dict(name="Lucas Moreira",      title="Head of Sales",             gender="men"),
    dict(name="Ingrid Larsson",     title="VP of Operations",          gender="women"),
    dict(name="Emmanuel Okafor",    title="Chief Commercial Officer",  gender="men"),
    dict(name="Amara Diallo",       title="Director of Revenue Ops",   gender="women"),
    dict(name="Henrik Svensson",    title="VP of Enterprise Sales",    gender="men"),
    dict(name="Noa Levi",           title="Head of Procurement",       gender="women"),
    dict(name="Dmitri Volkov",      title="Sales Operations Manager",  gender="men"),
    dict(name="Yuki Hayashi",       title="VP of Strategic Accounts",  gender="women"),
    dict(name="Carlos Ibarra",      title="Chief Growth Officer",      gender="men"),
    dict(name="Selin Yilmaz",       title="Director of Business Dev",  gender="women"),
    dict(name="Oluwaseun Adeyemi",  title="VP of Customer Success",    gender="men"),
    dict(name="Mia Johansson",      title="Head of Revenue",           gender="women"),
    dict(name="Tariq Mansour",      title="Director of Partnerships",  gender="men"),
    dict(name="Chiara Romano",      title="VP of Sales Strategy",      gender="women"),
    dict(name="Aiden Park",         title="Chief Revenue Officer",     gender="men"),
    dict(name="Priya Menon",        title="Head of Enterprise Sales",  gender="women"),
    dict(name="Felix Wagner",       title="VP of Sales",               gender="men"),
    dict(name="Aisha Okonkwo",      title="Director of Revenue",       gender="women"),
    dict(name="Marco Silva",        title="Chief Commercial Officer",  gender="men"),
    dict(name="Hana Kobayashi",     title="VP of Partnerships",        gender="women"),
    dict(name="Soren Andersen",     title="Head of GTM",               gender="men"),
]

AE_PORTRAIT = {
    "rachel@substrata.me":  "https://randomuser.me/api/portraits/women/65.jpg",
    "harry@substrata.me":   "https://randomuser.me/api/portraits/men/23.jpg",
    "laura@substrata.me":   "https://randomuser.me/api/portraits/women/31.jpg",
    "martin@substrata.me":  "https://randomuser.me/api/portraits/men/41.jpg",
}

SIGNAL_EVENTS = [
    dict(event_type="Positive sentiment shift detected",  icon_key="sentiment_positive"),
    dict(event_type="Engagement drop — follow-up needed", icon_key="engagement-drop"),
    dict(event_type="Champion behavior identified",       icon_key="champion"),
    dict(event_type="Decision delay signal",              icon_key="delay"),
    dict(event_type="Budget conversation surfaced",       icon_key="budget"),
    dict(event_type="Competitor mentioned in call",       icon_key="competitor"),
    dict(event_type="Strong buying intent signal",        icon_key="sentiment_positive"),
    dict(event_type="Tone shift after pricing discussion",icon_key="sentiment_negative"),
    dict(event_type="Primary stakeholder went quiet",     icon_key="silent-stakeholder"),
    dict(event_type="Email opened multiple times",        icon_key="email_opened"),
    dict(event_type="Reply tone shifted negative",        icon_key="sentiment_negative"),
    dict(event_type="New contact added to thread",        icon_key="contact_added"),
]

PLATFORMS = ["Zoom", "Google Meet", "Microsoft Teams"]

INTRO_OPENERS = [
    "I came across {company} while researching high-growth {industry} companies.",
    "I've been following {company}'s work in {industry} — impressive momentum this year.",
    "A mutual connection suggested I reach out to you at {company}.",
]

INTRO_REPLY_OPENERS = [
    "Good timing — we've been evaluating tools in this area.",
    "Thanks for reaching out. We're actually in the middle of a sales ops review.",
    "Interesting. We have a few questions, but happy to jump on a call.",
]

# ─────────────────────────────────────────────────────────────────────────────
# GUARD: skip if this company name was already added today
# (prevents double-runs on the same day from adding duplicates)
# ─────────────────────────────────────────────────────────────────────────────

existing_names = {c.name for c in db.query(models.Company).all()}
available_pool = [c for c in COMPANY_POOL if c["name"] not in existing_names]

if not available_pool:
    print("[grow_db] Company pool exhausted — nothing new to add.")
    db.close()
    sys.exit(0)

# ─────────────────────────────────────────────────────────────────────────────
# 1. NEW COMPANY
# ─────────────────────────────────────────────────────────────────────────────

cdata = random.choice(available_pool)
cid   = next_company_id(db)

ae_users = db.query(models.User).filter(models.User.role == "ae").all()
ae_user    = random.choice(ae_users)
ae_name    = ae_user.name         # cache before session closes
ae_email   = ae_user.email
ae_user_id = ae_user.id
ae_portrait = AE_PORTRAIT.get(ae_email, "https://randomuser.me/api/portraits/men/23.jpg")
ae_first = ae_name.split()[0]

today = date.today()
yesterday = today - timedelta(days=1)

company = models.Company(
    id=cid,
    name=cdata["name"],
    industry=cdata["industry"],
    logo=None,
    stage=cdata["stage"],
    deal_value=cdata["deal_value"],
    deal_value_display=f"${cdata['deal_value']:,}",
    owner_id=ae_user_id,
    risk_level=cdata["risk_level"],
    days_since_contact=random.choice([0, 1, 1, 2, 3]),
    last_contact=date_str(yesterday),
)
db.add(company)
db.flush()

# ─────────────────────────────────────────────────────────────────────────────
# 2. CONTACTS
# ─────────────────────────────────────────────────────────────────────────────

portrait_pool = used_portraits(db)

# Pick 2 contacts not already in the DB (by name)
existing_contact_names = {c.name for c in db.query(models.Contact).all()}
available_contacts = [c for c in THEM_CONTACTS if c["name"] not in existing_contact_names]
if len(available_contacts) < 2:
    available_contacts = THEM_CONTACTS  # fallback — allow name reuse if pool runs low

chosen = random.sample(available_contacts, min(2, len(available_contacts)))

primary = chosen[0]

for i, tc in enumerate(chosen):
    slug = tc["name"].lower().replace(" ", "").replace("'", "").replace("-", "")
    co_slug = cdata["name"].lower().replace(" ", "")
    db.add(models.Contact(
        id=f"{cid}-P{i+1}",
        company_id=cid,
        name=tc["name"],
        title=tc["title"],
        email=f"{slug}@{co_slug}.com",
        side="them",
        avatar_src=pick_portrait(tc["gender"], portrait_pool),
        avatar_bg="#ee72a3",
    ))

# AE contact
db.add(models.Contact(
    id=f"{cid}-P{len(chosen)+1}",
    company_id=cid,
    name=ae_name,
    title="Account Executive",
    email=ae_email,
    side="us",
    avatar_src=ae_portrait,
    avatar_bg="#5243fa",
))
db.flush()

# ─────────────────────────────────────────────────────────────────────────────
# 3. EMAIL THREAD
# ─────────────────────────────────────────────────────────────────────────────

thread_id = f"{cid}-E1"
db.add(models.EmailThread(
    id=thread_id,
    company_id=cid,
    subject=f"Intro: Substrata × {cdata['name']}",
))
db.flush()

opener = random.choice(INTRO_OPENERS).format(company=cdata["name"], industry=cdata["industry"])
reply  = random.choice(INTRO_REPLY_OPENERS)

db.add(models.EmailMessage(
    thread_id=thread_id,
    from_name=ae_name,
    sent_at=f"{yesterday.strftime('%b %-d')}, 9:30 AM",
    position=0,
    body=(
        f"Hi {primary['name'].split()[0]},\n\n"
        f"{opener} I'm reaching out because Substrata helps revenue teams "
        f"understand the emotional dynamics in their client conversations — "
        f"typically translating to a 15–20% lift in close rates.\n\n"
        f"Would a 20-minute call this week make sense?\n\nBest,\n{ae_name}"
    ),
))
db.add(models.EmailMessage(
    thread_id=thread_id,
    from_name=primary["name"],
    sent_at=f"{date_str(today).split(',')[0]}, 10:15 AM",
    position=1,
    body=(
        f"Hi {ae_first},\n\n{reply} "
        f"Let's schedule something — Thursday works if you're free.\n\n"
        f"{primary['name'].split()[0]}"
    ),
))
db.flush()

# ─────────────────────────────────────────────────────────────────────────────
# 4. UPCOMING MEETING
# ─────────────────────────────────────────────────────────────────────────────

meeting_offset = random.randint(2, 5)  # 2–5 days from today
meeting_date_obj = today + timedelta(days=meeting_offset)
meeting_date_str = date_str(meeting_date_obj)
meeting_time = random.choice(["10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM", "4:00 PM"])
platform = random.choice(PLATFORMS)
meeting_type = "Intro" if cdata["stage"] == "Discovery" else "Demo"
duration = random.randint(20, 35)

meeting_id = f"{cid}-M1"
db.add(models.Meeting(
    id=meeting_id,
    company_id=cid,
    title=f"{meeting_type} Call — {cdata['name']}",
    meeting_type=meeting_type,
    meeting_date=meeting_date_str,
    meeting_time=meeting_time,
    platform=platform,
    duration_mins=duration,
))
db.flush()

for tc in chosen:
    db.add(models.MeetingParticipant(
        meeting_id=meeting_id,
        name=tc["name"],
        title=tc["title"],
        company=cdata["name"],
        side="them",
    ))
db.add(models.MeetingParticipant(
    meeting_id=meeting_id,
    name=ae_name,
    title="Account Executive",
    company="Substrata",
    side="us",
))

# ─────────────────────────────────────────────────────────────────────────────
# 5. CALENDAR EVENT
# ─────────────────────────────────────────────────────────────────────────────

db.add(models.CalendarEvent(
    title=f"{meeting_type} Call — {cdata['name']}",
    event_time=meeting_time,
    event_date=relative_date_label(meeting_offset),
    platform=platform,
    priority="regular",
    company_id=cid,
    ai_coaching=False,
))

# ─────────────────────────────────────────────────────────────────────────────
# 6. SIGNALS (new company + one random existing company)
# ─────────────────────────────────────────────────────────────────────────────

all_company_ids = [c.id for c in db.query(models.Company).all()]
signal_company_ids = [cid]
candidates = [x for x in all_company_ids if x != cid]
if candidates:
    signal_company_ids.append(random.choice(candidates))

signal_ids = next_signal_ids(db, len(signal_company_ids))
now_ts = datetime.now()

for sid, target_cid in zip(signal_ids, signal_company_ids):
    target = db.query(models.Company).filter_by(id=target_cid).first()
    if not target:
        continue
    evt = random.choice(SIGNAL_EVENTS)
    # Vary the timestamp slightly — most recent first
    offset_mins = signal_company_ids.index(target_cid) * 17
    ts = now_ts - timedelta(minutes=offset_mins)
    db.add(models.Signal(
        id=sid,
        company_id=target_cid,
        company_name=target.name,
        company_logo=target.logo,
        event_type=evt["event_type"],
        icon_key=evt["icon_key"],
        event_count=random.choice([None, None, 2, 3, 5]),
        count_variant=None,
        timestamp=ts.strftime("%-I:%M %p").lower(),
        date_group="Today",
        related_to=f"Meeting: {cdata['name']} intro" if target_cid == cid else "Active deal signal",
        is_unread=True,
    ))

# ─────────────────────────────────────────────────────────────────────────────
# COMMIT
# ─────────────────────────────────────────────────────────────────────────────

db.commit()
db.close()

print(f"[grow_db] {date_str(today)}")
print(f"  + Company    {cid}  {cdata['name']} ({cdata['industry']}, {cdata['stage']}, ${cdata['deal_value']:,})")
print(f"  + Contacts   {len(chosen)} prospect contacts + 1 AE ({ae_name})")
print(f"  + Email      {thread_id}  'Intro: Substrata × {cdata['name']}'")
print(f"  + Meeting    {meeting_id}  {meeting_date_str} {meeting_time} via {platform}")
print(f"  + Signals    {len(signal_company_ids)} new (IDs: {', '.join(signal_ids)})")
