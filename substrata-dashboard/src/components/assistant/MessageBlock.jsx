// MessageBlock — renders one conversation turn based on msg.role + msg.type
// Design spec: Design Plan Cycle 2 (task002)
// All token values imported from tokens.js — no hardcoded hex values.

import { useState } from 'react'
import { color, elevation, radius, space } from '../../tokens'
import Tag from '../ui/Tag'
import Logo from '../ui/Logo'
import Button from '../ui/Button'
import Avatar from '../ui/Avatar'
import { contacts } from '../../data/scenario'

// ─── Shared typography helpers ────────────────────────────────────────────────

const font = (size, lineHeight, weight = 400) => ({
  fontFamily: 'Poppins, sans-serif',
  fontSize: size,
  lineHeight,
  fontWeight: weight,
})

const LABEL_SM  = font(10, '16px', 400)  // Label Small
const LABEL_MD  = font(12, '16px', 400)  // Label Medium
const BODY_MD   = font(14, '24px', 400)  // Body Medium
const TITLE_SM  = font(14, '24px', 600)  // Title Bold Small
const TITLE_MD  = font(16, '28px', 600)  // Title Bold Medium
const TITLE_LG  = font(24, '36px', 600)  // Title Bold Large

// ─── Timestamp ────────────────────────────────────────────────────────────────

function Timestamp({ time, align = 'left' }) {
  return (
    <p style={{
      ...LABEL_SM,
      color: color.onSurfaceVariant,
      marginTop: space[2], // 4px
      textAlign: align,
    }}>
      {time}
    </p>
  )
}

// ─── Inline deal card (compact variant for use inside messages) ───────────────
// Design spec: Section 6 — no elevation, left accent border, Label Medium throughout

const RISK_COLOR = {
  high:   color.attention,  // #f0384a
  medium: color.primary,    // #ffb200
  low:    color.success,    // #10b981
  none:   color.outline,    // #e3e7ed
}

// Logo src mapping for known companies — used as fallback if card.logo is not set
const DEAL_LOGO_SRC = {
  'Spellar':        '/icons/spellar-avatar-b.png',
  'Monte':          '/logos/monte-navi.svg',
  'Monte / Navi':   '/logos/monte-navi.svg',
  'Nexarion':       '/logos/nexarion.svg',
  'Vanta Labs':     '/logos/vanta-labs.svg',
  'Orion Systems':  '/logos/orion-systems.svg',
  'Driftline':      '/logos/driftline.svg',
  'Caspian Group':  '/logos/caspian-group.svg',
  'Meridian Shield':'/logos/meridian-shield.svg',
  'Tessera':         '/logos/tessera.svg',
}

// Status → Tag props mapping
const STATUS_TAG = {
  'At Risk':     { state: 'error',   leadingIcon: true  },
  'Opportunity': { state: 'success', leadingIcon: true  },
  'Closed Won':  { state: 'success', leadingIcon: false },
  'Closed Lost': { state: 'error',   leadingIcon: false },
}

function InlineDealCard({ card }) {
  // edge case: normalize riskLevel to lowercase for safe lookup
  const borderColor = RISK_COLOR[card.riskLevel?.toLowerCase()] ?? RISK_COLOR.none
  // Prefer logo sent directly from the API, fall back to local name mapping
  const logoSrc = card.logo || DEAL_LOGO_SRC[card.name]

  return (
    <div style={{
      background: color.surface,
      borderRadius: radius.sm,
      border: `1px solid ${color.outline}`,
      borderLeft: `3px solid ${borderColor}`,
      padding: space[4],
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'flex-start',
      gap: space[3],
      position: 'relative',
    }}>
      {/* Logo — lg (40px) */}
      <Logo src={logoSrc} variant="building" size="lg" />

      {/* All content to the right of logo */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: space[2] }}>

        {/* Row 1: name + stage tag + status tag */}
        <div style={{ display: 'flex', alignItems: 'center', gap: space[2], flexWrap: 'wrap' }}>
          <p style={{ ...TITLE_SM, color: color.onSurface, flexShrink: 0 }}>
            {card.name}
          </p>
          <Tag size="s" style="light" state="neutral" leadingIcon={false} secondaryIcon={false}>
            {card.stage}
          </Tag>
          {card.status && STATUS_TAG[card.status] && (
            <Tag size="s" style="light" state={STATUS_TAG[card.status].state} leadingIcon={STATUS_TAG[card.status].leadingIcon} secondaryIcon={false}>
              {card.status}
            </Tag>
          )}
        </div>

        {/* Row 2: one detail line — meeting time/platform if available, else signal */}
        {(card.meetingTime || card.platform || card.lastContact || card.signal) && (
          <p style={{ ...LABEL_MD, color: color.onBackgroundVariant, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {card.meetingTime || card.platform
              ? [card.meetingTime, card.platform].filter(Boolean).join(' · ')
              : card.lastContact
              ? `Last contact: ${card.lastContact}`
              : card.signal}
          </p>
        )}
      </div>

      {/* Screen reader: risk level */}
      {card.riskLevel && (
        <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap' }}>
          Risk: {card.riskLevel}
        </span>
      )}
    </div>
  )
}

// ─── Stats tile ───────────────────────────────────────────────────────────────

function StatTile({ label, count, wow, trend }) {
  return (
    <div style={{
      flex: 1,
      minWidth: 60,
      background: color.surface,
      border: `1px solid ${color.outline}`,
      borderRadius: radius.sm,            // Corner radius/3 → 8px
      padding: space[4],                  // 12px
      boxShadow: elevation[1],
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: space[2],                      // 4px
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: space[3] }}>
        <p style={{ ...TITLE_LG, color: color.onBackground }}>
          {count}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: space[2] }}>
          <Tag
            size="xs"
            style="light"
            state={trend === 'up' ? 'success' : 'error'}
            leadingIcon={false}
            secondaryIcon={true}
          >
            {wow}
          </Tag>
        </div>
      </div>
      <p style={{ ...LABEL_MD, color: color.onBackgroundVariant, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </p>
    </div>
  )
}

// ─── CTA action buttons ────────────────────────────────────────────────────────
// Pill buttons rendered below assistant messages, disappear after one is clicked

function CtaButton({ label, onClick }) {
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setPressed(false) }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      style={{
        height: 32,
        padding: `0 ${space[4]}px`,
        borderRadius: radius.full,
        border: `1px solid ${hovered || pressed ? color.outlineActive : color.outline}`,
        background: hovered || pressed ? color.overlayYellow : color.surfaceVariant,
        color: hovered || pressed ? color.onPrimaryContainer : color.onBackgroundVariant,
        fontFamily: 'Poppins, sans-serif',
        fontSize: 12,
        fontWeight: 400,
        lineHeight: '16px',
        cursor: 'pointer',
        flexShrink: 0,
        whiteSpace: 'nowrap',
        transform: pressed ? 'scale(0.97)' : 'scale(1)',
        transition: 'background 120ms ease-out, border-color 120ms ease-out, color 120ms ease-out, transform 80ms ease-in',
      }}
    >
      {label}
    </button>
  )
}

function CtaActions({ actions, onAction }) {
  const [used, setUsed] = useState(false)
  if (used || !actions?.length) return null
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: space[2], marginTop: space[4] }}>
      {actions.map((action, i) => (
        <CtaButton
          key={i}
          label={action.label}
          onClick={() => { setUsed(true); onAction?.(action.value) }}
        />
      ))}
    </div>
  )
}

// ─── Feedback row (thumbs up/down) ────────────────────────────────────────────

function FeedbackRow({ feedbackState, onFeedback }) {
  const selected = feedbackState  // null | 'up' | 'down'

  const upSelected   = selected === 'up'
  const downSelected = selected === 'down'
  const upDisabled   = selected !== null && !upSelected
  const downDisabled = selected !== null && !downSelected

  const iconColor = (isSelected, isDisabled, activeColor) => {
    if (isDisabled) return color.onSurfaceDisabled
    if (isSelected) return activeColor
    return color.onSurfaceVariant
  }

  // Square icon-only override — removes horizontal padding, keeps 32px box
  const squareStyle = (isSelected, selectedBg, selectedBorder) => ({
    width: 32,
    padding: 0,
    ...(isSelected ? { backgroundColor: selectedBg, borderColor: selectedBorder } : {}),
  })

  return (
    <div style={{ marginTop: space[5], display: 'flex', alignItems: 'center', gap: space[3] }}>
      {/* "Was this helpful?" label fades out after selection */}
      <p style={{
        ...LABEL_MD,
        color: color.onBackgroundVariant,
        transition: 'opacity 150ms ease-out',
        opacity: selected !== null ? 0 : 1,
        pointerEvents: 'none',
        flexShrink: 0,
      }}>
        Was this helpful?
      </p>

      {/* Thumbs up */}
      <Button
        variant="outlined"
        size="xs"
        onClick={upDisabled ? undefined : () => onFeedback('up')}
        disabled={upDisabled}
        aria-label="This was helpful"
        aria-pressed={upSelected}
        style={squareStyle(upSelected, color.successContainer, color.success)}
      >
        <ThumbUpIcon fillColor={iconColor(upSelected, upDisabled, color.onSuccessContainer)} />
      </Button>

      {/* Thumbs down */}
      <Button
        variant="outlined"
        size="xs"
        onClick={downDisabled ? undefined : () => onFeedback('down')}
        disabled={downDisabled}
        aria-label="This wasn't helpful"
        aria-pressed={downSelected}
        style={squareStyle(downSelected, color.attentionContainer, color.attention)}
      >
        <ThumbDownIcon fillColor={iconColor(downSelected, downDisabled, color.onAttentionContainer)} />
      </Button>
    </div>
  )
}

// Thumb icons inlined from /icons/thumb-up.svg and /icons/thumb-down.svg
// Using fill prop for dynamic color (library icons use fill, not stroke)
function ThumbUpIcon({ fillColor }) {
  return (
    <svg width="14" height="14" viewBox="0 0 13.4924 13.3334" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
      <path fillRule="evenodd" clipRule="evenodd" d="M9.7891 2.32278C9.98597 1.37689 9.37591 0.40836 8.48902 0.10614C8.05076 -0.0545268 7.59269 -0.0167053 7.2166 0.112577C6.84208 0.241318 6.47646 0.485511 6.24609 0.830359L6.24528 0.831568L4.43796 3.5205C4.3618 3.37796 4.26278 3.24564 4.13552 3.12816C3.73081 2.75459 3.18443 2.66803 2.66667 2.66803H2C1.48224 2.66803 0.935854 2.75459 0.531147 3.12816C0.113338 3.51383 0 4.05958 0 4.60136V11.1347C0 11.6765 0.113338 12.2222 0.531147 12.6079C0.935854 12.9815 1.48224 13.068 2 13.068H2.66667C3.18443 13.068 3.73081 12.9815 4.13552 12.6079C4.28439 12.4705 4.3946 12.3128 4.4748 12.1421L5.78977 12.9048C6.10908 13.1031 6.39564 13.2183 6.68068 13.2777C6.94868 13.3335 7.19124 13.3334 7.38084 13.3334L9.26665 13.3334C9.68656 13.3334 10.2056 13.3015 10.6668 13.122C11.1536 12.9325 11.6038 12.5631 11.7734 11.9223L13.3642 7.08363C13.5929 6.43545 13.5147 5.76892 13.1367 5.2559C12.7601 4.74487 12.147 4.46803 11.4666 4.46803H9.46665C9.46343 4.46803 9.46101 4.46777 9.45926 4.46744C9.4583 4.46221 9.45711 4.45083 9.45956 4.43184L9.7891 2.32278ZM4.66667 10.712L6.47732 11.7622L6.48665 11.768C6.69673 11.8993 6.84056 11.949 6.95262 11.9724C7.07551 11.998 7.19228 12 7.39998 12H9.26665C9.64674 12 9.961 11.9659 10.1832 11.8794C10.3731 11.8055 10.4508 11.7162 10.4866 11.573L10.4924 11.5495L12.1026 6.65178L12.1055 6.64381C12.2064 6.36137 12.1503 6.16487 12.0633 6.04683C11.9732 5.92454 11.7863 5.80137 11.4666 5.80137H9.46665C8.67256 5.80137 8.01435 5.12012 8.14002 4.24042L8.14125 4.23177L8.47792 2.07747L8.48253 2.05675C8.53646 1.81406 8.35542 1.46702 8.05583 1.36716L8.04412 1.36325L8.03257 1.35892C7.94103 1.3246 7.80393 1.32059 7.65004 1.37349C7.49166 1.42793 7.39103 1.51665 7.35468 1.57117L7.35329 1.57326L4.66667 5.57042V10.712ZM1.33333 4.60136C1.33333 4.20982 1.42 4.12223 1.43552 4.1079C1.46415 4.08148 1.58443 4.00136 2 4.00136H2.66667C3.08224 4.00136 3.20252 4.08148 3.23115 4.1079C3.24667 4.12223 3.33333 4.20982 3.33333 4.60136V11.1347C3.33333 11.5262 3.24667 11.6138 3.23115 11.6282C3.20252 11.6546 3.08224 11.7347 2.66667 11.7347H2C1.58443 11.7347 1.46415 11.6546 1.43552 11.6282C1.42 11.6138 1.33333 11.5262 1.33333 11.1347V4.60136Z" fill={fillColor} />
    </svg>
  )
}

function ThumbDownIcon({ fillColor }) {
  return (
    <svg width="14" height="14" viewBox="0 0 13.4924 13.3334" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
      <path fillRule="evenodd" clipRule="evenodd" d="M3.7033 11.0106C3.50642 11.9565 4.11648 12.925 5.00338 13.2272C5.44164 13.3879 5.89971 13.3501 6.2758 13.2208C6.65032 13.092 7.01594 12.8479 7.24631 12.503L7.24712 12.5018L9.05446 9.81283C9.13063 9.95538 9.22965 10.0877 9.35692 10.2052C9.76163 10.5788 10.308 10.6653 10.8258 10.6653H11.4924C12.0102 10.6653 12.5566 10.5788 12.9613 10.2052C13.3791 9.81953 13.4924 9.27379 13.4924 8.732V2.19867C13.4924 1.65688 13.3791 1.11113 12.9613 0.725463C12.5566 0.351887 12.0102 0.265333 11.4924 0.265333H10.8258C10.308 0.265333 9.76163 0.351887 9.35692 0.725463C9.20805 0.862883 9.09783 1.02063 9.01763 1.19127L7.70263 0.428581C7.38331 0.230288 7.09675 0.115071 6.81172 0.0556889C6.54372 -0.000143329 6.30117 -6.03695e-05 6.11156 4.47984e-06L4.22575 9.56945e-06C3.80583 9.56945e-06 3.28677 0.0318915 2.82558 0.211411C2.33876 0.400911 1.88858 0.770226 1.71898 1.41107L0.12819 6.24974C-0.10052 6.89792 -0.022301 7.56445 0.355711 8.07746C0.732262 8.5885 1.34538 8.86533 2.02575 8.86533H4.02575C4.02897 8.86533 4.03139 8.8656 4.03314 8.86593C4.0341 8.87115 4.03529 8.88253 4.03284 8.90153L3.7033 11.0106ZM8.82577 2.62136L7.01508 1.57118L7.00575 1.56534C6.79567 1.43404 6.65184 1.38434 6.53978 1.361C6.41689 1.33539 6.30012 1.33334 6.09242 1.33334H4.22575C3.84566 1.33334 3.5314 1.36745 3.30925 1.45393C3.11926 1.52788 3.04164 1.61717 3.00584 1.76036L2.99997 1.78386L1.38976 6.68158L1.38691 6.68955C1.28604 6.972 1.34214 7.16849 1.42912 7.28653C1.51923 7.40883 1.70612 7.532 2.02575 7.532H4.02575C4.81983 7.532 5.47805 8.21324 5.35238 9.09294L5.35115 9.10159L5.01448 11.2559L5.00987 11.2766C4.95594 11.5193 5.13698 11.8663 5.43657 11.9662L5.44828 11.9701L5.45983 11.9744C5.55136 12.0088 5.68847 12.0128 5.84236 11.9599C6.00074 11.9054 6.10137 11.8167 6.13771 11.7622L6.13911 11.7601L8.82577 7.76288V2.62136ZM12.1591 8.732C12.1591 9.12354 12.0724 9.21113 12.0569 9.22546C12.0283 9.25189 11.908 9.332 11.4924 9.332H10.8258C10.4102 9.332 10.2899 9.25189 10.2613 9.22546C10.2458 9.21113 10.1591 9.12354 10.1591 8.732V2.19867C10.1591 1.80712 10.2458 1.71953 10.2613 1.7052C10.2899 1.67878 10.4102 1.59867 10.8258 1.59867H11.4924C11.908 1.59867 12.0283 1.67878 12.0569 1.7052C12.0724 1.71953 12.1591 1.80712 12.1591 2.19867V8.732Z" fill={fillColor} />
    </svg>
  )
}

// ─── Prospect link with hover card ───────────────────────────────────────────

const KNOWN_PROSPECT_NAMES = contacts.map(c => c.name)

// Parses a string and wraps known prospect names in <ProspectLink>
export function renderWithProspects(text) {
  if (!text || typeof text !== 'string') return text
  const pattern = new RegExp(
    `(${KNOWN_PROSPECT_NAMES.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`
  )
  const parts = text.split(pattern)
  if (parts.length === 1) return text
  return parts.map((part, i) => {
    const contact = contacts.find(c => c.name === part)
    if (contact) return <ProspectLink key={i} contact={contact} />
    return part
  })
}

function ProspectLink({ contact }) {
  const [hovered, setHovered] = useState(false)

  return (
    <span style={{ position: 'relative', display: 'inline' }}>
      <span
        style={{ color: color.link, cursor: 'pointer' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {contact.name}
      </span>
      {hovered && (
        <div style={{
          position: 'absolute',
          bottom: 'calc(100% + 6px)',
          left: 0,
          zIndex: 100,
          background: color.surface,
          border: `1px solid ${color.outline}`,
          borderRadius: radius.sm,
          padding: space[4],
          boxShadow: '0 2px 6px rgba(100,111,135,0.10), 0 4px 12px rgba(100,111,135,0.16)',
          minWidth: 220,
          maxWidth: 280,
          pointerEvents: 'none',
          whiteSpace: 'normal',
        }}>
          {/* Avatar row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: space[3], marginBottom: space[3] }}>
            <Avatar name={contact.name} size="40px" type="Image with Border" src={contact.avatarSrc} bgColor={contact.avatarBg} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ ...TITLE_SM, color: color.onSurface, margin: 0 }}>{contact.name}</p>
              <p style={{ ...LABEL_MD, color: color.onSurfaceVariant, margin: 0 }}>{contact.role}</p>
            </div>
          </div>
          <p style={{ ...LABEL_MD, color: color.onBackgroundVariant, margin: 0 }}>{contact.event}</p>
        </div>
      )}
    </span>
  )
}

// ─── Message type renderers ───────────────────────────────────────────────────

// User bubble — right-aligned dark bubble
function UserMessage({ msg }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      <div style={{
        maxWidth: '75%',
        background: color.inverseSurface,
        color: color.onInverseSurface,
        borderRadius: `${radius.md}px ${radius.md}px ${radius.xs}px ${radius.md}px`, // 12 12 4 12
        padding: `${space[3]}px ${space[5]}px`,  // 8px vertical / 16px horizontal
        wordBreak: 'break-word',                  // edge case: prevent overflow on long unbroken text
        ...BODY_MD,
      }}>
        {msg.text}
      </div>
      <Timestamp time={msg.timestamp} align="right" />
    </div>
  )
}

// Summary message — Turn 0 complex block
function SummaryMessage({ msg, feedbackState, onFeedback }) {
  return (
    <div>
      {/* Moderate 10 — h3 for greeting; visual style unchanged */}
      <h3 style={{ ...TITLE_MD, color: color.onBackground, marginBottom: space[5], margin: `0 0 ${space[5]}px` }}>
        {msg.greeting}
      </h3>

      {/* Stats row */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: space[3],  // 8px
        marginBottom: space[5],
      }}>
        {(msg.stats ?? []).map((s) => (  /* edge case: null guard */
          <StatTile
            key={s.id}
            label={s.label}
            count={s.count}
            wow={s.wow}
            trend={s.trend}
          />
        ))}
      </div>

      {/* Insights header */}
      <p style={{ ...BODY_MD, color: color.onBackground, marginBottom: space[3] }}>
        Here's what happened in the last 24 hours:
      </p>

      {/* Insight bullets */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: space[3] }}>
        {(msg.insights ?? []).map((insight) => (  /* edge case: null guard */
          <div key={insight.id}>
            <p style={{ ...BODY_MD, color: color.onBackground }}>
              {renderWithProspects(insight.text)}
            </p>
            {insight.card && (
              <div style={{ marginTop: space[3] }}>
                <InlineDealCard card={insight.card} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Closing line */}
      <p style={{ ...BODY_MD, color: color.onBackground, marginTop: space[5] }}>
        {msg.closingLine}
      </p>

      {/* Feedback row */}
      <FeedbackRow feedbackState={feedbackState} onFeedback={onFeedback} />

      <Timestamp time={msg.timestamp} align="left" />
    </div>
  )
}

// Action-list message — Turn 2 ranked priorities
// S4: state values — error=red/attention(rank1), warning=yellow/primary-adj(rank2), neutral=blue/info(rank3), success=green(rank4)
// Copy ❌: plain number labels — visual urgency conveyed by Tag color state, not emoji
const URGENCY_TAG = {
  urgent:   { state: 'error',   label: '1' },   // S4 — red/attention for highest urgency
  high:     { state: 'warning', label: '2' },   // S4 — yellow/primary-adjacent
  medium:   { state: 'neutral', label: '3' },   // S4 — blue/information
  positive: { state: 'success', label: '4' },   // S4 — green/success
}

function ActionListMessage({ msg, onAction }) {
  return (
    <div>
      <p style={{ ...TITLE_SM, color: color.onBackground, marginBottom: space[3] }}>
        {msg.header}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space[3] }}>
        {(msg.items ?? []).map((item) => {  /* edge case: null guard */
          const tag = URGENCY_TAG[item.urgency] ?? URGENCY_TAG.medium
          return (
            <div key={item.rank}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: space[3] }}>
                {/* Rank number */}
                <span style={{ ...TITLE_SM, color: color.link, flexShrink: 0, minWidth: 16 }}>
                  {item.rank}.
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  {/* Title + urgency tag */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: space[2], flexWrap: 'wrap' }}>
                    <p style={{ ...TITLE_SM, color: color.onBackground }}>
                      {item.title}
                    </p>
                    <Tag size="xs" style="bright" state={tag.state} leadingIcon={false} secondaryIcon={false}>
                      {/* S2 — style="bright" for higher visual contrast on urgency tags */}
                      {tag.label}
                    </Tag>
                  </div>
                  {/* Detail text */}
                  <p style={{ ...BODY_MD, color: color.onBackgroundVariant, marginTop: space[2] }}>
                    {renderWithProspects(item.detail)}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {msg.ctaActions && <CtaActions actions={msg.ctaActions} onAction={onAction} />}
      <Timestamp time={msg.timestamp} align="left" />
    </div>
  )
}

// Insight message — Turn 4 deal deep-dive
// edge case: keys lowercase to match normalized riskLevel lookup
const RISK_VALUE_COLOR = {
  high:   color.attention,
  medium: color.primary,
  low:    color.success,
}

function InsightMessage({ msg, onAction }) {
  return (
    <div style={{
      background: color.surfaceVariant,
      borderRadius: radius.md,   // Corner radius/4 → 12px
      padding: space[5],         // 16px
    }}>
      {/* Block header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: space[3], marginBottom: space[4] }}>
        <p style={{ ...TITLE_MD, color: color.onBackground }}>
          {msg.dealName}
        </p>
        <Tag size="s" style="bright" state="neutral" leadingIcon={false} secondaryIcon={false}>
          {msg.stageName}
        </Tag>
      </div>

      {/* Metadata row */}
      <div style={{ display: 'flex', gap: space[5], flexWrap: 'wrap', marginBottom: 0 }}>
        {msg.metadata.map((m, i) => (
          <div key={i}>
            <p style={{ ...LABEL_MD, color: color.onBackgroundVariant }}>
              {m.label}
            </p>
            <p style={{
              ...TITLE_SM,
              // edge case: normalize riskLevel to lowercase for safe color lookup
              color: m.riskLevel ? (RISK_VALUE_COLOR[m.riskLevel?.toLowerCase()] ?? color.onBackground) : color.onBackground,
            }}>
              {m.value}
            </p>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div style={{
        height: 1,
        background: color.outline,
        margin: `${space[4]}px 0`,  // 12px top and bottom
      }} />

      {/* Sections */}
      {(msg.sections ?? []).map((section) => (  /* edge case: null guard */
        <div key={section.id} style={{ marginBottom: space[4] }}>
          {/* Moderate 10 — h3 for section headings; visual style unchanged */}
          <h3 style={{ ...TITLE_SM, color: color.onBackground, marginBottom: space[3], margin: `0 0 ${space[3]}px` }}>
            {section.heading}
          </h3>
          {section.bullets && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: space[3] }}>
              {section.bullets.map((bullet, i) => (
                <p key={i} style={{ ...BODY_MD, color: color.onBackground }}>
                  • {renderWithProspects(bullet)}
                </p>
              ))}
            </div>
          )}
          {section.body && (
            <p style={{ ...BODY_MD, color: color.onBackground }}>
              {renderWithProspects(section.body)}
            </p>
          )}
        </div>
      ))}

      {/* CTA — italic prompt text */}
      {msg.cta && !msg.ctaActions?.length && (
        <p style={{
          ...BODY_MD,
          fontStyle: 'italic',
          color: color.onBackgroundVariant,
          marginTop: space[4],  // 12px
        }}>
          {msg.cta}
        </p>
      )}

      {/* CTA action buttons — replace italic text when ctaActions are present */}
      {msg.ctaActions && <CtaActions actions={msg.ctaActions} onAction={onAction} />}

      <Timestamp time={msg.timestamp} align="left" />
    </div>
  )
}

// Plain text assistant message — for response map results
// Paragraphs can be strings or { label, body } objects (Copy S2 — bold section labels)
function AssistantTextMessage({ msg, onAction }) {
  const paragraphs = msg.paragraphs ?? (msg.text ? [msg.text] : [])
  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space[4] }}>
        {paragraphs.map((p, i) => {
          if (p === '---') {
            return <hr key={i} style={{ border: 'none', borderTop: `1px solid ${color.outline}`, margin: 0 }} />
          }
          if (p === '') {
            return <div key={i} style={{ height: space[3] }} />
          }
          // Copy S2 — structured paragraph with bold label + body text
          if (typeof p === 'object' && p !== null && p.label) {
            return (
              <p key={i} style={{ ...BODY_MD, color: color.onBackground }}>
                <strong>{p.label}</strong>{p.body ? ` ${p.body}` : ''}
              </p>
            )
          }
          return (
            <p key={i} style={{ ...BODY_MD, color: color.onBackground }}>
              {p}
            </p>
          )
        })}
      </div>
      {msg.ctaActions && <CtaActions actions={msg.ctaActions} onAction={onAction} />}
      <Timestamp time={msg.timestamp} align="left" />
    </div>
  )
}

// ─── Main MessageBlock component ──────────────────────────────────────────────

export default function MessageBlock({ msg, onFeedback, feedbackState, onAction }) {
  if (msg.role === 'user') {
    return <UserMessage msg={msg} />
  }

  // Assistant messages
  switch (msg.type) {
    case 'summary':
      return (
        <SummaryMessage
          msg={msg}
          feedbackState={feedbackState}
          onFeedback={onFeedback}
        />
      )
    case 'action-list':
      return <ActionListMessage msg={msg} onAction={onAction} />
    case 'insight':
      return <InsightMessage msg={msg} onAction={onAction} />
    case 'text':
    default:
      return <AssistantTextMessage msg={msg} onAction={onAction} />
  }
}
