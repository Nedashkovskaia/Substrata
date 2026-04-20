// scenario.js — Substrata Assistant Panel scenario data
// All content is seeded from task001.md background data universe.
// Do not hardcode values in components — import from here.

// ─── Pipeline Snapshot ────────────────────────────────────────────────────────

export const pipeline = {
  stages: [
    { id: 'discovery',    label: 'Discovery',    count: 132, value: '$2.1M', wow: '+22', trend: 'up'   },
    { id: 'negotiations', label: 'Negotiations', count: 51,  value: '$1.4M', wow: '+8',  trend: 'up'   },
    { id: 'closed-won',   label: 'Closed Won',   count: 32,  value: '$890K', wow: '+4',  trend: 'up'   },
    { id: 'closed-lost',  label: 'Closed Lost',  count: 4,   value: '$95K',  wow: '+1',  trend: 'down' },
  ],
  totalValue: '$3.5M',
  totalDeals: 219,
  wowChange: '+12%',
  winRate: { value: 38.5, delta: '+2.1 pp', period: '30-day rolling' },
  avgDealCycle: { days: 34, delta: -3, improving: true },
  dealsAtRisk: 2,
}

// ─── Deals ────────────────────────────────────────────────────────────────────

export const deals = [
  {
    id: 'D1',
    name: 'Spellar',
    stage: 'Negotiations',
    value: '$48,000',
    owner: 'Martin G.',
    status: 'At Risk',
    riskLevel: 'high',
    daysSinceContact: 9,
    lastContact: 'Sep 3',
    riskScore: 82,
    daysInStage: 28,
    avgDaysInStage: 21,
  },
  {
    id: 'D2',
    name: 'Monte',
    stage: 'Discovery',
    value: '$65,000',
    owner: 'Rachel',
    status: 'Opportunity',
    riskLevel: 'low',
    daysSinceContact: 0,
    meetingTime: '3:00 PM',
    platform: 'Google Meet',
  },
  {
    id: 'D3',
    name: 'Globex Ltd.',
    stage: 'Negotiations',
    value: '$120,000',
    owner: 'Rachel',
    status: 'ACTIVE',
    riskLevel: 'low',
    daysSinceContact: 2,
  },
  {
    id: 'D4',
    name: 'Acme Corp',
    stage: 'Closed Won',
    value: '$85,000',
    owner: 'Harry K.',
    status: 'WON',
    riskLevel: 'none',
    daysSinceContact: null,
  },
  {
    id: 'D5',
    name: 'Initech',
    stage: 'Discovery',
    value: '$34,000',
    owner: 'Laura P.',
    status: 'WARM',
    riskLevel: 'low',
    daysSinceContact: 1,
  },
  {
    id: 'D6',
    name: 'Umbrella Corp',
    stage: 'Discovery',
    value: '$29,000',
    owner: 'Rachel',
    status: 'COLD',
    riskLevel: 'high',
    daysSinceContact: 14,
  },
]

// ─── Contacts ─────────────────────────────────────────────────────────────────

// avatarSrc: stable randomuser.me portrait URLs (do not expire)
// Portrait numbers chosen to avoid collisions with testDb.js (44, 36, 65, 29, 52, 41, 77, 58, 23, 14, 17, 31, 72, 63, 88, 90, 82, 68, 91, 74)
// avatarBg: ring color — #5243fa = Substrata team, #ee72a3 = external/client
export const contacts = [
  {
    name: 'Harry K.',
    role: 'AE, Substrata',
    event: 'Closed Acme Corp. Replied positively. High performer this week.',
    avatarSrc: 'https://randomuser.me/api/portraits/men/32.jpg',
    avatarBg: '#5243fa',
  },
  {
    name: 'Laura P.',
    role: 'AE, Substrata',
    event: 'Got a warm reply from Initech after 5-day silence. Momentum rebuilding.',
    avatarSrc: 'https://randomuser.me/api/portraits/women/12.jpg',
    avatarBg: '#5243fa',
  },
  {
    name: 'Martin G.',
    role: 'AE, Substrata',
    event: 'Owns Spellar. Has not followed up for 9 days. Needs a nudge from Rachel.',
    avatarSrc: 'https://randomuser.me/api/portraits/men/50.jpg',
    avatarBg: '#5243fa',
  },
  {
    name: 'Monte',
    role: 'Decision Maker, Navi',
    event: 'Meeting today at 3PM. Has attended 2 calls. Opened every email within 2 hours.',
    avatarSrc: 'https://randomuser.me/api/portraits/men/85.jpg',
    avatarBg: '#ee72a3',
  },
]

// ─── Signals ──────────────────────────────────────────────────────────────────

export const signals = [
  { id: 'S1', signal: "Harry K.'s email to Acme Corp received a positive reply",          impact: 'Deal moved to Closed Won' },
  { id: 'S2', signal: "Laura P.'s outreach to Initech got a warm response",               impact: 'Sentiment improved, momentum restored' },
  { id: 'S3', signal: '3 new emails in the Globex thread — tone shifted to positive',      impact: 'Opportunity warming' },
  { id: 'S4', signal: "Spellar — no activity 9 days. Decision maker's LinkedIn title updated", impact: 'Risk escalating' },
  { id: 'S5', signal: 'Umbrella Corp — 14 days cold, no signal',                          impact: 'At risk of dying silently' },
]

// ─── Meetings ─────────────────────────────────────────────────────────────────

export const meetings = [
  { time: '09:00 AM', title: 'Pipeline Review — Sales Team',          platform: 'Google Meet', priority: 'regular' },
  { time: '11:35 AM', title: 'Martin G. and Substrata',               platform: 'Zoom',        priority: 'important' },
  { time: '11:35 AM', title: 'Substrata Product — Recurring Session', platform: 'Google Meet', priority: 'routine' },
  { time: '11:55 AM', title: 'Martin G. and Rachel',                  platform: 'Google Meet', priority: 'follow-up' },
  { time: '03:00 PM', title: 'Monte',                          platform: 'Google Meet', priority: 'high' },
]

// ─── Meeting Briefs ───────────────────────────────────────────────────────────

export const meetingBriefs = {
  D2: {
    dealId: 'D2',
    title: 'Monte',
    time: '3:00 PM',
    platform: 'Google Meet',
    context: 'Monte is the procurement lead at Navi. Two prior calls. Expressed interest in the reporting module. Mentioned "Q4 budget" in the last call.',
    talkingPoints: [
      'Lead with the new API connector — it was his main question last call and it\'s now live',
      'Address pricing — propose the mid-tier plan at $65,000/year',
      'Ask for a timeline commitment — anchor to his Q4 budget comment',
      'Do not bring up competitor Veriflow unless he does — last mentioned in call 1, hasn\'t come up since',
    ],
    toneSignal: 'Positive. Monte opens every email within 2 hours. High engagement score.',
    riskToWatch: 'Veriflow (competitor) was mentioned once. Worth having a counter-positioning ready.',
  },
}

// ─── Quick Action Chips ───────────────────────────────────────────────────────

export const quickActions = [
  { id: 'qa-1', label: 'What should I prioritize today?', userMessage: 'What should I prioritize today?' },
  { id: 'qa-2', label: 'Tell me more about Spellar',      userMessage: 'Tell me more about Spellar' },
]

// ─── Initial Messages (Turns 0–4) ────────────────────────────────────────────

export const initialMessages = [
  {
    id: 'turn-0',
    role: 'assistant',
    type: 'summary',
    timestamp: '9:01 AM',
    greeting: 'Good morning, Rachel. Here\'s your pipeline snapshot for this week:',
    stats: [
      { id: 'discovery',    label: 'Discovery',    count: 132, wow: '+22', trend: 'up'   },
      { id: 'negotiations', label: 'Negotiations', count: 51,  wow: '+8',  trend: 'up'   },
      { id: 'closed-won',   label: 'Closed Won',   count: 32,  wow: '+4',  trend: 'up'   },
      { id: 'closed-lost',  label: 'Closed Lost',  count: 4,   wow: '+1',  trend: 'down' },
    ],
    insights: [
      {
        id: 'i-1',
        text: 'Harry K. and Laura P. both got positive replies — 2 deals moving forward.',
      },
      {
        id: 'i-2',
        text: 'Spellar is at risk — Martin G. hasn\'t followed up in 9 days. A nudge from you today could change this.',
        card: {
          dealId: 'D1',
          name: 'Spellar',
          stage: 'Negotiations',
          value: '$48K',
          status: 'At Risk',
          riskLevel: 'high',
          lastContact: 'Sep 3',
          signal: '9 days no contact · LinkedIn title change detected',
        },
      },
      {
        id: 'i-3',
        text: '3 new signals detected — sentiment improved in the Globex thread.',
      },
      {
        id: 'i-4',
        text: 'Your 3:00 PM meeting with Monte is today — I\'ve pulled a brief for you.',
        card: {
          dealId: 'D2',
          name: 'Monte',
          stage: 'Discovery',
          value: '$65K',
          status: 'Opportunity',
          riskLevel: 'low',
          meetingTime: '3:00 PM',
          platform: 'Google Meet',
          signal: 'High engagement · Opens every email within 2 hours',
        },
      },
    ],
    closingLine: 'Your pipeline is trending +12% above last week\'s pace.',
  },

]

// ─── Response Map ─────────────────────────────────────────────────────────────
// Each entry: { keywords: string[], response: { id, role, type, ...fields } }
// The panel iterates entries and returns the first match.

export const responseMap = [
  {
    keywords: ['prioritize'],
    response: {
      id: null,
      role: 'assistant',
      type: 'action-list',
      header: 'Here\'s your priority list for today, ranked by urgency:',
      items: [
        {
          rank: 1,
          urgency: 'urgent',
          title: 'Follow up on Spellar',
          detail: 'Martin G. hasn\'t reached out in 9 days. The decision maker updated their LinkedIn title yesterday — possible role change. Send a re-engagement email today.',
        },
        {
          rank: 2,
          urgency: 'high',
          title: 'Prepare for the 3:00 PM call with Monte',
          detail: 'Lead with the new API connector — he asked about it last call and it\'s now live. Aim for a Q4 commitment.',
        },
        {
          rank: 3,
          urgency: 'medium',
          title: 'Send a check-in to Umbrella Corp',
          detail: '14 days of silence, no signal of interest. A short "still relevant?" note has a high open rate at this stage.',
        },
        {
          rank: 4,
          urgency: 'positive',
          title: 'Acknowledge Harry K.\'s Acme Corp win',
          detail: 'Use your next team sync to call it out — closed wins lift team momentum.',
        },
      ],
    },
  },
  {
    keywords: ['draft', 'email', 'write', 'yes'],
    response: {
      id: null, // generated at send time
      role: 'assistant',
      type: 'text',
      paragraphs: [
        'Here\'s a draft for Martin to send to Spellar\'s contact:',
        '---',
        'Subject: Checking in — and congratulations',
        '',
        'Hi [Name], I wanted to reach out — it\'s been a few weeks since we last spoke, and I saw your recent update on LinkedIn. Congratulations on the new title. I\'d love to catch up and make sure we\'re still aligned on the Spellar initiative. Would you have 20 minutes this week? Best, Martin',
      ],
    },
  },
  {
    keywords: ['globex'],
    response: {
      id: null,
      role: 'assistant',
      type: 'text',
      paragraphs: [
        'Globex Ltd. is one of your stronger active deals right now.',
        '$120,000 · Negotiations · Owned by you · Last contact: 2 days ago',
        'Three new emails in the thread — tone analysis shows the conversation shifted from neutral to positive. This is a good moment to push for a next step.',
      ],
    },
  },
  {
    keywords: ['umbrella'],
    response: {
      id: null,
      role: 'assistant',
      type: 'text',
      paragraphs: [
        'Umbrella Corp has been quiet for 14 days — no signals, no replies.',
        '$29,000 · Discovery · Owned by you · Last contact: 14 days ago',
        'At this stage, a short "still relevant?" check-in typically has a high open rate — it\'s low pressure and gives them a way back in. Want me to draft one?',
      ],
    },
  },
  {
    keywords: ['win rate', 'performance', 'win', 'rate'],
    response: {
      id: null,
      role: 'assistant',
      type: 'text',
      paragraphs: [
        'Here\'s your team\'s performance snapshot for the last 30 days:',
        'Win rate: 38.5% (+2.1 pp vs prior period)',
        'Average deal cycle: 34 days (down 3 days from last period — improving)',
        'Pipeline this week: $3.5M total, +12% above last week\'s pace.',
      ],
    },
  },
  {
    keywords: ['meeting', 'brief', 'monte'],
    response: {
      id: null,
      role: 'assistant',
      type: 'text',
      paragraphs: [
        'Here\'s the brief for your 3:00 PM call with Monte at Navi.',
        // Copy S2 — bold section labels using { label, body } structure
        { label: 'Context:', body: 'Monte is the procurement lead at Navi. Two prior calls. Expressed interest in the reporting module. Mentioned "Q4 budget" in the last call.' },
        { label: 'Lead with:', body: 'The new API connector is now live — he asked about it last call.' },
        { label: 'Pricing:', body: 'Propose the mid-tier plan at $65,000/year. Anchor to his Q4 budget comment.' },
        { label: 'Watch for:', body: 'Veriflow came up in call 1. If it comes up again, have a counter-position ready — but don\'t raise it first.' },
        { label: 'Tone signal:', body: 'High engagement. Monte opens every email within 2 hours.' },
      ],
    },
  },
  {
    keywords: ['harry', 'laura'],
    response: {
      id: null,
      role: 'assistant',
      type: 'text',
      paragraphs: [
        'Both Harry K. and Laura P. had strong signals in the last 24 hours.',
        'Harry closed Acme Corp ($85,000). His outreach email got a positive reply — the deal moved to Closed Won.',
        'Laura re-engaged Initech ($34,000) after 5 days of silence. Her outreach got a warm response — sentiment is rebuilding.',
        'These are both good moments to acknowledge in your next team sync.',
      ],
    },
  },
  {
    keywords: ['spellar'],
    response: {
      id: null,
      role: 'assistant',
      type: 'insight',
      dealName: 'Spellar',
      stageName: 'Negotiations',
      metadata: [
        { label: 'Stage',      value: 'Negotiations' },
        { label: 'Value',      value: '$48,000' },
        { label: 'Risk score', value: '82 / 100 — high', riskLevel: 'high' },
      ],
      sections: [
        {
          id: 'what-we-know',
          heading: 'What we know',
          bullets: [
            'Last outreach was Sep 3 — 9 days ago. No response on record.',
            'On Sep 11, the primary contact\'s LinkedIn title changed from "VP of Operations" to "Chief of Staff." This may indicate a role change or internal restructuring.',
            'The deal has been in Negotiations for 28 days — above the average for this stage (avg: 21 days).',
            'No meeting booked. Previous call on Aug 15 ended positively.',
          ],
        },
        {
          id: 'why-at-risk',
          heading: 'Why it\'s at risk',
          body: 'If the contact changed roles, they may no longer be the decision maker. The deal could be stalled or need re-qualification to the new stakeholder.',
        },
        {
          id: 'recommended-action',
          heading: 'Recommended action',
          body: 'Martin G. should send a short re-engagement email today — acknowledge the gap, reference the contact\'s new title if appropriate, and confirm whether Spellar is still the right person to talk to.',
        },
      ],
      cta: 'Want me to draft that email?',
    },
  },
  {
    // fallback — must be last
    keywords: [],
    response: {
      id: null,
      role: 'assistant',
      type: 'text',
      paragraphs: [
        'I don\'t have a specific answer for that yet — but here\'s where your pipeline stands right now:',
        '$3.5M total pipeline · 219 deals active · +12% above last week · 2 deals at risk',
        'You can ask me about specific deals, your team\'s activity, or today\'s meetings.',
      ],
    },
  },
]
