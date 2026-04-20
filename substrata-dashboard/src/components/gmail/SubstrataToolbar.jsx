// SubstrataToolbar — Substrata extension toolbar injected above Gmail email list
import { useState, useRef, useEffect } from 'react'
import { color, radius, space } from '../../tokens'
import * as api from '../../api/client'
import LiveFeedPanel from './LiveFeedPanel'

const TOOLBAR_SHADOW = '0 0 4px rgba(149,161,182,0.3)'
const FIRE_SHADOW    = '0 0 8px rgba(149,161,182,0.6)'

// normaliseSignal — maps API snake_case fields to camelCase keys expected by SignalRow
// Keeps id, timestamp, and company_logo unchanged (already correct or unused)
function normaliseSignal(s) {
  return {
    id:           s.id,
    isUnread:     s.is_unread,
    companyName:  s.company_name,
    companyLogo:  s.company_logo,
    eventType:    s.event_type,
    iconKey:      s.icon_key,
    eventCount:   s.event_count,
    countVariant: s.count_variant,
    relatedTo:    s.related_to,
    dateGroup:    s.date_group,
    timestamp:    s.timestamp,
  }
}

export default function SubstrataToolbar({ onPanelOpenChange, showTypeIcon = false }) {
  const [panelOpen, setPanelOpen]   = useState(false)
  const [signals, setSignals]       = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(false)
  const [allRead, setAllRead]       = useState(false)
  const fireContainerRef            = useRef(null)

  function handleRetry() {
    setError(false)
    setLoading(true)
    api.getSignals()
      .then((data) => { setSignals(data.map(normaliseSignal)); setLoading(false) })
      .catch(() => { setError(true); setLoading(false) })
  }

  useEffect(() => {
    api.getSignals()
      .then((data) => { setSignals(data.map(normaliseSignal)); setLoading(false) })
      .catch(() => { setError(true); setLoading(false) })
  }, [])

  const unreadCount = allRead ? 0 : signals.filter(s => s.isUnread).length

  function openPanel() {
    setPanelOpen(true)
    setAllRead(true)
    api.markAllRead().catch(() => {})
    onPanelOpenChange?.(true)
  }

  function closePanel() {
    setPanelOpen(false)
    onPanelOpenChange?.(false)
    // Return focus to fire button trigger
    setTimeout(() => fireContainerRef.current?.querySelector('button')?.focus(), 0)
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: space[3],        // Spacing/3 — 8px (was 6, not on-scale)
      padding: `${space[2]}px 0`,  // Spacing/2 — 4px (was 6px, not on-scale)
    }}>
      {/* Substrata logo button */}
      <ToolbarButton shadow={TOOLBAR_SHADOW} aria-label="Substrata menu">
        <span style={{
          fontFamily: 'Poppins, sans-serif',
          fontWeight: 700,
          fontSize: 10,
          color: color.onSurface,
          letterSpacing: '-0.5px',
          userSelect: 'none',
        }}>
          //
        </span>
      </ToolbarButton>

      {/* My Relationships button */}
      <ToolbarButton shadow={TOOLBAR_SHADOW} aria-label="My Relationships" wide>
        <span style={{
          fontFamily: 'Poppins, sans-serif',
          fontSize: 12,
          fontWeight: 500,
          lineHeight: '16px',
          color: color.onSurface,
          whiteSpace: 'nowrap',
        }}>
          My Relationships
        </span>
      </ToolbarButton>

      {/* Fire (Live Feed) button — elevated shadow when active */}
      <div ref={fireContainerRef} style={{ position: 'relative' }}>
        <ToolbarButton
          shadow={panelOpen ? FIRE_SHADOW : TOOLBAR_SHADOW}
          aria-label={unreadCount > 0 ? `Live Feed, ${unreadCount} unread` : 'Live Feed'}
          onClick={panelOpen ? closePanel : openPanel}
          active={panelOpen}
        >
          <img
            src="/icons/library/fire-3-property-1-filled.svg"
            alt=""
            style={{ width: 18, height: 18 }}
          />
        </ToolbarButton>

        {/* Notification badge */}
        {unreadCount > 0 && (
          <div
            aria-hidden="true"
            style={{
            position: 'absolute',
            // Badge overlaps the top-right corner of the 28px visual content area.
            // Button is 44px (8px padding each side). Visual content right edge = 44 - 8 = 36px from left.
            // top/right are measured from the fireContainerRef div edges (= button size).
            // top: (44 - 28) / 2 - 4 = 4px from top gives ~badge on top edge of visual content
            // right: (44 - 28) / 2 - 4 = 4px from right edge puts badge over visual content corner
            top: 4,
            right: 4,
            minWidth: 12,
            height: 12,
            // No padding — badge is small enough that content fills it without padding
            borderRadius: radius.full,  // Corner radius/Round — pill (was 18, not a token value)
            background: color.attention,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}>
            <span style={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: 10,
              fontWeight: 700,
              lineHeight: '12px',
              color: '#ffffff',
            }}>
              {unreadCount}
            </span>
          </div>
        )}
      </div>

      {/* Live Feed panel — positioned relative to the toolbar wrapper */}
      {panelOpen && (
        <LiveFeedPanel
          onClose={closePanel}
          showTypeIcon={showTypeIcon}
          allRead={allRead}
          ignoreRef={fireContainerRef}
          signals={signals}
          loading={loading}
          error={error}
          onRetry={handleRetry}
        />
      )}

      {/* Discover icon button */}
      <ToolbarButton shadow={TOOLBAR_SHADOW} aria-label="Discover">
        <img src="/icons/nav-discover.svg" alt="" style={{ width: 16, height: 16 }} />
      </ToolbarButton>
    </div>
  )
}

// Shared toolbar button shell — 28px height
function ToolbarButton({ children, shadow, onClick, active, wide, ...rest }) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        // Touch target — 44×44px outer hit area (WCAG 2.5.5)
        // Visual content remains 28px; extra area is transparent padding
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 44,
        height: 44,
        padding: wide ? `${space[3]}px ${space[3]}px` : `${space[3]}px`,  // 8px uniform padding expands hit area
        borderRadius: wide ? radius.sm : radius.xs,  // wide: Corner radius/3 — 8px (was 6); narrow: Corner radius/2 — 4px
        border: `1px solid ${active ? color.outline : 'transparent'}`,
        background: hovered ? color.surfaceVariant : color.surface,
        boxShadow: shadow,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'background 120ms ease',
        // Inner visual content is 28px visually — padding creates the 44px target without changing look
      }}
      {...rest}
    >
      {/* Inner wrapper keeps the visual content at 28px */}
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        minWidth: wide ? 'auto' : 28,
        height: 28,
        padding: wide ? '0 0' : '0',
        pointerEvents: 'none',
      }}>
        {children}
      </span>
    </button>
  )
}
