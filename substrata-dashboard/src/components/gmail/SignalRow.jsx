// SignalRow — single signal item in the Live Feed panel
// Figma: node 31661:215714
//
// Layout (left-to-right, top-to-bottom):
//   Left anchor: 24px event-type icon + 8px unread dot (top-right)
//   Right column:
//     Line 1: company name (12/500/onSurface) + count tag  +  time (10/400/onSurfaceVariant, right)
//     Line 2: subject preview  "Re: …"  (10/400/onSurfaceVariant, 1-line ellipsis) — hidden when null
//     Line 3: event description (12/500/onSurface, 2-line clamp at 16px = 32px height)

import { useState } from 'react'
import { color, space, radius } from '../../tokens'
import Tag from '../ui/Tag'
import { EVENT_ICON } from '../../data/liveFeedData'

// ─── Icon opacity ─────────────────────────────────────────────────────────────
// SVG fills are #070B12. opacity: 0.65 on white renders ≈ #64666B ≈ onSurfaceVariant.
// Consistent across read and unread — unread state is signalled by the green dot + warm bg.
const ICON_OPACITY = 0.65

// ─── Count tag aria-label unit map ───────────────────────────────────────────
const COUNT_UNIT = {
  email_opened:       'opens',
  link_shared:        'clicks',
  contact_added:      'additions',
  contact_removed:    'removals',
  contact_changed:    'changes',
  sentiment_positive: 'signals',
  sentiment_negative: 'signals',
}

export default function SignalRow({ signal, allRead = false }) {
  const [hovered, setHovered]   = useState(false)
  const [focused, setFocused]   = useState(false)

  const isUnread = signal.isUnread && !allRead
  const companyName = signal.companyName?.trim() || 'New contact'

  let rowBg = color.surface
  if (hovered)       rowBg = color.surfaceVariant
  else if (isUnread) rowBg = color.primaryContainer

  const unreadSuffix   = isUnread ? ', unread' : ''
  const ariaLabel      = `${companyName} — ${signal.eventType}, ${signal.timestamp}${unreadSuffix}`
  const countAriaLabel = signal.eventCount != null
    ? `${signal.eventCount} ${COUNT_UNIT[signal.iconKey] ?? 'events'}`
    : undefined

  return (
    <div
      role="listitem"
      aria-label={ariaLabel}
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: space[3],                  // 8px — icon ↔ content
        padding: space[5],              // 16px all sides
        background: rowBg,
        cursor: 'default',
        transition: `background ${hovered ? 150 : 300}ms ease-out`,
        fontFamily: 'Poppins, sans-serif',
        // focus ring — box-shadow for standard + outline for Windows High Contrast Mode
        outline: focused ? `2px solid ${color.link}` : '2px solid transparent',
        boxShadow: focused ? `0 0 0 2px ${color.link}` : 'none',
      }}
    >
      {/* ── Left anchor: 24px event-type icon ── */}
      <div style={{ position: 'relative', width: 24, height: 24, flexShrink: 0 }}>
        {EVENT_ICON[signal.iconKey] && (
          <img
            src={EVENT_ICON[signal.iconKey]}
            width={24}
            height={24}
            alt=""
            aria-hidden="true"
            style={{
              display: 'block',
              opacity: ICON_OPACITY,
            }}
          />
        )}

        {/* Unread dot — 8px circle, top-right of icon cell */}
        {isUnread && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: -2,
              right: -2,
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: color.success,
              border: `2px solid ${color.surface}`,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>

      {/* ── Right content cell ── */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: space[2],   // 4px between lines
        }}
      >
        {/* Line 1: company name + count tag + time */}
        <div style={{ display: 'flex', alignItems: 'center', gap: space[2] }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 500,            // Medium — "from" label, not a heading
              lineHeight: '16px',
              color: color.onSurface,
              flexShrink: 0,
              maxWidth: 140,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {companyName}
          </span>

          {/* Count tag — only when present */}
          {signal.eventCount != null && (
            <div
              role="img"
              aria-label={countAriaLabel}
              style={{ flexShrink: 0 }}
            >
              {signal.eventCount > 3 ? (
                <Tag size="xs" style="bright" state="success" leadingIcon={true} secondaryIcon={false}>
                  {signal.eventCount}
                </Tag>
              ) : (
                <Tag size="xs" style="light" state="default" leadingIcon={false} secondaryIcon={false}>
                  {signal.eventCount}
                </Tag>
              )}
            </div>
          )}

          {/* Time — right-aligned, onSurfaceVariant passes WCAG AA at 10px */}
          <span
            style={{
              fontSize: 10,
              fontWeight: 400,
              lineHeight: '16px',
              color: color.onSurfaceVariant,
              marginLeft: 'auto',
              flexShrink: 0,
              whiteSpace: 'nowrap',
            }}
          >
            {signal.timestamp}
          </span>
        </div>

        {/* Line 2: subject preview — hidden when null/empty */}
        {signal.relatedTo?.trim() && (
          <span
            style={{
              fontSize: 10,
              fontWeight: 400,
              lineHeight: '16px',
              color: color.onSurfaceVariant,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              display: 'block',
            }}
          >
            {signal.relatedTo}
          </span>
        )}

        {/* Line 3: event description — 2-line clamp (2 × 16px = 32px) */}
        <span
          style={{
            fontSize: 12,
            fontWeight: 500,            // Medium — primary payload text
            lineHeight: '16px',
            color: color.onSurface,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {signal.eventType}
        </span>
      </div>
    </div>
  )
}
