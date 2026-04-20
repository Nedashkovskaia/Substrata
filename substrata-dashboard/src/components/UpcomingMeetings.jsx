import { useState, useEffect } from 'react'
import { color, elevation, radius, space } from '../tokens'
import * as api from '../api/client'
import Button from './ui/Button'
import Link from './ui/Link'

// ─── Shimmer keyframe ────────────────────────────────────────────────────────

const SHIMMER_STYLE = `
@keyframes substrata-shimmer {
  0%   { background-position: 200% center; }
  100% { background-position: -200% center; }
}
@media (prefers-reduced-motion: no-preference) {
  .substrata-shimmer-block {
    animation: substrata-shimmer 1.4s linear infinite;
  }
}
`

function useScrollShadow() {
  const [scrolled, setScrolled] = useState(false)
  const onScroll = (e) => setScrolled(e.currentTarget.scrollTop > 0)
  return { scrolled, onScroll }
}

// Toggle — semantic switch button, 36×20 pill, bg grey/green, 2px padding, 16px round thumb
// color.onSurfaceVariant used for off-track: ~5:1 contrast against white handle (passes WCAG 1.4.11)
// Note: this is a text/icon token used as a fill pending a dedicated color.neutralTrack token
function Toggle({ checked, onChange, meetingName }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`${checked ? 'Disable' : 'Enable'} AI coaching for ${meetingName || 'this meeting'}`}
      onClick={onChange}
      className="substrata-toggle"
      style={{
        width: 36,
        height: 20,
        padding: 2,
        borderRadius: radius.full,
        backgroundColor: checked ? color.success : color.onSurfaceVariant,
        display: 'flex',
        alignItems: 'center',
        justifyContent: checked ? 'flex-end' : 'flex-start',
        border: 'none',
        cursor: 'pointer',
        flexShrink: 0,
        transition: 'background-color 150ms ease',
      }}
    >
      <div style={{ width: 16, height: 16, borderRadius: radius.full, backgroundColor: color.surface, flexShrink: 0 }} />
    </button>
  )
}

function ZoomIcon() {
  return (
    <div className="overflow-clip relative shrink-0" style={{ width: 20, height: 20 }}>
      <div className="absolute" style={{ bottom: '25%', left: '8.33%', right: '8.33%', top: '25%' }}>
        <img alt="" className="absolute block w-full h-full" src="/icons/zoom-sm-a.svg" />
      </div>
      <div className="absolute" style={{ top: '4.17%', right: 0, bottom: '-4.17%', left: 0 }}>
        <img alt="" className="absolute block w-full h-full" src="/icons/zoom-sm-b.svg" />
      </div>
    </div>
  )
}

function GMeetIcon() {
  return (
    <div className="overflow-clip relative shrink-0" style={{ width: 20, height: 20 }}>
      <div className="absolute" style={{ top: '15.71%', right: '8.32%', bottom: '15.72%', left: '8.33%' }}>
        <img alt="" className="absolute block w-full h-full" src="/icons/google-meet.svg" />
      </div>
    </div>
  )
}

function groupByDate(events) {
  const groups = []
  const seen = new Map()
  for (const e of events) {
    if (!seen.has(e.event_date)) {
      const group = { label: e.event_date, meetings: [] }
      seen.set(e.event_date, group)
      groups.push(group)
    }
    const [timePart, period] = (e.event_time ?? '').split(' ')
    seen.get(e.event_date).meetings.push({
      id: e.id,
      icon: (e.platform ?? '').toLowerCase().includes('zoom') ? 'zoom' : 'gmeet',
      name: e.title,
      time: timePart ?? '',
      period: period ?? '',
      enabled: e.ai_coaching,
    })
  }
  return groups
}

// ─── Skeleton block — shimmer placeholder ────────────────────────────────────

function SkeletonBlock({ width, height, borderRadius }) {
  return (
    <div
      className="substrata-shimmer-block"
      style={{
        width,
        height,
        borderRadius: borderRadius ?? radius.xs,  // default Corner radius/2 = 4px
        background: `linear-gradient(90deg, ${color.surfaceVariant} 25%, ${color.outline} 50%, ${color.surfaceVariant} 75%)`,
        backgroundSize: '300% 100%',
        flexShrink: 0,
        boxShadow: 'none',  // Elevation/0 — Flat: no inherited shadow
      }}
    />
  )
}

// ─── MeetingsSkeleton — shimmer placeholder rows ──────────────────────────────

function MeetingsSkeleton() {
  return (
    <div aria-hidden="true" style={{ paddingTop: space[5], paddingBottom: space[5] }}>
      {/* Date group header placeholder */}
      <div style={{ paddingLeft: space[7], paddingRight: space[7], paddingTop: space[3], paddingBottom: space[3] }}>
        <SkeletonBlock width={48} height={10} />
      </div>

      {/* Three skeleton meeting rows */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            paddingLeft: space[7],
            paddingRight: space[7],
            paddingTop: space[2],
            paddingBottom: space[2],
            gap: space[3],
          }}
        >
          {/* Icon placeholder — 20×20 matches meeting icon cell */}
          <SkeletonBlock width={20} height={20} borderRadius={radius.sm} />

          {/* Text column */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: space[2] }}>
            {/* Meeting name line */}
            <SkeletonBlock width={140} height={12} />
            {/* Time line */}
            <SkeletonBlock width={60} height={10} />
          </div>

          {/* Toggle placeholder — pill shape */}
          <SkeletonBlock width={36} height={20} borderRadius={radius.full} />
        </div>
      ))}
    </div>
  )
}

// ─── MeetingsEmpty ────────────────────────────────────────────────────────────

function MeetingsEmpty() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${space[10]}px ${space[5]}px`,  // 48px 16px
        gap: space[3],   // 8px
        fontFamily: 'Poppins, sans-serif',
        textAlign: 'center',
      }}
    >
      <img
        src="/icons/library/calendar-state-outline.svg"
        alt=""
        style={{
          width: 32,
          height: 32,
          opacity: 0.4,
          filter: 'grayscale(1)',
        }}
      />
      <span
        style={{
          fontSize: 12,
          fontWeight: 400,       // Body Small
          lineHeight: '20px',
          color: color.onSurfaceVariant,
        }}
      >
        No upcoming meetings
      </span>
      <span
        style={{
          fontSize: 10,
          fontWeight: 400,       // Label Small
          lineHeight: '16px',
          color: color.onSurfaceVariant,
          maxWidth: 'calc(100% - 48px)',  /* panel horizontal padding (Spacing/7 × 2 = 48px) subtracted from full width */
        }}
      >
        Your scheduled meetings will appear here.
      </span>
    </div>
  )
}

// ─── MeetingsError ────────────────────────────────────────────────────────────

function MeetingsError({ onRetry }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${space[10]}px ${space[5]}px`,  // 48px 16px
        gap: space[3],   // 8px
        fontFamily: 'Poppins, sans-serif',
        textAlign: 'center',
      }}
    >
      {/* Inline SVG warning icon */}
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ opacity: 0.4 }}
      >
        <path
          d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"
          fill={color.onSurfaceVariant}
        />
      </svg>
      <span
        style={{
          fontSize: 12,
          fontWeight: 400,       // Body Small
          lineHeight: '20px',
          color: color.onSurfaceVariant,
        }}
      >
        Couldn't load meetings
      </span>
      <span
        style={{
          fontSize: 10,
          fontWeight: 400,       // Label Small
          lineHeight: '16px',
          color: color.onSurfaceVariant,
          maxWidth: 'calc(100% - 48px)',  /* panel horizontal padding (Spacing/7 × 2 = 48px) subtracted from full width */
        }}
      >
        Check your connection and try again.
      </span>
      {onRetry ? (
        <a
          href="#"
          onClick={e => { e.preventDefault(); onRetry() }}
          style={{
            fontSize: 12,
            fontWeight: 500,       // Label Medium — Medium
            lineHeight: '16px',
            color: color.link,     // Link/LinkEnabled — #537bff
            textDecoration: 'none',
            cursor: 'pointer',
          }}
          onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline' }}
          onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none' }}
        >
          Try again
        </a>
      ) : (
        <span
          style={{
            fontSize: 12,
            fontWeight: 500,
            lineHeight: '16px',
            color: color.onSurfaceDisabled,
          }}
        >
          Try again
        </span>
      )}
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function UpcomingMeetings() {
  const [groups, setGroups]       = useState([])
  const [enabled, setEnabled]     = useState({})
  const [loading, setLoading]     = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const { scrolled, onScroll }    = useScrollShadow()

  function fetchCalendar() {
    setLoading(true)
    setFetchError(false)
    api.getCalendar()
      .then((events) => {
        const g = groupByDate(events)
        setGroups(g)
        const init = Object.fromEntries(
          events.map(e => [e.id, e.ai_coaching])
        )
        setEnabled(init)
        setLoading(false)
      })
      .catch(() => {
        setFetchError(true)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchCalendar()
  }, [])

  const toggle = (id) => {
    setEnabled(p => ({ ...p, [id]: !p[id] }))
    api.toggleAiCoaching(id).catch(() => {
      // Revert on failure
      setEnabled(p => ({ ...p, [id]: !p[id] }))
    })
  }

  return (
    <>
    <style>{SHIMMER_STYLE}</style>
    <style>{`.substrata-toggle:focus-visible { outline: 2px solid ${color.link}; outline-offset: 2px; }`}</style>
    <div
      className="flex flex-col overflow-hidden"
      style={{
        background: color.surface,
        border: `1px solid ${color.outline}`,
        borderRadius: radius.sm,
        flex: 1,
        minHeight: 0,
      }}
    >
      {/* Header row */}
      <div
        className="flex items-center shrink-0 w-full"
        style={{
          paddingLeft: space[7],
          paddingRight: space[7],
          height: space[10],   // 48px — matches AssistantPanel header height
          borderBottom: `1px solid ${color.outline}`,
          boxShadow: scrolled ? elevation[1] : 'none',
          transition: 'box-shadow 0.2s ease',
          gap: space[3],
        }}
      >
        <p
          className="font-semibold whitespace-nowrap"
          style={{ fontSize: 14, lineHeight: '24px', fontFamily: 'Poppins, sans-serif', color: color.onBackgroundVariant, flex: 1 }}
        >
          Upcoming Meetings
        </p>
        <Link size="m">View All</Link>
      </div>

      {/* Meetings list — loading / error / empty / populated */}
      <div className="flex flex-col items-start overflow-y-auto flex-1 min-h-0 w-full" onScroll={onScroll}>

        {loading && <MeetingsSkeleton />}

        {fetchError && !loading && <MeetingsError onRetry={fetchCalendar} />}

        {!loading && !fetchError && groups.length === 0 && <MeetingsEmpty />}

        {!loading && !fetchError && groups.length > 0 && (
          <div className="flex flex-col items-start w-full" style={{ paddingTop: space[5], paddingBottom: space[5] }}>
            {groups.map((group) => (
              <div key={group.label} className="flex flex-col w-full" style={{ marginBottom: space[3] }}>

                {/* Day label */}
                <div className="flex items-center shrink-0 w-full" style={{ paddingLeft: space[7], paddingRight: space[7], paddingTop: space[3], paddingBottom: space[3] }}>
                  <p
                    className="font-medium whitespace-nowrap shrink-0"
                    style={{ fontSize: 12, lineHeight: '16px', fontFamily: 'Poppins, sans-serif', color: color.onSurfaceVariant }}
                  >
                    {group.label}
                  </p>
                </div>

                {group.meetings.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center w-full"
                    style={{ paddingLeft: space[7], paddingRight: space[7], paddingTop: space[2], paddingBottom: space[2], gap: space[3] }}
                  >
                    {/* Icon + text */}
                    <div className="flex items-start flex-1 min-w-0" style={{ gap: space[3] }}>
                      <div className="shrink-0 mt-[2px]">
                        {m.icon === 'zoom' ? <ZoomIcon /> : <GMeetIcon />}
                      </div>
                      <div
                        className="flex flex-col min-w-0"
                        style={{ gap: space[2], fontSize: 12, fontFamily: 'Poppins, sans-serif', fontWeight: 400 }}
                      >
                        <p className="overflow-hidden text-ellipsis whitespace-nowrap" style={{ lineHeight: '20px', color: color.onSurface }}>
                          {m.name}
                        </p>
                        <div className="flex items-center" style={{ gap: space[2], lineHeight: '16px', color: color.onSurfaceVariant }}>
                          <p>{m.time}</p>
                          <p>{m.period}</p>
                        </div>
                      </div>
                    </div>
                    {/* Toggle */}
                    <Toggle checked={enabled[m.id]} onChange={() => toggle(m.id)} meetingName={m.name} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div
        className="flex items-center w-full shrink-0"
        style={{
          borderTop: `1px solid ${color.outline}`,
        }}
      >
        <div className="flex flex-1 items-center min-w-px" style={{ paddingTop: space[5], paddingBottom: space[5], paddingLeft: space[7], paddingRight: space[7] }}>
          <Button
            variant="filled"
            size="s"
            style={{ flex: 1 }}
          >
            Add AI to a Meeting
          </Button>
        </div>
      </div>
    </div>
    </>
  )
}
