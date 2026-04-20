import { useState, useRef, useEffect } from 'react'
import { color, radius, space } from '../tokens'
import { quickActions } from '../data/scenario'
import * as api from '../api/client'
import MessageBlock from './assistant/MessageBlock'
import TypingIndicator from './assistant/TypingIndicator'
import Button from './ui/Button'
import Input from './ui/Input'

// Scoped focus-visible styles — buttons only; DS Input handles its own focus via border color
const PANEL_FOCUS_STYLES = `
  .substrata-panel button:focus-visible {
    outline: 2px solid ${color.outlineActive};
    outline-offset: 2px;
  }
`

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

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(date) {
  const h = date.getHours() % 12 || 12
  const m = String(date.getMinutes()).padStart(2, '0')
  const ampm = date.getHours() < 12 ? 'AM' : 'PM'
  return `${h}:${m} ${ampm}`
}

// ─── Quick action chip ────────────────────────────────────────────────────────

function QuickChip({ label, onClick }) {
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
        padding: `0 ${space[4]}px`,       // 0 12px
        borderRadius: radius.full,          // pill
        border: `1px solid ${hovered || pressed ? color.outlineActive : color.outline}`,
        background: hovered || pressed ? color.overlayYellow : color.surfaceVariant, // B3 — token for Overlay-yellow
        color: hovered || pressed ? color.onPrimaryContainer : color.onBackgroundVariant, // B2 — token for Brand-70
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

// ─── Skeleton block ────────────────────────────────────────────────────────────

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
        boxShadow: 'none',  // Elevation/0 — Flat
      }}
    />
  )
}

// ─── AssistantSkeleton — shimmer placeholder for initial summary load ─────────

function AssistantSkeleton() {
  return (
    <div
      aria-hidden="true"
      style={{
        padding: `${space[5]}px ${space[5]}px ${space[3]}px`,  // matches Zone B padding
        display: 'flex',
        flexDirection: 'column',
        gap: space[3],   // 8px between elements
      }}
    >
      {/* Greeting line */}
      <SkeletonBlock width={240} height={14} />

      {/* Four stat tiles in a row */}
      <div style={{ display: 'flex', gap: space[3] }}>
        {[0, 1, 2, 3].map((i) => (
          <SkeletonBlock key={i} width={56} height={40} borderRadius={radius.sm} />
        ))}
      </div>

      {/* Two insight lines */}
      <SkeletonBlock width={200} height={10} />
      <SkeletonBlock width={160} height={10} />

      {/* Deal card placeholder */}
      <SkeletonBlock
        width="calc(100% - 0px)"
        height={60}
        borderRadius={radius.sm}
      />

      {/* Two more insight lines */}
      <SkeletonBlock width={200} height={10} />
      <SkeletonBlock width={160} height={10} />

      {/* Closing line */}
      <SkeletonBlock width={180} height={10} />
    </div>
  )
}

// ─── FallbackBanner — Inline Banner, Warning state ────────────────────────────
// Shown when getDailySummary() falls back to static scenario.js data

function FallbackBanner({ onDismiss }) {
  const [closeHovered, setCloseHovered] = useState(false)
  const [closeFocused, setCloseFocused] = useState(false)

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        flexShrink: 0,
        display: 'flex',
        alignItems: 'flex-start',
        gap: space[3],           // 8px between icon and text column
        padding: `${space[3]}px ${space[5]}px`,   // 8px top/bottom, 16px left/right
        background: color.secondaryContainer,      // Secondary/SecondaryContainer — #fff7f5
        borderBottom: `1px solid ${color.outline}`,
        borderRadius: radius.sm,                   // Corner radius/3 — 8px
        margin: `0 ${space[5]}px ${space[3]}px`,   // 0 horizontal inset + 8px gap below Zone A
        fontFamily: 'Poppins, sans-serif',
        opacity: 1,
        transform: 'translateY(0)',
        transition: 'opacity 150ms ease-out, transform 150ms ease-out',
      }}
    >
      {/* Warning icon — caution triangle SVG, 20×20 */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0, marginTop: 2 }}
      >
        <path
          d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"
          fill={color.onSecondaryContainer}
        />
      </svg>

      {/* Text column */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: space[2] }}>
        {/* Title — Title Bold Small: 14px / 24px / weight 600 */}
        <span style={{
          fontFamily: 'Poppins, sans-serif',
          fontSize: 14,
          fontWeight: 600,
          lineHeight: '24px',
          color: color.onSecondaryContainer,   // Secondary/OnSecondaryContainer — #da4207
        }}>
          Live data unavailable
        </span>
        {/* Description — Body Small: 12px / 20px / weight 400 */}
        <span style={{
          fontFamily: 'Poppins, sans-serif',
          fontSize: 12,
          fontWeight: 400,
          lineHeight: '20px',
          color: color.onSecondaryContainer,
        }}>
          Showing cached data. Your pipeline may not reflect recent changes.
        </span>
      </div>

      {/* × close button */}
      <button
        type="button"
        aria-label="Dismiss data warning"
        onClick={onDismiss}
        onMouseEnter={() => setCloseHovered(true)}
        onMouseLeave={() => setCloseHovered(false)}
        onFocus={() => setCloseFocused(true)}
        onBlur={() => setCloseFocused(false)}
        style={{
          flexShrink: 0,
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: closeHovered ? `rgba(255, 99, 37, 0.08)` : 'transparent',  // Secondary/Secondary at 8%
          border: 'none',
          borderRadius: radius.full,
          cursor: 'pointer',
          padding: 0,
          outline: closeFocused ? `2px solid ${color.outlineActive}` : '2px solid transparent',  // matches panel-level focus style
          transition: 'background 150ms ease-out',
        }}
      >
        {/* × as inline SVG for consistent sizing */}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M18 6L6 18M6 6l12 12"
            stroke={color.onSecondaryContainer}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AssistantPanel() {
  const [messages, setMessages]             = useState([])
  const [initialMsgs, setInitialMsgs]       = useState([])   // reference snapshot for /reset
  const [typing, setTyping]                 = useState(false)
  const [feedback, setFeedback]             = useState(null)
  const [input, setInput]                   = useState('')
  const [chipsVisible, setChipsVisible]     = useState(true)
  const [scrolled, setScrolled]             = useState(false)
  const [summaryLoading, setSummaryLoading] = useState(true)
  const [usingFallback, setUsingFallback]   = useState(false)
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const scrollRef  = useRef(null)
  const timerRef   = useRef(null)

  // Load daily summary from API on mount
  useEffect(() => {
    api.getDailySummary()
      .then((summary) => {
        const msg = { ...summary, timestamp: formatTime(new Date()) }
        setMessages([msg])
        setInitialMsgs([msg])
        setSummaryLoading(false)
      })
      .catch(() => {
        // Fallback: load from static scenario if API is unreachable
        setUsingFallback(true)
        import('../data/scenario').then(({ initialMessages }) => {
          setMessages([...initialMessages])
          setInitialMsgs([...initialMessages])
          setSummaryLoading(false)
        })
      })
  }, [])

  // Smart auto-scroll — only fires when within 100px of the bottom
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100
    if (isNearBottom) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }
  }, [messages.length, typing])

  const handleScroll = (e) => setScrolled(e.currentTarget.scrollTop > 0)

  const sendMessage = (text) => {
    if (!text.trim()) return
    if (typing) return  // edge case: rapid double-send guard

    // Hidden demo reset command
    if (['/reset', '/clear'].includes(text.trim().toLowerCase())) {
      if (timerRef.current) clearTimeout(timerRef.current)
      setMessages([...initialMsgs])
      setInput('')
      setChipsVisible(true)
      setFeedback(null)
      setTyping(false)
      return
    }

    setChipsVisible(false)

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      type: 'text',
      timestamp: formatTime(new Date()),
      text: text.trim(),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setTyping(true)

    // Send to backend API
    api.sendMessage(text.trim())
      .then((res) => {
        const aiMsg = {
          ...res.content,
          id: res.id,
          role: res.role,
          type: res.type,
          timestamp: formatTime(new Date()),
        }
        setMessages((prev) => [...prev, aiMsg])
        // Successful API response confirms backend is reachable — clear fallback banner
        setUsingFallback(false)
      })
      .catch(() => {
        // Fallback: keep typing indicator off, show generic error message
        setMessages((prev) => [...prev, {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          type: 'text',
          timestamp: formatTime(new Date()),
          paragraphs: ["Sorry, I couldn't reach the server. Please try again."],
        }])
      })
      .finally(() => setTyping(false))
  }

  const handleKeyDown = (e) => {
    if (typing) return  // edge case: suppress Enter when typing indicator is active
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
    // Shift+Enter → allow newline (default browser behavior)
  }

  const showChips = chipsVisible && messages.length === initialMsgs.length && initialMsgs.length > 0

  const showBanner = usingFallback && !bannerDismissed

  return (
    <div
      className="substrata-panel"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        minWidth: 0,
        background: color.surface,
        border: `1px solid ${color.outline}`,
        borderRadius: radius.md,
        fontFamily: 'Poppins, sans-serif',
      }}
    >
      {/* Critical 2 — Inject scoped focus-visible styles */}
      <style>{PANEL_FOCUS_STYLES}</style>
      <style>{SHIMMER_STYLE}</style>

      {/* Zone A — Panel header */}
      <div
        style={{
          height: space[10],              // B1 — space[10] = 48px (on-scale token)
          flexShrink: 0,
          background: color.surface,
          borderBottom: scrolled ? 'transparent' : `1px solid ${color.outline}`,
          borderTopLeftRadius: radius.md,
          borderTopRightRadius: radius.md,
          display: 'flex',
          alignItems: 'center',
          paddingLeft: space[5],           // 16px — matches body and input zones
          paddingRight: space[5],          // 16px
          gap: space[3],                  // 8px
          position: 'relative',
          boxShadow: scrolled
            ? '0 2px 6px rgba(100,111,135,0.10), 0 4px 12px rgba(100,111,135,0.16)'  // Elevation/2 — Overlay
            : 'none',
          transition: 'box-shadow 150ms ease-out, border-color 150ms ease-out',
        }}
      >
        {/* Sparkle icon */}
        <div style={{ position: 'relative', width: 24, height: 24, flexShrink: 0, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '8.33%', right: '4.17%', bottom: '8.33%', left: '8.33%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ flexShrink: 0, width: 14, height: 13.333, transform: 'scaleY(-1) rotate(180deg)' }}>
              <img alt="" style={{ display: 'block', width: '100%', height: '100%' }} src="/icons/sparkle.svg" />
            </div>
          </div>
        </div>

        {/* Moderate 10 — Use h2 for panel title; styles unchanged visually */}
        <h2 style={{
          fontFamily: 'Poppins, sans-serif',
          fontSize: 16,
          lineHeight: '28px',
          fontWeight: 600,
          color: color.onSurface,
          flex: 1,
          margin: 0,
        }}>
          Assistant
        </h2>

        {/* Critical 1 — Dots menu: bare div → button with aria-label */}
        {/* A11y Critical — 44×44 tap target; icon stays visually 24px via inner div */}
        {/* A11y Moderate — aria-disabled because menu is not yet implemented */}
        <button
          type="button"
          aria-label="More options"
          aria-disabled="true"
          style={{
            width: 44,
            height: 44,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            padding: 0,
            borderRadius: radius.xs,
            cursor: 'default',
          }}
        >
          <div style={{ position: 'relative', width: 24, height: 24, overflow: 'hidden', flexShrink: 0 }}>
            <div style={{ position: 'absolute', top: '16.67%', right: '43.75%', bottom: '16.67%', left: '43.75%' }}>
              <img alt="" style={{ position: 'absolute', display: 'block', width: '100%', height: '100%' }} src="/icons/dots-menu.svg" />
            </div>
          </div>
        </button>
      </div>

      {/* Inline Banner — Warning state — shown when usingFallback and not dismissed */}
      {/* Sits between Zone A and Zone B in document flow */}
      {showBanner && (
        <div style={{ paddingTop: space[3] }}>
          <FallbackBanner onDismiss={() => setBannerDismissed(true)} />
        </div>
      )}

      {/* Zone B — Scrollable conversation */}
      {/* A11y Moderate — tabIndex={0} makes region keyboard-reachable; aria-label names it for AT */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        tabIndex={0}
        aria-label="Conversation history"
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: space[5],  // 16px between message blocks
        }}
      >
        {summaryLoading && <AssistantSkeleton />}

        {!summaryLoading && (
          <div style={{ padding: `${space[5]}px ${space[5]}px ${space[3]}px` }}>
            {messages.map((msg, index) => {
              const isSummary  = msg.role === 'assistant' && msg.type === 'summary'
              const isUser     = msg.role === 'user'
              const prevIsUser = index > 0 && messages[index - 1].role === 'user'

              return (
                <div
                  key={msg.id}
                  style={{
                    // Tighten the gap between a user bubble and the following assistant message
                    marginTop: prevIsUser && !isUser ? -8 : (index > 0 ? space[5] : 0),
                  }}
                >
                  <MessageBlock
                    msg={msg}
                    onFeedback={setFeedback}
                    feedbackState={isSummary ? feedback : null}
                    onAction={sendMessage}
                  />

                  {/* Quick action chips — shown only after Turn 0, before any new send */}
                  {isSummary && showChips && (
                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: space[3],   // 8px
                      marginTop: space[3],
                    }}>
                      {quickActions.map((action) => (
                        <QuickChip
                          key={action.id}
                          label={action.label}
                          onClick={() => sendMessage(action.userMessage)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}

            {/* Typing indicator — always mounted to preserve role="status" live region in the DOM */}
            {/* A11y Moderate — visibility/aria-hidden toggle instead of conditional render */}
            <div
              aria-hidden={!typing}
              style={{ visibility: typing ? 'visible' : 'hidden', height: typing ? 'auto' : 0, overflow: 'hidden', marginTop: space[5] }}
            >
              <TypingIndicator />
            </div>
          </div>
        )}
      </div>

      {/* Zone C — Input row */}
      <div style={{
        flexShrink: 0,
        background: color.surface,
        borderTop: `1px solid ${color.outline}`,
        padding: space[5],                           // 16px — matches UpcomingMeetings footer
        display: 'flex',
        alignItems: 'center',
        gap: space[3],                               // 8px
      }}>
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about your pipeline, deals, or contacts"
          className="flex-1"
        />

        <Button
          variant={input.trim() && !typing ? 'filled' : 'outlined'}
          size="s"
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || typing}
        >
          Send
        </Button>
      </div>
    </div>
  )
}
