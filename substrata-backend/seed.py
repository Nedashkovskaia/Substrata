"""
seed.py — Populates the Substrata database with simulated data.
Run once: python seed.py
Re-running drops and recreates all tables.
"""

import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.database import engine, SessionLocal, Base
from app import models

# ─── Drop and recreate all tables ────────────────────────────────────────────
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# ─── 1. TEAM (Substrata users) ────────────────────────────────────────────────

team = [
    models.User(
        name="Rachel Park",
        email="rachel@substrata.me",
        title="Head of Sales",
        role="manager",
        avatar_url="https://randomuser.me/api/portraits/women/65.jpg",
        profile_completion_pct=90,
        is_current_user=True,
    ),
    models.User(
        name="Harry K.",
        email="harry@substrata.me",
        title="Account Executive",
        role="ae",
        avatar_url="https://randomuser.me/api/portraits/men/23.jpg",
        profile_completion_pct=85,
        is_current_user=False,
    ),
    models.User(
        name="Laura P.",
        email="laura@substrata.me",
        title="Account Executive",
        role="ae",
        avatar_url="https://randomuser.me/api/portraits/women/31.jpg",
        profile_completion_pct=78,
        is_current_user=False,
    ),
    models.User(
        name="Martin G.",
        email="martin@substrata.me",
        title="Account Executive",
        role="ae",
        avatar_url="https://randomuser.me/api/portraits/men/41.jpg",
        profile_completion_pct=72,
        is_current_user=False,
    ),
    models.User(
        name="Ethan Johnson",
        email="ethan@substrata.me",
        title="Senior Sales Manager",
        role="manager",
        avatar_url="https://randomuser.me/api/portraits/men/55.jpg",
        profile_completion_pct=95,
        is_current_user=False,
    ),
    models.User(
        name="Ava Kim",
        email="ava@substrata.me",
        title="Head of Customer Success",
        role="cs",
        avatar_url="https://randomuser.me/api/portraits/women/48.jpg",
        profile_completion_pct=88,
        is_current_user=False,
    ),
]
db.add_all(team)
db.flush()

# Resolve user ids by email for FK assignment
user_by_email = {u.email: u for u in db.query(models.User).all()}
rachel_id  = user_by_email["rachel@substrata.me"].id
harry_id   = user_by_email["harry@substrata.me"].id
laura_id   = user_by_email["laura@substrata.me"].id
martin_id  = user_by_email["martin@substrata.me"].id

# ─── 2. ANALYTICS ─────────────────────────────────────────────────────────────

db.add(models.Analytics(
    user_id=rachel_id,
    emails_analyzed=3400,
    meetings_analyzed=18,
    ai_learning_score=72,
))

# ─── 3. COMPANIES / DEALS ─────────────────────────────────────────────────────
# From testDb.js (rich data) + scenario.js additional deals

companies_data = [
    # ── testDb companies ──
    dict(id="C1", name="Nexarion",      industry="SaaS / HR Tech",           logo="/logos/nexarion.svg",       stage="Negotiations", deal_value=94000,  deal_value_display="$94,000",  owner_id=rachel_id, risk_level="low",    days_since_contact=2,    last_contact="Apr 14"),
    dict(id="C2", name="Vanta Labs",    industry="FinTech",                   logo="/logos/vanta-labs.svg",     stage="Discovery",    deal_value=47000,  deal_value_display="$47,000",  owner_id=martin_id, risk_level="low",    days_since_contact=1,    last_contact="Apr 15"),
    dict(id="C3", name="Orion Systems", industry="Enterprise IT",             logo="/logos/orion-systems.svg",  stage="Closed Won",   deal_value=138000, deal_value_display="$138,000", owner_id=harry_id,  risk_level="none",   days_since_contact=None, last_contact="Apr 3"),
    dict(id="C4", name="Driftline",     industry="Logistics / Supply Chain",  logo="/logos/driftline.svg",      stage="Closed Lost",  deal_value=62000,  deal_value_display="$62,000",  owner_id=laura_id,  risk_level="none",   days_since_contact=18,   last_contact="Mar 29"),
    dict(id="C5", name="Caspian Group", industry="Real Estate Tech",          logo="/logos/caspian-group.svg",  stage="Discovery",    deal_value=31000,  deal_value_display="$31,000",  owner_id=rachel_id, risk_level="high",   days_since_contact=18,   last_contact="Mar 29"),
    # ── scenario.js additional deals (minimal data) ──
    dict(id="D1", name="Spellar",       industry="Operations Tech",           logo=None,                        stage="Negotiations", deal_value=48000,  deal_value_display="$48,000",  owner_id=martin_id, risk_level="high",   days_since_contact=9,    last_contact="Sep 3"),
    dict(id="D2", name="Monte / Navi",  industry="Procurement",               logo=None,                        stage="Discovery",    deal_value=65000,  deal_value_display="$65,000",  owner_id=rachel_id, risk_level="low",    days_since_contact=0,    last_contact="Today"),
    dict(id="D3", name="Globex Ltd.",   industry="Enterprise Software",       logo=None,                        stage="Negotiations", deal_value=120000, deal_value_display="$120,000", owner_id=rachel_id, risk_level="low",    days_since_contact=2,    last_contact=None),
    dict(id="D4", name="Acme Corp",     industry="Manufacturing",             logo=None,                        stage="Closed Won",   deal_value=85000,  deal_value_display="$85,000",  owner_id=harry_id,  risk_level="none",   days_since_contact=None, last_contact=None),
    dict(id="D5", name="Initech",       industry="Financial Services",        logo=None,                        stage="Discovery",    deal_value=34000,  deal_value_display="$34,000",  owner_id=laura_id,  risk_level="low",    days_since_contact=1,    last_contact=None),
    dict(id="D6", name="Umbrella Corp", industry="Healthcare Tech",           logo=None,                        stage="Discovery",    deal_value=29000,  deal_value_display="$29,000",  owner_id=rachel_id, risk_level="high",   days_since_contact=14,   last_contact=None),
]

for c in companies_data:
    db.add(models.Company(**c))
db.flush()

# ─── 4. CONTACTS ──────────────────────────────────────────────────────────────

contacts_data = [
    # Nexarion (C1)
    dict(id="C1-P1", company_id="C1", name="Sophie Brennan",  title="VP of People",              email="sbrennan@nexarion.com",     side="them", avatar_src="https://randomuser.me/api/portraits/women/44.jpg", avatar_bg="#ee72a3"),
    dict(id="C1-P2", company_id="C1", name="Daniel Osei",     title="Head of Procurement",       email="dosei@nexarion.com",        side="them", avatar_src="https://randomuser.me/api/portraits/men/36.jpg",   avatar_bg="#ee72a3"),
    dict(id="C1-P3", company_id="C1", name="Rachel Park",     title="Account Executive",         email="rachel@substrata.me",       side="us",   avatar_src="https://randomuser.me/api/portraits/women/65.jpg", avatar_bg="#5243fa"),
    # Vanta Labs (C2)
    dict(id="C2-P1", company_id="C2", name="Priya Nair",      title="Chief Revenue Officer",     email="pnair@vantalabs.io",        side="them", avatar_src="https://randomuser.me/api/portraits/women/29.jpg", avatar_bg="#ee72a3"),
    dict(id="C2-P2", company_id="C2", name="James Whitfield", title="Sales Operations Lead",     email="jwhitfield@vantalabs.io",   side="them", avatar_src="https://randomuser.me/api/portraits/men/52.jpg",   avatar_bg="#ee72a3"),
    dict(id="C2-P3", company_id="C2", name="Martin G.",       title="Account Executive",         email="martin@substrata.me",       side="us",   avatar_src="https://randomuser.me/api/portraits/men/41.jpg",   avatar_bg="#5243fa"),
    # Orion Systems (C3)
    dict(id="C3-P1", company_id="C3", name="Marcus Webb",     title="Chief Technology Officer",  email="mwebb@orionsystems.com",    side="them", avatar_src="https://randomuser.me/api/portraits/men/77.jpg",   avatar_bg="#ee72a3"),
    dict(id="C3-P2", company_id="C3", name="Claire Fontaine", title="Dir. Sales Enablement",     email="cfontaine@orionsystems.com",side="them", avatar_src="https://randomuser.me/api/portraits/women/58.jpg", avatar_bg="#ee72a3"),
    dict(id="C3-P3", company_id="C3", name="Harry K.",        title="Account Executive",         email="harry@substrata.me",        side="us",   avatar_src="https://randomuser.me/api/portraits/men/23.jpg",   avatar_bg="#5243fa"),
    # Driftline (C4)
    dict(id="C4-P1", company_id="C4", name="Tom Eriksson",    title="VP of Sales",               email="teriksson@driftline.com",   side="them", avatar_src="https://randomuser.me/api/portraits/men/14.jpg",   avatar_bg="#ee72a3"),
    dict(id="C4-P2", company_id="C4", name="Nina Hartley",    title="Sales Operations Manager",  email="nhartley@driftline.com",    side="them", avatar_src="https://randomuser.me/api/portraits/women/17.jpg", avatar_bg="#ee72a3"),
    dict(id="C4-P3", company_id="C4", name="Laura P.",        title="Account Executive",         email="laura@substrata.me",        side="us",   avatar_src="https://randomuser.me/api/portraits/women/31.jpg", avatar_bg="#5243fa"),
    # Caspian Group (C5)
    dict(id="C5-P1", company_id="C5", name="Lena Volkov",     title="Head of Growth",            email="lvolkov@caspiangroup.co",   side="them", avatar_src="https://randomuser.me/api/portraits/women/72.jpg", avatar_bg="#ee72a3"),
    dict(id="C5-P2", company_id="C5", name="Ben Adler",       title="Sales Manager",             email="badler@caspiangroup.co",    side="them", avatar_src="https://randomuser.me/api/portraits/men/63.jpg",   avatar_bg="#ee72a3"),
    dict(id="C5-P3", company_id="C5", name="Rachel Park",     title="Account Executive",         email="rachel@substrata.me",       side="us",   avatar_src="https://randomuser.me/api/portraits/women/65.jpg", avatar_bg="#5243fa"),
    # Spellar (D1)
    dict(id="D1-P1", company_id="D1", name="Alex Moore",      title="VP of Operations",          email="amoore@spellar.com",        side="them", avatar_src="https://randomuser.me/api/portraits/men/88.jpg",   avatar_bg="#ee72a3"),
    dict(id="D1-P2", company_id="D1", name="Martin G.",       title="Account Executive",         email="martin@substrata.me",       side="us",   avatar_src="https://randomuser.me/api/portraits/men/41.jpg",   avatar_bg="#5243fa"),
    # Monte/Navi (D2)
    dict(id="D2-P1", company_id="D2", name="Monte",           title="Procurement Lead",          email="monte@navi.com",            side="them", avatar_src="https://randomuser.me/api/portraits/men/90.jpg",   avatar_bg="#ee72a3"),
    dict(id="D2-P2", company_id="D2", name="Rachel Park",     title="Account Executive",         email="rachel@substrata.me",       side="us",   avatar_src="https://randomuser.me/api/portraits/women/65.jpg", avatar_bg="#5243fa"),
    # Globex Ltd. (D3)
    dict(id="D3-P1", company_id="D3", name="Lisa G.",         title="Director of Partnerships",  email="lgibson@globex.com",        side="them", avatar_src="https://randomuser.me/api/portraits/women/82.jpg", avatar_bg="#ee72a3"),
    dict(id="D3-P2", company_id="D3", name="Rachel Park",     title="Account Executive",         email="rachel@substrata.me",       side="us",   avatar_src="https://randomuser.me/api/portraits/women/65.jpg", avatar_bg="#5243fa"),
    # Acme Corp (D4)
    dict(id="D4-P1", company_id="D4", name="James Chen",      title="Head of Revenue",           email="jchen@acmecorp.com",        side="them", avatar_src="https://randomuser.me/api/portraits/men/68.jpg",   avatar_bg="#ee72a3"),
    dict(id="D4-P2", company_id="D4", name="Harry K.",        title="Account Executive",         email="harry@substrata.me",        side="us",   avatar_src="https://randomuser.me/api/portraits/men/23.jpg",   avatar_bg="#5243fa"),
    # Initech (D5)
    dict(id="D5-P1", company_id="D5", name="Sara Williams",   title="VP of Sales",               email="swilliams@initech.com",     side="them", avatar_src="https://randomuser.me/api/portraits/women/91.jpg", avatar_bg="#ee72a3"),
    dict(id="D5-P2", company_id="D5", name="Laura P.",        title="Account Executive",         email="laura@substrata.me",        side="us",   avatar_src="https://randomuser.me/api/portraits/women/31.jpg", avatar_bg="#5243fa"),
    # Umbrella Corp (D6)
    dict(id="D6-P1", company_id="D6", name="Victor Crane",    title="Chief Operating Officer",   email="vcrane@umbrellacorp.com",   side="them", avatar_src="https://randomuser.me/api/portraits/men/74.jpg",   avatar_bg="#ee72a3"),
    dict(id="D6-P2", company_id="D6", name="Rachel Park",     title="Account Executive",         email="rachel@substrata.me",       side="us",   avatar_src="https://randomuser.me/api/portraits/women/65.jpg", avatar_bg="#5243fa"),
]

for c in contacts_data:
    db.add(models.Contact(**c))

# ─── 5. EMAIL THREADS ─────────────────────────────────────────────────────────

emails_data = [
    # ── Nexarion ──
    {
        "id": "C1-E1", "company_id": "C1",
        "subject": "Intro: Substrata × Nexarion",
        "messages": [
            dict(from_name="Rachel Park", sent_at="Mar 28, 9:14 AM", position=0, body="Hi Sophie,\n\nI came across Nexarion while researching high-growth HR tech companies in the region — impressive trajectory over the last 18 months.\n\nI'm reaching out because Substrata helps sales and revenue teams understand the emotional dynamics in their client conversations, which typically translates to a 15–20% lift in close rates. Given that Nexarion is scaling its enterprise sales motion, I thought it might be relevant.\n\nWould you be open to a 20-minute call this week to see if there's a fit?\n\nBest,\nRachel"),
            dict(from_name="Sophie Brennan", sent_at="Mar 28, 2:47 PM", position=1, body="Hi Rachel,\n\nThanks for reaching out — good timing actually. We've been evaluating a few tools in this space.\n\nThursday at 3 PM works for me. I'll loop in Daniel from Procurement as well.\n\nSophie"),
        ],
    },
    {
        "id": "C1-E2", "company_id": "C1",
        "subject": "Re: Proposal — Substrata for Nexarion (Annual)",
        "messages": [
            dict(from_name="Rachel Park",   sent_at="Apr 8, 10:02 AM",  position=0, body="Hi Sophie, Daniel,\n\nThank you both for last week's demo — it was great to understand the specifics of your enterprise sales cycle.\n\nAttached is our proposal for Nexarion. We're recommending the Growth tier at $94,000/year, which includes:\n- Unlimited seats for your AE team (currently 12)\n- Real-time coaching in Zoom and Google Meet\n- CRM integration (Salesforce)\n- Dedicated onboarding and a quarterly business review\n\nHappy to walk through it on a call or answer questions async. What works best?\n\nRachel"),
            dict(from_name="Daniel Osei",   sent_at="Apr 9, 4:15 PM",   position=1, body="Rachel,\n\nThanks for the detailed proposal. A few questions:\n\n1. Is the $94K fixed or is there flexibility given our team size?\n2. What does the onboarding timeline look like — we're targeting a July go-live.\n3. Data residency — we're EU-based, is there an option for European data hosting?\n\nDaniel"),
            dict(from_name="Rachel Park",   sent_at="Apr 10, 9:30 AM",  position=2, body="Daniel,\n\nGood questions:\n\n1. We can offer a 5% discount for an upfront annual commitment, bringing the total to $89,300.\n2. Onboarding is 3 weeks. If you sign by May 15, July 1 go-live is comfortably achievable.\n3. Yes — EU data residency (Frankfurt) is available on Growth tier at no additional cost.\n\nRachel"),
            dict(from_name="Sophie Brennan",sent_at="Apr 14, 11:55 AM", position=3, body="Rachel,\n\nThanks — those answers help a lot. Daniel and I are reviewing internally this week. We should have a decision by Friday.\n\nSophie"),
        ],
    },
    # ── Vanta Labs ──
    {
        "id": "C2-E1", "company_id": "C2",
        "subject": "Substrata — relevant for your sales team?",
        "messages": [
            dict(from_name="Martin G.", sent_at="Apr 7, 10:45 AM", position=0, body="Hi Priya,\n\nI noticed Vanta Labs has been growing the enterprise sales team significantly over the last year — impressive. I'm reaching out from Substrata, where we help revenue teams decode the emotional signals in their client conversations to close more deals and spot risk earlier.\n\nGiven the complexity of fintech sales cycles, I thought this might be worth a conversation. Would a 20-minute call work this week?\n\nMartin"),
            dict(from_name="Priya Nair", sent_at="Apr 8, 8:22 AM", position=1, body="Martin,\n\nGood timing — we've been looking at tools in this space. I can do Friday at 2 PM. I'll include James, our Sales Ops lead.\n\nPriya"),
        ],
    },
    {
        "id": "C2-E2", "company_id": "C2",
        "subject": "Follow-up: Demo next steps",
        "messages": [
            dict(from_name="Martin G.",      sent_at="Apr 15, 3:10 PM", position=0, body="Hi Priya, James,\n\nThanks for the demo today — great conversation. As promised, a quick summary:\n\n- We'd start with your 8 AEs on the Growth plan (~$47K/year)\n- HubSpot integration is supported natively\n- EU data residency included\n- Onboarding: 3 weeks, targeting May 20 kickoff\n\nMartin"),
            dict(from_name="James Whitfield",sent_at="Apr 15, 5:44 PM", position=1, body="Martin,\n\nOne thing I wanted to ask — does the HubSpot integration sync deal stage changes back, or is it read-only?\n\nJames"),
            dict(from_name="Martin G.",      sent_at="Apr 16, 9:00 AM", position=2, body="James,\n\nBidirectional — Substrata can update deal stage, add activity notes, and create tasks in HubSpot based on signals detected. You control which automations are active.\n\nMartin"),
        ],
    },
    # ── Orion Systems ──
    {
        "id": "C3-E1", "company_id": "C3",
        "subject": "Welcome to Substrata — Orion Systems onboarding",
        "messages": [
            dict(from_name="Harry K.",      sent_at="Apr 3, 9:00 AM",  position=0, body="Hi Marcus, Claire,\n\nIt's official — great to have Orion Systems on board. I've CC'd our onboarding team; they'll reach out within 24 hours to schedule the kickoff.\n\nA few things to expect in week one:\n- Integration setup (Salesforce + Zoom)\n- Admin dashboard access for Claire\n- First coaching session for your top 5 AEs\n\nWe're targeting full team rollout by April 28.\n\nHarry"),
            dict(from_name="Claire Fontaine",sent_at="Apr 3, 11:30 AM", position=1, body="Harry,\n\nThank you — the team is genuinely excited. One heads-up: two of our AEs are traveling April 7–9, so it might be worth timing the coaching session for April 10 or later.\n\nClaire"),
            dict(from_name="Harry K.",      sent_at="Apr 3, 12:15 PM", position=2, body="Noted — I'll pass that to onboarding. April 10 kickoff it is.\n\nHarry"),
        ],
    },
    # ── Driftline ──
    {
        "id": "C4-E1", "company_id": "C4",
        "subject": "Substrata — proposal for Driftline",
        "messages": [
            dict(from_name="Laura P.",    sent_at="Mar 18, 10:20 AM", position=0, body="Hi Tom,\n\nFollowing up on last week's demo — I've put together a proposal for Driftline.\n\nSummary: Growth plan, 10 seats, $62,000/year. Includes Pipedrive integration, 3-week onboarding, and a dedicated CSM for the first 6 months.\n\nLaura"),
            dict(from_name="Tom Eriksson",sent_at="Mar 20, 3:55 PM",  position=1, body="Laura,\n\nWe reviewed the proposal. The product is strong — no question. But we ended up going with a competitor solution that was already integrated with our existing stack. The switching cost was the deciding factor, not the product itself.\n\nI genuinely hope we can revisit in Q4.\n\nTom"),
            dict(from_name="Laura P.",    sent_at="Mar 21, 9:00 AM",  position=2, body="Tom,\n\nI appreciate you letting me know directly — that's rare.\n\nCompletely understood on the switching cost. I'll keep a note to follow up in Q4.\n\nLaura"),
        ],
    },
    {
        "id": "C4-E2", "company_id": "C4",
        "subject": "Re: Quick check-in — Driftline",
        "messages": [
            dict(from_name="Laura P.",    sent_at="Mar 29, 11:00 AM", position=0, body="Hi Nina,\n\nI wanted to close the loop properly with you as well. If there's anything we could have done differently in the process, I'd genuinely value the feedback.\n\nAlso flagging: if the new solution doesn't work out, we're happy to revisit with a migration package that reduces the switching cost significantly.\n\nLaura"),
            dict(from_name="Nina Hartley",sent_at="Mar 29, 4:30 PM",  position=1, body="Laura,\n\nHonestly, the evaluation was close. The competing product had a native connector for our TMS. The Substrata product scored higher on every other dimension we assessed.\n\nI'll keep your name for Q4.\n\nNina"),
        ],
    },
    # ── Caspian Group ──
    {
        "id": "C5-E1", "company_id": "C5",
        "subject": "Substrata for Caspian Group — worth a look?",
        "messages": [
            dict(from_name="Rachel Park", sent_at="Mar 22, 9:30 AM",  position=0, body="Hi Lena,\n\nI came across Caspian Group through a mutual connection at PropTech Connect. Impressive trajectory in the commercial real estate space.\n\nI'm reaching out because Substrata helps sales teams understand the human dynamics in their deals — not just what prospects say, but how they really feel about moving forward.\n\nWould a 20-minute conversation this week make sense?\n\nRachel"),
            dict(from_name="Lena Volkov", sent_at="Mar 25, 11:40 AM", position=1, body="Rachel,\n\nSure, I'm happy to hear more. Thursday at 4 PM?\n\nLena"),
        ],
    },
    {
        "id": "C5-E2", "company_id": "C5",
        "subject": "Re: Following up — Caspian Group",
        "messages": [
            dict(from_name="Rachel Park", sent_at="Mar 29, 10:00 AM", position=0, body="Hi Lena,\n\nGreat talking last week. As discussed, I'm sending over a brief one-pager on Substrata's use case for long-cycle sales teams.\n\nKey takeaway for Caspian: the biggest value we see in real estate sales is around stakeholder mapping — tracking who's engaged, who's drifted, and who's a hidden decision maker.\n\nHappy to set up a short demo when you've had a chance to review.\n\nRachel"),
        ],
    },
]

for e in emails_data:
    thread = models.EmailThread(id=e["id"], company_id=e["company_id"], subject=e["subject"])
    db.add(thread)
    db.flush()
    for m in e["messages"]:
        db.add(models.EmailMessage(thread_id=e["id"], **m))

# ─── 6. MEETINGS ──────────────────────────────────────────────────────────────

meetings_data = [
    # ── Nexarion ──
    {
        "id": "C1-M1", "company_id": "C1", "title": "Intro Call — Nexarion × Substrata",
        "meeting_type": "Intro", "meeting_date": "Apr 1, 2026", "meeting_time": "3:00 PM",
        "platform": "Google Meet", "duration_mins": 24,
        "participants": [
            dict(name="Rachel Park",    title="Account Executive",  company="Substrata", side="us"),
            dict(name="Sophie Brennan", title="VP of People",       company="Nexarion",  side="them"),
            dict(name="Daniel Osei",    title="Head of Procurement", company="Nexarion", side="them"),
        ],
        "transcript": [
            dict(position=0,  speaker="Rachel Park",    text="Thanks for making time, Sophie, Daniel. Quick agenda — I'll give you a 5-minute overview of what Substrata does, then I'd love to understand your current sales setup, and we can figure out if there's a fit. Sound good?"),
            dict(position=1,  speaker="Sophie Brennan", text="Perfect. We've been doing some research in this area, so looking forward to it."),
            dict(position=2,  speaker="Rachel Park",    text="Great. So Substrata is an AI layer that sits on top of your sales conversations — Zoom, Google Meet, email — and gives your reps real-time signals about where the prospect is emotionally."),
            dict(position=3,  speaker="Daniel Osei",    text="So it's essentially sentiment analysis, but applied to live calls?"),
            dict(position=4,  speaker="Rachel Park",    text="That's the core, yes — but it goes beyond sentiment. We model relationship dynamics: who's driving the conversation, where there's resistance, when the energy shifts."),
            dict(position=5,  speaker="Sophie Brennan", text="That's actually interesting for us. We have 12 AEs and our enterprise cycle is about 90 days. We lose deals late-stage sometimes and it's hard to diagnose why."),
            dict(position=6,  speaker="Rachel Park",    text="That's exactly the pattern we see. Late-stage loss is almost always a signal that was visible earlier — a stakeholder who went quiet, a tone shift after pricing came up."),
            dict(position=7,  speaker="Daniel Osei",    text="Mostly CRM notes and call recordings. Managers review recordings manually but it's not consistent."),
            dict(position=8,  speaker="Rachel Park",    text="Got it. That's a common gap. With Substrata, every call gets automatically analyzed and surfaced in a deal view — your managers don't need to find the right moment in a 45-minute recording."),
            dict(position=9,  speaker="Sophie Brennan", text="What does implementation look like? We're pretty lean on IT."),
            dict(position=10, speaker="Rachel Park",    text="Very light. It's a browser extension for your AEs and a Salesforce integration for your managers. Setup takes about a day; onboarding is 3 weeks end to end."),
            dict(position=11, speaker="Sophie Brennan", text="And pricing — ballpark?"),
            dict(position=12, speaker="Rachel Park",    text="For a team of 12, you'd be looking at roughly $90–100K annually. I'll put together a specific proposal after we do a proper demo. Should we set that up?"),
            dict(position=13, speaker="Sophie Brennan", text="Yes — let's do it. Next week works. I'll send over some slots."),
        ],
    },
    {
        "id": "C1-M2", "company_id": "C1", "title": "Product Demo — Nexarion",
        "meeting_type": "Demo", "meeting_date": "Apr 8, 2026", "meeting_time": "2:00 PM",
        "platform": "Zoom", "duration_mins": 41,
        "participants": [
            dict(name="Rachel Park",    title="Account Executive",  company="Substrata", side="us"),
            dict(name="Sophie Brennan", title="VP of People",       company="Nexarion",  side="them"),
            dict(name="Daniel Osei",    title="Head of Procurement", company="Nexarion", side="them"),
        ],
        "transcript": [
            dict(position=0,  speaker="Rachel Park",    text="I'll share my screen now. Let me take you through a live deal view first — this is what your managers would see every morning."),
            dict(position=1,  speaker="Sophie Brennan", text="Oh, this is cleaner than I expected. I thought it would feel more like a dashboard dump."),
            dict(position=2,  speaker="Rachel Park",    text="Yeah, we've been deliberate about that. The principle is — surface only what requires action. Everything else stays in the background."),
            dict(position=3,  speaker="Daniel Osei",    text="That signal about the tone shift — how is that derived exactly? Is it keyword-based?"),
            dict(position=4,  speaker="Rachel Park",    text="Good question. It's a combination — prosodic features like pace and pitch variance, turn-taking patterns, and semantic signals. We trained the model on over 2 million B2B sales calls."),
            dict(position=5,  speaker="Daniel Osei",    text="Does it require the calls to be recorded through a specific platform?"),
            dict(position=6,  speaker="Rachel Park",    text="No — it works via a browser extension that captures the audio stream locally. Nothing is stored unless you opt into the recording feature. GDPR-compliant by design."),
            dict(position=7,  speaker="Sophie Brennan", text="That's going to matter for our legal team. Can you send the data processing agreement?"),
            dict(position=8,  speaker="Rachel Park",    text="Absolutely — I'll include it with the proposal. Let me show you the coaching overlay now — this is what your AEs see in real time during a call."),
            dict(position=9,  speaker="Sophie Brennan", text="So they see this while they're talking to a prospect?"),
            dict(position=10, speaker="Rachel Park",    text="Yes. It's a small panel — non-intrusive. It shows three things: the current engagement level, a prompt if the prospect seems to be losing interest, and a flag if a buying signal appears."),
            dict(position=11, speaker="Daniel Osei",    text="What's the typical adoption curve?"),
            dict(position=12, speaker="Rachel Park",    text="First two weeks are exploratory — reps check it after calls rather than during. By week four, most are actively using the real-time panel. We see about 85% DAU after 30 days on teams that complete onboarding."),
            dict(position=13, speaker="Sophie Brennan", text="Honestly this is more mature than I expected. We've looked at two competitors and neither had this level of detail."),
        ],
    },
    {
        "id": "C1-M3", "company_id": "C1", "title": "Commercial Review — Nexarion",
        "meeting_type": "Contract Review", "meeting_date": "Apr 17, 2026", "meeting_time": "11:00 AM",
        "platform": "Google Meet", "duration_mins": 28,
        "participants": [
            dict(name="Rachel Park",    title="Account Executive",    company="Substrata", side="us"),
            dict(name="Ethan Johnson",  title="Senior Sales Manager", company="Substrata", side="us"),
            dict(name="Sophie Brennan", title="VP of People",         company="Nexarion",  side="them"),
            dict(name="Daniel Osei",    title="Head of Procurement",  company="Nexarion",  side="them"),
        ],
        "transcript": [
            dict(position=0,  speaker="Sophie Brennan", text="Thanks for making time again. We've reviewed the proposal internally and we're very close to a yes. Two remaining questions."),
            dict(position=1,  speaker="Ethan Johnson",  text="Of course — go ahead."),
            dict(position=2,  speaker="Sophie Brennan", text="First, the term. We'd prefer to start with a 12-month pilot rather than commit to a multi-year immediately. Is that possible at the same unit price?"),
            dict(position=3,  speaker="Ethan Johnson",  text="Yes, 12 months works. The $89,300 figure Rachel shared stands for an annual commitment, payable upfront or in two installments."),
            dict(position=4,  speaker="Daniel Osei",    text="Two installments would work better for our budget cycle. The split — I assume it's 50/50?"),
            dict(position=5,  speaker="Rachel Park",    text="Correct. 50% on signing, 50% at month six."),
            dict(position=6,  speaker="Daniel Osei",    text="Second question: SLA. Our ops team is asking for 99.9% uptime with a defined response window for P1 incidents."),
            dict(position=7,  speaker="Ethan Johnson",  text="We're at 99.95% uptime historically. Our standard contract includes 99.9% SLA with a 2-hour response for P1. We can put that in writing."),
            dict(position=8,  speaker="Sophie Brennan", text="That's fine. I think we're at the point where I just need legal to review the MSA and DPA, and we should be good to sign."),
            dict(position=9,  speaker="Rachel Park",    text="Perfect. I'll send both documents today. What's your legal team's typical turnaround?"),
            dict(position=10, speaker="Sophie Brennan", text="Usually a week if there are no redlines, two weeks if there are. I'll flag it as priority."),
            dict(position=11, speaker="Rachel Park",    text="Appreciated. If we can get documents back by April 25th, we're still comfortably on track for the July 1st go-live."),
            dict(position=12, speaker="Sophie Brennan", text="That's the plan. I'll hold you to it."),
        ],
    },
    # ── Vanta Labs ──
    {
        "id": "C2-M1", "company_id": "C2", "title": "Discovery Call — Vanta Labs",
        "meeting_type": "Intro", "meeting_date": "Apr 11, 2026", "meeting_time": "2:00 PM",
        "platform": "Google Meet", "duration_mins": 22,
        "participants": [
            dict(name="Martin G.",       title="Account Executive",    company="Substrata",   side="us"),
            dict(name="Priya Nair",      title="Chief Revenue Officer", company="Vanta Labs", side="them"),
            dict(name="James Whitfield", title="Sales Operations Lead", company="Vanta Labs", side="them"),
        ],
        "transcript": [
            dict(position=0,  speaker="Martin G.",       text="Thanks for jumping on. Quick plan — I'll give you the 3-minute version of Substrata, then I want to understand your setup, and we'll decide if a demo makes sense. Sound good?"),
            dict(position=1,  speaker="Priya Nair",      text="Sure, go ahead."),
            dict(position=2,  speaker="Martin G.",       text="Substrata is an AI platform that analyzes the emotional and relational dynamics in your sales calls and emails. It tells your reps when a prospect is genuinely interested versus politely engaged, flags deals at risk before your CRM does, and gives managers a real-time view of pipeline health."),
            dict(position=3,  speaker="Priya Nair",      text="We've looked at conversation intelligence tools before. What differentiates you from, say, Gong?"),
            dict(position=4,  speaker="Martin G.",       text="Good question. Gong is primarily a recording and keyword analysis tool. We focus on the relational layer — who's driving the dynamic, when there's hesitation that wasn't verbalized, when the power balance in a deal shifts."),
            dict(position=5,  speaker="James Whitfield", text="What's your CRM stack?"),
            dict(position=6,  speaker="Martin G.",       text="We integrate with Salesforce, HubSpot, and Pipedrive. Which are you on?"),
            dict(position=7,  speaker="Priya Nair",      text="HubSpot."),
            dict(position=8,  speaker="Martin G.",       text="Perfect — that's one of our tightest integrations. Two-way sync, deal stage updates, activity logging. How big is your sales team?"),
            dict(position=9,  speaker="Priya Nair",      text="8 AEs right now, scaling to 14 by Q3."),
            dict(position=10, speaker="Martin G.",       text="Good to know — pricing scales by seat so I can give you a model that covers both phases. What would success look like for you in the first 6 months?"),
            dict(position=11, speaker="Priya Nair",      text="Better late-stage predictability. We lose deals in the last 30 days that we thought were done. It costs us on forecasting."),
            dict(position=12, speaker="Martin G.",       text="That's exactly the signal we catch — tone shifts and disengagement patterns in weeks 8–10 of a typical fintech cycle. Let me set up a demo. When works next week?"),
        ],
    },
    {
        "id": "C2-M2", "company_id": "C2", "title": "Product Demo — Vanta Labs",
        "meeting_type": "Demo", "meeting_date": "Apr 15, 2026", "meeting_time": "11:00 AM",
        "platform": "Zoom", "duration_mins": 38,
        "participants": [
            dict(name="Martin G.",       title="Account Executive",    company="Substrata",   side="us"),
            dict(name="Priya Nair",      title="Chief Revenue Officer", company="Vanta Labs", side="them"),
            dict(name="James Whitfield", title="Sales Operations Lead", company="Vanta Labs", side="them"),
        ],
        "transcript": [
            dict(position=0,  speaker="Martin G.",       text="I'm going to start with the manager view since that seemed most relevant from our last call. This is what your RevOps or sales manager sees first thing in the morning."),
            dict(position=1,  speaker="Priya Nair",      text="Okay, walk me through it."),
            dict(position=2,  speaker="Martin G.",       text="This deal here — Helix Corp — has a risk flag that appeared two days ago. The flag was triggered because the main decision maker went from responding in 4 hours to 3 days, and their last call showed a 40% drop in verbal engagement versus their baseline."),
            dict(position=3,  speaker="Priya Nair",      text="That's exactly the kind of signal we miss. We see it in hindsight after we lose the deal."),
            dict(position=4,  speaker="Martin G.",       text="And by then it's too late to course-correct. The system gives you a 2-to-3-week head start."),
            dict(position=5,  speaker="James Whitfield", text="Does it draft the email or just suggest the approach?"),
            dict(position=6,  speaker="Martin G.",       text="It suggests the approach and tone — we don't auto-draft, because your reps need to own the message. But the suggestion is quite specific: 'send a low-pressure check-in, reference their last concern, don't push for a meeting yet.'"),
            dict(position=7,  speaker="Priya Nair",      text="That's sensible. I wouldn't want it writing emails on behalf of my team."),
            dict(position=8,  speaker="Martin G.",       text="Let me switch to the rep view now — this is the real-time coaching panel during a live call."),
            dict(position=9,  speaker="James Whitfield", text="This runs in-browser?"),
            dict(position=10, speaker="Martin G.",       text="Yes — Chrome extension. No app to install, nothing to manage on the backend. It shows live engagement, a flag if the conversation energy drops, and a positive signal if the prospect is showing buying intent."),
            dict(position=11, speaker="Priya Nair",      text="How long does it take for reps to actually start using it in calls?"),
            dict(position=12, speaker="Martin G.",       text="Most reps engage with it actively by week two. The first week is usually post-call review — they check what the system caught after the conversation. That alone tends to be an aha moment."),
            dict(position=13, speaker="Priya Nair",      text="I want to see the HubSpot integration side before we finish."),
        ],
    },
    # ── Orion Systems ──
    {
        "id": "C3-M1", "company_id": "C3", "title": "Closing Call — Orion Systems",
        "meeting_type": "Closing", "meeting_date": "Apr 1, 2026", "meeting_time": "10:00 AM",
        "platform": "Zoom", "duration_mins": 32,
        "participants": [
            dict(name="Harry K.",        title="Account Executive",         company="Substrata",      side="us"),
            dict(name="Ava Kim",         title="Head of Customer Success",  company="Substrata",      side="us"),
            dict(name="Marcus Webb",     title="Chief Technology Officer",  company="Orion Systems",  side="them"),
            dict(name="Claire Fontaine", title="Director, Sales Enablement",company="Orion Systems",  side="them"),
        ],
        "transcript": [
            dict(position=0,  speaker="Harry K.",        text="Marcus, Claire — good to have you both. Today I want to make sure we've addressed everything on your end before we move to contract. Where do you stand?"),
            dict(position=1,  speaker="Marcus Webb",     text="We're in a good place. Legal cleared the DPA last week, and the security review came back clean. Claire has one remaining question."),
            dict(position=2,  speaker="Claire Fontaine", text="It's about the rollout sequence. We have 22 AEs. Can we phase the rollout — start with 10, then expand — without changing the contract?"),
            dict(position=3,  speaker="Ava Kim",         text="Absolutely. We actually recommend a phased approach. We start with your top performers — they generate the best signal data and become internal champions. We typically expand in weeks 4 to 6."),
            dict(position=4,  speaker="Claire Fontaine", text="Perfect. That addresses it."),
            dict(position=5,  speaker="Harry K.",        text="Great. So on the commercial side — we have the Premium tier at $138K annually, full 22-seat deployment, Salesforce integration, and a dedicated CSM — which will be Ava."),
            dict(position=6,  speaker="Marcus Webb",     text="No changes from our side. The board approved the budget last Thursday."),
            dict(position=7,  speaker="Harry K.",        text="Excellent. I'll send the MSA and order form today. If you can get signatures back by Friday, we can kick off onboarding next week."),
            dict(position=8,  speaker="Marcus Webb",     text="Friday works. I'll sign; Claire will countersign from the operational side."),
            dict(position=9,  speaker="Ava Kim",         text="I'll send you a pre-onboarding checklist alongside the contract — just 10 minutes of work on your end to get us ready to move fast."),
            dict(position=10, speaker="Claire Fontaine", text="Appreciate the smooth process. This is how it should go."),
            dict(position=11, speaker="Harry K.",        text="We'll make the rest of the experience match. Looking forward to it, Marcus, Claire."),
        ],
    },
    {
        "id": "C3-M2", "company_id": "C3", "title": "Onboarding Kickoff — Orion Systems",
        "meeting_type": "Follow-Up", "meeting_date": "Apr 10, 2026", "meeting_time": "9:00 AM",
        "platform": "Google Meet", "duration_mins": 45,
        "participants": [
            dict(name="Harry K.",        title="Account Executive",         company="Substrata",      side="us"),
            dict(name="Ava Kim",         title="Head of Customer Success",  company="Substrata",      side="us"),
            dict(name="Claire Fontaine", title="Director, Sales Enablement",company="Orion Systems",  side="them"),
            dict(name="Marcus Webb",     title="Chief Technology Officer",  company="Orion Systems",  side="them"),
        ],
        "transcript": [
            dict(position=0,  speaker="Ava Kim",         text="Welcome to the official kickoff. I'm Ava, I'll be your dedicated CSM for the first year. Today we'll do: integration confirmation, admin setup for Claire, and a quick walkthrough of the coaching module with your first cohort of AEs."),
            dict(position=1,  speaker="Claire Fontaine", text="The 10 AEs are ready. We briefed them yesterday."),
            dict(position=2,  speaker="Ava Kim",         text="Fantastic. Marcus, the Salesforce integration token — did you get that from your admin?"),
            dict(position=3,  speaker="Marcus Webb",     text="Yes, I have it here."),
            dict(position=4,  speaker="Ava Kim",         text="If you paste it into the admin panel now I can verify it live. This should take about 2 minutes."),
            dict(position=5,  speaker="Marcus Webb",     text="Done."),
            dict(position=6,  speaker="Ava Kim",         text="Connected — I can see 22 opportunities synced already. Great. Claire, I'm sending you admin access now. You'll get an email in about 30 seconds."),
            dict(position=7,  speaker="Claire Fontaine", text="Got it. I'm in."),
            dict(position=8,  speaker="Ava Kim",         text="Perfect. Let me walk you through the team dashboard. This is where you'll monitor adoption — daily active users, coaching interactions, deals with flags."),
            dict(position=9,  speaker="Claire Fontaine", text="We've already sent them the install link. Three have confirmed."),
            dict(position=10, speaker="Harry K.",        text="Ava, do you want to do the AE session now or schedule it separately?"),
            dict(position=11, speaker="Ava Kim",         text="I'd suggest a separate 30-minute session for the AE cohort. Claire, can you get 10 of them on a call Thursday?"),
            dict(position=12, speaker="Claire Fontaine", text="Thursday at 2 PM should work. I'll confirm today."),
        ],
    },
    # ── Driftline ──
    {
        "id": "C4-M1", "company_id": "C4", "title": "Intro Call — Driftline",
        "meeting_type": "Intro", "meeting_date": "Mar 5, 2026", "meeting_time": "10:30 AM",
        "platform": "Google Meet", "duration_mins": 19,
        "participants": [
            dict(name="Laura P.",     title="Account Executive", company="Substrata", side="us"),
            dict(name="Tom Eriksson", title="VP of Sales",       company="Driftline", side="them"),
        ],
        "transcript": [
            dict(position=0,  speaker="Laura P.",     text="Thanks for the time, Tom. I'll keep this tight — what does Substrata do, why might it matter for Driftline, and is a deeper conversation worth it."),
            dict(position=1,  speaker="Tom Eriksson", text="Perfect. Go."),
            dict(position=2,  speaker="Laura P.",     text="We're an AI platform that reads the emotional and relational dynamics in sales conversations — calls and emails — and tells your team what's really happening in a deal: is this prospect genuinely engaged, are they drifting, is a stakeholder going cold."),
            dict(position=3,  speaker="Tom Eriksson", text="We use Gong for call recording. How is this different?"),
            dict(position=4,  speaker="Laura P.",     text="Gong analyzes what was said. We analyze how it was said and the relational pattern around it. You can know a prospect mentioned 'budget concerns' — Gong tells you that. What Substrata tells you is whether the tone of that comment was a soft objection you can handle or a hard signal the deal is over."),
            dict(position=5,  speaker="Tom Eriksson", text="Interesting distinction. What's your CRM integration story?"),
            dict(position=6,  speaker="Laura P.",     text="Salesforce, HubSpot, Pipedrive. Which are you on?"),
            dict(position=7,  speaker="Tom Eriksson", text="Pipedrive, and we've got a custom TMS on top."),
            dict(position=8,  speaker="Laura P.",     text="Pipedrive we support natively. The TMS would depend on how the data flows — worth exploring. How many AEs are we talking?"),
            dict(position=9,  speaker="Tom Eriksson", text="10 now, possibly 14 by mid-year."),
            dict(position=10, speaker="Laura P.",     text="And what's your biggest sales challenge right now?"),
            dict(position=11, speaker="Tom Eriksson", text="Late-stage losses, honestly. We get to proposal stage and things go quiet. We can't always tell if it's dead or just slow."),
            dict(position=12, speaker="Laura P.",     text="That's exactly the use case we're strongest at. Let me set up a proper demo. When works next week?"),
        ],
    },
    {
        "id": "C4-M2", "company_id": "C4", "title": "Demo — Driftline",
        "meeting_type": "Demo", "meeting_date": "Mar 12, 2026", "meeting_time": "2:00 PM",
        "platform": "Zoom", "duration_mins": 44,
        "participants": [
            dict(name="Laura P.",     title="Account Executive", company="Substrata", side="us"),
            dict(name="Tom Eriksson", title="VP of Sales",       company="Driftline", side="them"),
            dict(name="Nina Hartley", title="Sales Ops Manager", company="Driftline", side="them"),
        ],
        "transcript": [
            dict(position=0,  speaker="Laura P.",     text="Great to meet you both. Nina, Tom mentioned you'd be joining — what's your angle on this evaluation?"),
            dict(position=1,  speaker="Nina Hartley", text="I'm looking at integration depth and data quality. Tom is looking at sales outcomes. Between us we cover most of the decision."),
            dict(position=2,  speaker="Laura P.",     text="Perfect — I'll make sure to cover both. Let me share my screen. I'll start with a scenario that mirrors what Tom described — a deal that went quiet in late stage."),
            dict(position=3,  speaker="Tom Eriksson", text="Yes, show me that."),
            dict(position=4,  speaker="Laura P.",     text="So this is a real example — anonymized. The deal was in proposal stage for 28 days. CRM showed it as 70% likely to close. No one flagged it as at-risk. But if you look at the signal timeline here — day 12, the primary contact's response latency doubled."),
            dict(position=5,  speaker="Tom Eriksson", text="And what actually happened?"),
            dict(position=6,  speaker="Laura P.",     text="They went with a competitor. The AE found out via a brief email 6 days later. With these signals, the recommended intervention would have been at day 14 — a reframe call to re-establish organizational buy-in."),
            dict(position=7,  speaker="Nina Hartley", text="How is the data extracted from the call? We use a custom recording setup."),
            dict(position=8,  speaker="Laura P.",     text="The extension captures the audio stream directly in-browser. It doesn't rely on the recording file, so custom setups don't affect it."),
            dict(position=9,  speaker="Nina Hartley", text="Zoom, occasionally Teams."),
            dict(position=10, speaker="Laura P.",     text="Both are supported. Teams integration is newer — fewer features than Zoom, but the core signals work."),
            dict(position=11, speaker="Tom Eriksson", text="And the Pipedrive connection — show me that."),
            dict(position=12, speaker="Laura P.",     text="Of course. Here's the deal view inside Pipedrive after Substrata integration. You see a new column: Relationship Health. Green, amber, red. Clicking amber opens the detail — here's the signal log, here's the recommended action."),
        ],
    },
    # ── Caspian Group ──
    {
        "id": "C5-M1", "company_id": "C5", "title": "Discovery Call — Caspian Group",
        "meeting_type": "Intro", "meeting_date": "Mar 27, 2026", "meeting_time": "4:00 PM",
        "platform": "Google Meet", "duration_mins": 21,
        "participants": [
            dict(name="Rachel Park", title="Account Executive", company="Substrata",     side="us"),
            dict(name="Lena Volkov", title="Head of Growth",    company="Caspian Group", side="them"),
            dict(name="Ben Adler",   title="Sales Manager",     company="Caspian Group", side="them"),
        ],
        "transcript": [
            dict(position=0,  speaker="Rachel Park", text="Thanks for making time, Lena, Ben. Quick context — I'll give you the 2-minute version of what we do, then I'd love to understand your sales setup and whether any of it resonates."),
            dict(position=1,  speaker="Lena Volkov", text="Yes, go ahead."),
            dict(position=2,  speaker="Rachel Park", text="Substrata is an AI platform that analyzes the relational and emotional dynamics in your sales conversations. It reads signals that humans often miss — when a prospect is genuinely interested vs. going through the motions, when a stakeholder is quietly losing confidence."),
            dict(position=3,  speaker="Ben Adler",   text="How is that different from just reviewing call recordings?"),
            dict(position=4,  speaker="Rachel Park", text="Call recordings tell you what happened. We tell you what it meant — and what you should do next. The difference is about 2 to 3 weeks of lead time on catching problems."),
            dict(position=5,  speaker="Lena Volkov", text="In real estate, our sales cycles are 4 to 6 months. There are a lot of quiet periods where we're genuinely not sure if a deal is progressing or stalled."),
            dict(position=6,  speaker="Rachel Park", text="That's the exact pattern we address. We track engagement across every touchpoint — calls, emails, even response latency — and build a relationship health score over time."),
            dict(position=7,  speaker="Ben Adler",   text="How many reps are we talking about for pricing?"),
            dict(position=8,  speaker="Rachel Park", text="How many do you have today?"),
            dict(position=9,  speaker="Ben Adler",   text="Six AEs, all focused on commercial clients."),
            dict(position=10, speaker="Rachel Park", text="For a team of six, you'd be looking at roughly $31,000/year on our Starter plan. That covers unlimited call analysis, email signal tracking, and CRM integration."),
            dict(position=11, speaker="Lena Volkov", text="Possibly. Let me discuss internally with Ben and come back to you with a timeline."),
            dict(position=12, speaker="Rachel Park", text="Of course. I'll send a short recap and one-pager after this — gives you something concrete to share internally."),
        ],
    },
]

for m in meetings_data:
    meeting = models.Meeting(
        id=m["id"], company_id=m["company_id"], title=m["title"],
        meeting_type=m["meeting_type"], meeting_date=m["meeting_date"],
        meeting_time=m["meeting_time"], platform=m["platform"],
        duration_mins=m["duration_mins"],
    )
    db.add(meeting)
    db.flush()
    for p in m["participants"]:
        db.add(models.MeetingParticipant(meeting_id=m["id"], **p))
    for t in m["transcript"]:
        db.add(models.TranscriptLine(meeting_id=m["id"], **t))

# ─── 7. SIGNALS ───────────────────────────────────────────────────────────────

signals_data = [
    dict(id="s1",  company_id="D2",  company_name="Monte",        company_logo=None,                        event_type="Monte opened your email",                   icon_key="email_opened",     event_count=7,    count_variant="high", timestamp="2:32 pm", date_group="Today",     related_to="Re: Possible change in point of contract",  is_unread=True),
    dict(id="s2",  company_id="D1",  company_name="Spellar",       company_logo="/icons/spellar-avatar-b.png",event_type="Spellar opened your email",                  icon_key="email_opened",     event_count=2,    count_variant="low",  timestamp="1:18 pm", date_group="Today",     related_to="Re: Possible change in point of contract",  is_unread=True),
    dict(id="s3",  company_id="D4",  company_name="Acme Inc.",     company_logo=None,                        event_type="Lisa G.'s reply shifted the tone positive",  icon_key="sentiment_positive",event_count=None, count_variant=None,  timestamp="12:44 pm",date_group="Today",     related_to="Q4 Partnership discussion",                 is_unread=True),
    dict(id="s4",  company_id="D3",  company_name="Globex Ltd.",   company_logo=None,                        event_type="Lisa G. shared the meeting invitation",      icon_key="link_shared",      event_count=None, count_variant=None,  timestamp="11:05 am",date_group="Today",     related_to="Platform_Overview_2025_Final.pdf",           is_unread=True),
    dict(id="s5",  company_id="D2",  company_name="Monte",         company_logo=None,                        event_type="Lisa G. replied and added a new contact to the thread",icon_key="contact_added",event_count=None,count_variant=None,  timestamp="9:41 am", date_group="Today",     related_to="Re: Possible change in point of contract",  is_unread=False),
    dict(id="s6",  company_id="D6",  company_name="Umbrella Corp", company_logo=None,                        event_type="Lisa G.'s reply shifted the tone negative",  icon_key="sentiment_negative",event_count=None,count_variant=None,  timestamp="8:17 am", date_group="Today",     related_to="Re: Pricing discussion",                    is_unread=False),
    dict(id="s7",  company_id=None,  company_name="Substrata",     company_logo=None,                        event_type="Lisa G. shared a link to the meeting analysis",icon_key="link_shared",    event_count=None, count_variant=None,  timestamp="4:02 pm", date_group="Yesterday", related_to="Meeting: Product 2025 — Jan 9",              is_unread=False),
    dict(id="s8",  company_id="D1",  company_name="Spellar",       company_logo="/icons/spellar-avatar-b.png",event_type="Someone from Spellar was removed from the thread",icon_key="contact_removed",event_count=None,count_variant=None, timestamp="3:31 pm", date_group="Yesterday", related_to="Meeting: Product 2025 — Jan 9",              is_unread=False),
    dict(id="s9",  company_id="D1",  company_name="Spellar",       company_logo="/icons/spellar-avatar-b.png",event_type="The main contact at Spellar changed",          icon_key="contact_changed",  event_count=None, count_variant=None,  timestamp="3:30 pm", date_group="Yesterday", related_to="Meeting: Product 2025 — Jan 9",              is_unread=False),
    dict(id="s10", company_id=None,  company_name="Substrata",     company_logo=None,                        event_type="Lisa G.'s reply shifted the tone positive",  icon_key="sentiment_positive",event_count=None,count_variant=None,  timestamp="11:22 am",date_group="Yesterday", related_to="Re: Possible change in point of contract",  is_unread=False),
    dict(id="s11", company_id=None,  company_name="Substrata",     company_logo=None,                        event_type="Lisa G.'s reply shifted the tone positive",  icon_key="sentiment_positive",event_count=None,count_variant=None,  timestamp="9:08 am", date_group="Yesterday", related_to="Re: Possible change in point of contract",  is_unread=False),
]

for s in signals_data:
    db.add(models.Signal(**s))

# ─── 8. CALENDAR EVENTS (today's meetings for UpcomingMeetings panel) ─────────

calendar_events = [
    # Today
    dict(title="Pipeline Review — Sales Team",          event_time="09:00 AM", event_date="Today",    platform="Google Meet", priority="regular",   company_id=None,  ai_coaching=True),
    dict(title="Martin G. and Substrata",               event_time="11:35 AM", event_date="Today",    platform="Zoom",        priority="important", company_id="D1",  ai_coaching=False),
    dict(title="Substrata Product — Recurring Session", event_time="11:35 AM", event_date="Today",    platform="Google Meet", priority="routine",   company_id=None,  ai_coaching=False),
    dict(title="Martin G. and Rachel",                  event_time="11:55 AM", event_date="Today",    platform="Google Meet", priority="follow-up", company_id="D1",  ai_coaching=False),
    dict(title="Monte",                                 event_time="03:00 PM", event_date="Today",    platform="Google Meet", priority="high",      company_id="D2",  ai_coaching=True),
    # Tomorrow
    dict(title="Commercial Review — Nexarion",          event_time="10:00 AM", event_date="Tomorrow", platform="Google Meet", priority="important", company_id="C1",  ai_coaching=True),
    dict(title="Weekly Team Sync",                      event_time="12:00 PM", event_date="Tomorrow", platform="Zoom",        priority="regular",   company_id=None,  ai_coaching=False),
    # Wed
    dict(title="Vanta Labs — Proposal Walk-through",    event_time="02:00 PM", event_date="Wed",      platform="Zoom",        priority="high",      company_id="C2",  ai_coaching=True),
    # Thu
    dict(title="QBR Prep — Orion Systems",              event_time="10:30 AM", event_date="Thu",      platform="Google Meet", priority="routine",   company_id="C3",  ai_coaching=False),
    # Fri
    dict(title="Caspian Group — Follow-Up Demo",        event_time="03:00 PM", event_date="Fri",      platform="Google Meet", priority="important", company_id="C5",  ai_coaching=True),
]

for e in calendar_events:
    db.add(models.CalendarEvent(**e))

# ─── 9. PIPELINE SNAPSHOT ─────────────────────────────────────────────────────

snapshot = models.PipelineSnapshot(
    total_value="$3.5M",
    total_deals=219,
    wow_change="+12%",
    win_rate=38.5,
    win_rate_delta="+2.1 pp",
    win_rate_period="30-day rolling",
    avg_deal_cycle_days=34,
    avg_deal_cycle_delta=-3,
    deals_at_risk=2,
    snapshot_date="Apr 17, 2026",
)
db.add(snapshot)
db.flush()

stage_rows = [
    dict(stage_id="discovery",    label="Discovery",    count=132, value="$2.1M", wow="+22", trend="up"),
    dict(stage_id="negotiations", label="Negotiations", count=51,  value="$1.4M", wow="+8",  trend="up"),
    dict(stage_id="closed-won",   label="Closed Won",   count=32,  value="$890K", wow="+4",  trend="up"),
    dict(stage_id="closed-lost",  label="Closed Lost",  count=4,   value="$95K",  wow="+1",  trend="down"),
]

for row in stage_rows:
    db.add(models.PipelineStage(snapshot_id=snapshot.id, **row))

# ─── Commit ───────────────────────────────────────────────────────────────────
db.commit()
db.close()

print("✓ Database seeded successfully.")
print("  6 team members")
print("  11 companies / deals")
print("  26 contacts")
print("  9 email threads (33 messages)")
print("  9 meetings (123 transcript lines)")
print("  11 signals")
print("  10 calendar events")
print("  1 pipeline snapshot (4 stages)")
