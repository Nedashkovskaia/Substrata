# Funnels Research

**File:** Funnels (lN70tswteRJRVTO6PQlRN3)

---

## Acquisition & Onboarding Funnel

The full user journey from first visit to active paying user:

```
Website → Sign In → *Example → Additional → Platform Wizard
→ Analysis Examples → Upgrade Promotion → Pricing Page
→ Payment Flow → Success
```

### Stage Breakdown

**Website**
Marketing site. Entry point for all users. Introduces the product
and drives to sign up.

**Sign In**
Authentication. Email/password or OAuth. First moment inside the product.

**\*Example** *(critical stage)*
Immediately after sign in, before any setup — users are shown an example
of what the product looks like with real data. This is the designed answer
to the "show me it works" objection. Planned but connection to the current
empty state is unclear — the empty state today does not reflect this stage.

**Additional**
Additional onboarding information collected. Likely role, company size,
use case, or tool connections (calendar, email).

**Platform Wizard**
Step-by-step guide to the platform. Currently the first screen users land
on after signup. Walks through core features and how to use them.

**Analysis Examples**
Shows users example analyses — what a meeting analysis looks like, what
email signals look like, what a relationship overview looks like — before
they have their own data.

**Upgrade Promotion**
The freemium → paid conversion moment. Shown after users have experienced
enough value to consider paying.

**Pricing Page**
Plan selection. Professional ($50/seat/month) or Edge (custom).

**Payment Flow**
Payment capture.

**Success**
Post-purchase confirmation and next steps.

---

## Product Tours

A separate in-product tour flow designed to teach the product after signup.
Organized in 4 parts:

| Part | Focus |
|---|---|
| Part 1 | Intro — what Substrata is and how it works |
| Part 2 | Thread Analysis — how to read email signals |
| Part 3 | Simulation & Feedback — how to use draft simulation |
| Part 4 | What's next — next steps and features to explore |

Also includes a **Tour Trigger — Start** section: the conditions and
screens that initiate the tour.

---

## Key Insight: The Example Gap

The funnel design includes an `*Example` stage specifically to show new
users a demo before they set anything up. This was the right call — it
directly addresses the primary user objection ("show me it works").

However, the current **My Relationships empty state** does not deliver
on this. Users who land on the relationships list see empty table headers
and two CTAs — no example, no demo, no preview.

The funnel thinking and the current implementation are misaligned. The
`*Example` stage in the funnel needs to be realized in the product UI.

---

## Research References (from Research page)

The file contains a large reference board of onboarding inspiration from
other products, including:
- Linear onboarding ("Welcome to Linear")
- Various SaaS signup and activation flows
- Competitor and best-practice onboarding screens

This indicates the team has actively researched onboarding patterns.
The research exists — the implementation gap is the opportunity.

---

*Source: Funnels Figma file — pages: Design, Flows, Product Tours, Research*
