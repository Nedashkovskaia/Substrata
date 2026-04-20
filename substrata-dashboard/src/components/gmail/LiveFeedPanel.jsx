// LiveFeedPanel — floating Live Feed popup panel
// Sticky header (title + filter chips), scrollable signal list with date groups
// States: populated, empty, loading (skeleton), error
// Figma: live feed panel spec

import { useEffect, useRef, useState } from 'react'
import { color, radius, space, elevation } from '../../tokens'
import SignalRow from './SignalRow'

// ─── Shimmer keyframe ─────────────────────────────────────────────────────────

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

// ─── Main panel ───────────────────────────────────────────────────────────────

export default function LiveFeedPanel({
  onClose,
  showTypeIcon = false,
  allRead = false,
  ignoreRef,
  signals = [],
  loading = false,
  error = false,
  onRetry = undefined,
}) {
  const panelRef = useRef(null)
  const [mounted, setMounted] = useState(false)
  const [closeHovered, setCloseHovered] = useState(false)
  const [closeFocused, setCloseFocused] = useState(false)

  // Entrance animation — respects prefers-reduced-motion
  // If reduced motion is preferred, mount immediately without animation
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      setMounted(true)
      panelRef.current?.focus()
    } else {
      const raf = requestAnimationFrame(() => {
        setMounted(true)
        panelRef.current?.focus()
      })
      return () => cancelAnimationFrame(raf)
    }
  }, [])

  // Close on outside click — ignore clicks on the fire button container
  // Also close on Escape key; Tab/Shift+Tab cycle focus within the panel (focus trap)
  useEffect(() => {
    function handleMouseDown(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        if (ignoreRef?.current && ignoreRef.current.contains(e.target)) return
        onClose()
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose()
        return
      }

      // Focus trap — cycle Tab / Shift+Tab between first and last focusable children
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll('button, [tabindex="0"]')
        ).filter(el => !el.hasAttribute('disabled') && el.offsetParent !== null)

        if (focusable.length === 0) return

        const first = focusable[0]
        const last  = focusable[focusable.length - 1]

        if (e.shiftKey) {
          // Shift+Tab: if focus is on first, wrap to last
          if (document.activeElement === first) {
            e.preventDefault()
            last.focus()
          }
        } else {
          // Tab: if focus is on last, wrap to first
          if (document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }
    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose, ignoreRef])

  // Group signals by dateGroup
  const groups = []
  const seen = new Set()
  for (const s of signals) {
    if (!seen.has(s.dateGroup)) {
      seen.add(s.dateGroup)
      groups.push(s.dateGroup)
    }
  }

  const isEmpty = !loading && !error && signals.length === 0

  // Entrance animation: skip scale/opacity if reduced motion, otherwise animate
  const prefersReducedMotion =
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false

  return (
    <>
      {/* Inject shimmer keyframe once */}
      <style>{SHIMMER_STYLE}</style>

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="live-feed-title"
        tabIndex={-1}
        style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0,
          width: 380,
          background: color.surface,
          border: `1px solid ${color.outline}`,
          borderRadius: radius.sm,      // 8px
          boxShadow: elevation[3],
          zIndex: 200,
          display: 'flex',
          flexDirection: 'column',
          maxHeight: 520,
          overflow: 'hidden',
          fontFamily: 'Poppins, sans-serif',
          // Entrance animation: scale 0.96→1, opacity 0→1, origin top-right
          // Skipped entirely when prefers-reduced-motion is set
          transformOrigin: 'top right',
          transform: prefersReducedMotion ? 'scale(1)' : (mounted ? 'scale(1)' : 'scale(0.96)'),
          opacity: prefersReducedMotion ? 1 : (mounted ? 1 : 0),
          transition: prefersReducedMotion
            ? 'none'
            : 'transform 200ms ease-out, opacity 200ms ease-out',
        }}
      >
        {/* ── Header ── */}
        <div
          style={{
            flexShrink: 0,
            padding: `${space[4]}px ${space[5]}px`,   // 12px 16px
            borderBottom: `1px solid ${color.outline}`,
            boxShadow: elevation[1],   // Elevation/1 — Raised: y:1 blur:2 10% + y:1 blur:3 16%
            display: 'flex',
            flexDirection: 'column',
            gap: space[3],   // 8px between title row and filter row
            background: color.surface,
          }}
        >
          {/* Title row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              id="live-feed-title"
              style={{
                fontFamily: 'Poppins, sans-serif',
                fontSize: 14,
                fontWeight: 600,          // Title Bold Small — SemiBold
                lineHeight: '24px',
                color: color.onSurface,
              }}
            >
              Live Feed
            </span>
            <button
              type="button"
              aria-label="Close Live Feed"
              onClick={onClose}
              onMouseEnter={() => setCloseHovered(true)}
              onMouseLeave={() => setCloseHovered(false)}
              onFocus={() => setCloseFocused(true)}
              onBlur={() => setCloseFocused(false)}
              style={{
                width: 28,
                height: 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                borderRadius: radius.xs,   // 4px
                color: closeHovered ? color.onSurface : color.onSurfaceVariant,
                fontSize: 16,
                lineHeight: '24px',
                padding: 0,
                transition: 'color 150ms ease-out, box-shadow 150ms ease-out',
                outline: closeFocused ? '2px solid ' + color.link : '2px solid transparent',
                boxShadow: closeFocused ? `0 0 0 2px ${color.link}` : 'none',
              }}
            >
              ×
            </button>
          </div>

          {/* Filter chip row */}
          <div style={{ display: 'flex', gap: space[3] }}>
            <FilterChip
              icon="/icons/library/calendar-state-outline.svg"
              label="Date"
            />
            <FilterChip
              icon="/icons/library/filter-default-state-outline.svg"
              label="Type"
            />
          </div>
        </div>

        {/* ── Scrollable region ── */}
        <div
          role="list"
          aria-label="Live Feed signals"
          tabIndex={0}
          style={{ flex: 1, overflowY: 'auto' }}
        >
          {loading && <LiveFeedSkeleton />}

          {error && !loading && <ErrorState onRetry={onRetry} />}

          {isEmpty && <EmptyState />}

          {!loading && !error && !isEmpty && groups.map((group, i) => (
            <div key={group}>
              {/* Date group header */}
              <h3
                style={{
                  margin: 0,
                  padding: `${space[4]}px ${space[5]}px`,   // 12px 16px
                  borderTop: i > 0 ? `1px solid ${color.outline}` : 'none',
                  marginTop: i > 0 ? space[4] : 0,   // 12px group separator
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: 12,
                  fontWeight: 500,         // Label Medium — Medium
                  lineHeight: '16px',
                  color: color.onSurfaceVariant,
                  fontStyle: 'normal',
                  letterSpacing: 'normal',
                }}
              >
                {group}
              </h3>

              {/* Signals in this group — isLast suppresses bottom border on final row in full list */}
              {signals
                .filter(s => s.dateGroup === group)
                .map((signal, rowIndex, groupSignals) => {
                  return (
                    <SignalRow
                      key={signal.id}
                      signal={signal}
                      allRead={allRead}
                    />
                  )
                })
              }
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// ─── FilterChip — visual-only, no interactive state ──────────────────────────

function FilterChip({ icon, label }) {
  // A11y fix: FilterChip is visual-only in this scope — not interactive.
  // role="button" with aria-disabled gives screen readers a false affordance with no feedback.
  // Replaced with aria-hidden="true" non-interactive div — excluded from the accessibility tree.
  return (
    <div
      aria-hidden="true"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: space[2],           // 4px
        paddingTop: space[2],    // 4px
        paddingBottom: space[2], // 4px
        paddingLeft: space[3],   // 8px
        paddingRight: space[3],  // 8px
        height: 24,              // 4px + 16px line-height + 4px = 24px
        border: `1px solid ${color.outline}`,
        borderRadius: radius.sm, // 8px
        background: color.surface,
        cursor: 'default',
        userSelect: 'none',
        fontFamily: 'Poppins, sans-serif',
        fontSize: 12,
        fontWeight: 500,         // Label Medium — Medium
        lineHeight: '16px',
        color: color.onSurface,
        flexShrink: 0,
      }}
    >
      <img src={icon} alt="" style={{ width: 16, height: 16, flexShrink: 0 }} />
      {label}
      {/* Chevron down — inline SVG matching Figma Design Library node 150:113 */}
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, opacity: 0.5 }}>
        <path d="M6 9L12 15L18 9" stroke="#070b12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  )
}

// ─── EmptyState ───────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${space[10]}px ${space[5]}px`,   // 48px 16px
        gap: space[3],           // 8px
        fontFamily: 'Poppins, sans-serif',
        textAlign: 'center',
      }}
    >
      <img
        src="/icons/library/fire-3-property-1-outline.svg"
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
        No signals yet
      </span>
      <span
        style={{
          fontSize: 10,
          fontWeight: 400,       // Label Small
          lineHeight: '16px',
          color: color.onSurfaceVariant,
          maxWidth: 280,
        }}
      >
        Signals appear here when contacts from your deals open emails, share documents, or change roles.
      </span>
    </div>
  )
}

// ─── ErrorState ───────────────────────────────────────────────────────────────

function ErrorState({ onRetry }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${space[10]}px ${space[5]}px`,   // 48px 16px
        gap: space[3],           // 8px
        fontFamily: 'Poppins, sans-serif',
        textAlign: 'center',
      }}
    >
      {/* Inline SVG warning icon — avoids semantic mismatch of signal-state-filled.svg */}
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
        Couldn't load signals
      </span>
      <span
        style={{
          fontSize: 10,
          fontWeight: 400,       // Label Small
          lineHeight: '16px',
          color: color.onSurfaceVariant,
        }}
      >
        Check your connection and try again.
      </span>
      {/* Retry affordance — render as <a> only when onRetry is defined, else <span> */}
      {onRetry ? (
        <a
          href="#"
          onClick={e => { e.preventDefault(); onRetry() }}
          style={{
            fontSize: 12,
            fontWeight: 500,       // Label Medium — Medium
            lineHeight: '16px',
            color: color.link,     // Link/LinkEnabled — #537bff (Blue-50, semantic token)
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

// ─── LiveFeedSkeleton — shimmer placeholder rows ──────────────────────────────

function SkeletonBlock({ width, height }) {
  return (
    <div
      className="substrata-shimmer-block"
      style={{
        width,
        height,
        borderRadius: radius.xs,  // 4px
        background: `linear-gradient(90deg, ${color.surfaceVariant} 25%, ${color.outline} 50%, ${color.surfaceVariant} 75%)`,
        backgroundSize: '300% 100%',
        flexShrink: 0,
      }}
    />
  )
}

function SkeletonRow() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: space[3],          // 8px
        padding: `${space[5]}px`,  // 16px
      }}
    >
      {/* Icon placeholder — 24×24px matches SignalRow left anchor icon cell */}
      <SkeletonBlock width={24} height={24} />

      {/* Content placeholders */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: space[3],   // 8px
        }}
      >
        {/* Line 1: company name + time placeholders */}
        <div style={{ display: 'flex', alignItems: 'center', gap: space[2] }}>
          <SkeletonBlock width={72} height={12} />
          <SkeletonBlock width={40} height={10} />
        </div>
        {/* Line 2: event sentence placeholder (2 lines) */}
        <SkeletonBlock width={220} height={10} />
        <SkeletonBlock width={160} height={10} />
        {/* Line 3: subtitle placeholder */}
        <SkeletonBlock width={180} height={10} />
      </div>
    </div>
  )
}

function SkeletonGroup({ label, count, isFirst }) {
  return (
    <div>
      {/* Date group header placeholder */}
      <div
        style={{
          padding: `${space[2]}px ${space[5]}px ${space[4]}px`,
          borderTop: !isFirst ? `1px solid ${color.outline}` : 'none',
          marginTop: !isFirst ? space[3] : 0,
        }}
      >
        <SkeletonBlock width={48} height={10} />
      </div>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  )
}

function LiveFeedSkeleton() {
  return (
    <>
      <SkeletonGroup count={3} isFirst={true} />
      <SkeletonGroup count={4} isFirst={false} />
    </>
  )
}
