// GmailChrome — Static Gmail inbox chrome simulation
// Renders the sidebar, search bar, and email list. The toolbar + panel are injected as children.
import { color } from '../../tokens'
import { gmailRows } from '../../data/liveFeedData'

const GMAIL_FONT = "'Google Sans', Roboto, Arial, sans-serif"

// Gmail-accurate brand colors (these are Gmail's own colors, not Substrata tokens)
const G_SURFACE      = '#f6f8fc'
const G_SIDEBAR_W    = 256
const G_COMPOSE_RED  = '#c5221f'
const G_ICON         = '#444746'
const G_TEXT_MAIN    = '#202124'
const G_TEXT_META    = '#5f6368'
const G_TEXT_UNREAD  = '#202124'
const G_UNREAD_BG    = '#ffffff'
const G_READ_BG      = '#f2f6fc'
const G_HOVER_BG     = '#e8eaf6'
const G_HIGHLIGHT_BG = '#f2f5fc'   // companies with active signals
const G_DIVIDER      = '#e0e0e0'

// Gmail nav items
const NAV_ITEMS = [
  { icon: '📥', label: 'Inbox',   count: 4,    active: true  },
  { icon: '⭐', label: 'Starred', count: null, active: false },
  { icon: '🕐', label: 'Snoozed', count: null, active: false },
  { icon: '📤', label: 'Sent',    count: null, active: false },
  { icon: '📁', label: 'Drafts',  count: 3,    active: false },
  { icon: '⋮',  label: 'More',    count: null, active: false },
]

export default function GmailChrome({ highlightCompanies = new Set(), showTypeIcon = false, children }) {
  const highlightSet = new Set([...highlightCompanies].map(c => c.toLowerCase()))

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      background: G_SURFACE,
      fontFamily: GMAIL_FONT,
      overflow: 'hidden',
      minWidth: 0,
    }}>
      {/* Gmail top bar */}
      <div style={{
        height: 64,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: 12,
        background: G_SURFACE,
        borderBottom: `1px solid ${G_DIVIDER}`,
      }}>
        {/* Hamburger + logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: G_SIDEBAR_W - 16 }}>
          <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', borderRadius: '50%' }}>
            <span style={{ fontSize: 18, color: G_ICON }}>☰</span>
          </div>
          <GmailWordmark />
        </div>

        {/* Search bar */}
        <div style={{
          flex: 1,
          maxWidth: 720,
          height: 48,
          background: '#eaf1fb',
          borderRadius: 24,
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          gap: 12,
        }}>
          <span style={{ fontSize: 20, color: G_ICON }}>🔍</span>
          <span style={{ color: G_TEXT_META, fontSize: 16, flex: 1 }}>Search mail</span>
          <span style={{ fontSize: 16, color: G_ICON }}>⊕</span>
        </div>

        {/* Avatar */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: G_ICON, fontSize: 20 }}>⚙</span>
          <span style={{ color: G_ICON, fontSize: 20 }}>⋮⋮⋮</span>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#ea4335', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>R</span>
          </div>
        </div>
      </div>

      {/* Body row: sidebar + main */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Sidebar */}
        <div style={{
          width: G_SIDEBAR_W,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: '8px 0',
          background: G_SURFACE,
          overflowY: 'auto',
        }}>
          {/* Compose button */}
          <div style={{
            margin: '0 12px 8px',
            height: 56,
            background: '#c2e7ff',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '0 20px',
            cursor: 'pointer',
          }}>
            <span style={{ fontSize: 20 }}>✏</span>
            <span style={{ fontFamily: GMAIL_FONT, fontWeight: 600, fontSize: 14, color: G_TEXT_MAIN }}>Compose</span>
          </div>

          {NAV_ITEMS.map(item => (
            <div
              key={item.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '0 16px',
                height: 32,
                borderRadius: '0 16px 16px 0',
                background: item.active ? '#d3e3fd' : 'transparent',
                marginRight: 16,
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              <span style={{
                fontFamily: GMAIL_FONT,
                fontSize: 14,
                fontWeight: item.active ? 600 : 400,
                color: G_TEXT_MAIN,
                flex: 1,
              }}>
                {item.label}
              </span>
              {item.count && (
                <span style={{ fontFamily: GMAIL_FONT, fontSize: 12, fontWeight: 700, color: G_TEXT_MAIN }}>
                  {item.count}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Main inbox pane */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: '#ffffff',
          borderRadius: '16px 16px 0 0',
          marginTop: 4,
        }}>
          {/* Substrata toolbar row — injected above email list */}
          <div style={{
            flexShrink: 0,
            padding: '4px 16px 2px',
            borderBottom: `1px solid ${G_DIVIDER}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            position: 'relative',
          }}>
            {children}
          </div>

          {/* Inbox controls row */}
          <div style={{
            flexShrink: 0,
            height: 44,
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            borderBottom: `1px solid ${G_DIVIDER}`,
            gap: 4,
          }}>
            <span style={{ fontSize: 18, color: G_ICON, cursor: 'pointer' }}>☐</span>
            <span style={{ fontSize: 18, color: G_ICON, cursor: 'pointer', marginLeft: 4 }}>⟳</span>
            <span style={{ fontSize: 18, color: G_ICON, cursor: 'pointer' }}>⋮</span>
            <span style={{ marginLeft: 'auto', fontFamily: GMAIL_FONT, fontSize: 13, color: G_TEXT_META }}>
              1–12 of 127
            </span>
            <span style={{ color: G_ICON, cursor: 'pointer', fontSize: 16 }}>‹</span>
            <span style={{ color: G_ICON, cursor: 'pointer', fontSize: 16 }}>›</span>
          </div>

          {/* Email list */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {gmailRows.map(row => {
              const isHighlighted = highlightSet.has(row.sender.toLowerCase().replace(/\.$/, ''))
                || highlightSet.has(row.sender.toLowerCase())

              return (
                <EmailRow
                  key={row.id}
                  row={row}
                  highlighted={isHighlighted}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function EmailRow({ row, highlighted }) {
  const bg = highlighted ? G_HIGHLIGHT_BG : row.unread ? G_UNREAD_BG : G_READ_BG

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      height: 44,
      padding: '0 16px',
      background: bg,
      borderBottom: `1px solid ${G_DIVIDER}`,
      cursor: 'pointer',
      gap: 12,
      transition: 'background 80ms',
    }}>
      {/* Checkbox */}
      <span style={{ fontSize: 16, color: G_ICON, flexShrink: 0 }}>☐</span>

      {/* Star */}
      <span style={{ fontSize: 16, color: row.starred ? '#f5a623' : G_ICON, flexShrink: 0 }}>
        {row.starred ? '★' : '☆'}
      </span>

      {/* Sender */}
      <span style={{
        fontFamily: GMAIL_FONT,
        fontSize: 14,
        fontWeight: row.unread ? 700 : 400,
        color: G_TEXT_MAIN,
        width: 180,
        flexShrink: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {row.sender}
      </span>

      {/* Subject */}
      <span style={{
        fontFamily: GMAIL_FONT,
        fontSize: 14,
        fontWeight: row.unread ? 600 : 400,
        color: G_TEXT_MAIN,
        flex: 1,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {row.subject}
      </span>

      {/* Time */}
      <span style={{
        fontFamily: GMAIL_FONT,
        fontSize: 12,
        fontWeight: row.unread ? 700 : 400,
        color: G_TEXT_META,
        flexShrink: 0,
        width: 60,
        textAlign: 'right',
      }}>
        {row.time}
      </span>
    </div>
  )
}

function GmailWordmark() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <span style={{ fontFamily: GMAIL_FONT, fontSize: 22, fontWeight: 400 }}>
        <span style={{ color: '#4285f4' }}>G</span>
        <span style={{ color: '#ea4335' }}>m</span>
        <span style={{ color: '#fbbc04' }}>a</span>
        <span style={{ color: '#4285f4' }}>i</span>
        <span style={{ color: '#34a853' }}>l</span>
      </span>
    </div>
  )
}
