// GmailPage — Top-level Gmail extension simulation page
// Route: /gmail
import { useState, useEffect } from 'react'
import { color, radius, space } from '../tokens'
import * as api from '../api/client'
import GmailChrome from '../components/gmail/GmailChrome'
import SubstrataToolbar from '../components/gmail/SubstrataToolbar'

export default function GmailPage() {
  const [panelOpen, setPanelOpen]       = useState(false)
  const [showTypeIcon, setShowTypeIcon] = useState(false)
  const [activeCompanies, setActiveCompanies] = useState(new Set())

  useEffect(() => {
    api.getTodaySignals()
      .then((signals) => {
        setActiveCompanies(new Set(signals.map(s => (s.company_name ?? '').toLowerCase()).filter(Boolean)))
      })
      .catch(() => {})
  }, [])

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      background: color.surfaceVariant,  // Surface/SurfaceVariant — #f5f7fa (was raw hex #f6f8fc)
    }}>
      {/* Demo controls bar — subtle, top-right */}
      <DemoBar showTypeIcon={showTypeIcon} onToggleTypeIcon={() => setShowTypeIcon(v => !v)} />

      {/* Gmail chrome with Substrata toolbar injected */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
        <GmailChrome
          highlightCompanies={panelOpen ? activeCompanies : new Set()}
          showTypeIcon={showTypeIcon}
        >
          <SubstrataToolbar
            onPanelOpenChange={setPanelOpen}
            showTypeIcon={showTypeIcon}
          />
        </GmailChrome>
      </div>
    </div>
  )
}

function DemoBar({ showTypeIcon, onToggleTypeIcon }) {
  const [switchFocused, setSwitchFocused] = useState(false)

  return (
    <div style={{
      flexShrink: 0,
      height: 36,
      background: color.inverseSurface,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      padding: `0 ${space[5]}px`,
      gap: space[3],  // Spacing/3 — 8px (was space[4] = 12px; tighter for a compact demo bar)
    }}>
      <span style={{
        fontFamily: 'Poppins, sans-serif',
        fontSize: 10,  // Label Small — 10px (was 11, not on-scale)
        color: 'rgba(255,255,255,0.5)',
        fontWeight: 400,
      }}>
        Demo controls:
      </span>

      {/* Type icon toggle */}
      {/* Using <div> not <label>: <label> does not semantically associate with <button>,
          and causes duplicate announcements in some screen readers */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: space[2],  // Spacing/2 — 4px (was 6, not on-scale)
        cursor: 'pointer',
        userSelect: 'none',
      }}>
        <span style={{
          fontFamily: 'Poppins, sans-serif',
          fontSize: 10,  // Label Small — 10px (was 11, not on-scale)
          color: 'rgba(255,255,255,0.7)',
        }}>
          Signal icon overlay (experiment)
        </span>
        {/* A11y Critical — was a plain div with onClick; keyboard-inaccessible */}
        {/* Now a <button role="switch"> for full keyboard + screen-reader support */}
        <button
          type="button"
          role="switch"
          aria-checked={showTypeIcon}
          aria-label="Signal icon overlay (experiment)"
          onClick={onToggleTypeIcon}
          onFocus={() => setSwitchFocused(true)}
          onBlur={() => setSwitchFocused(false)}
          style={{
            width: 32,
            height: 18,
            borderRadius: radius.full,  // Corner radius/Round — 1000px pill (was 9, not a token value)
            background: showTypeIcon ? color.link : 'rgba(255,255,255,0.2)',
            position: 'relative',
            transition: 'background 150ms ease',
            cursor: 'pointer',
            border: 'none',
            padding: 0,
            // Focus ring uses Outline/OutlineActive token — consistent with all other interactive
            // elements in the Substrata system. outlineOffset: 2 lifts ring clear of the pill.
            outline: switchFocused ? `2px solid ${color.outlineActive}` : 'none',
            outlineOffset: 2,
          }}
        >
          <div style={{
            position: 'absolute',
            top: 2,
            left: showTypeIcon ? 16 : 2,
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: '#ffffff',
            transition: 'left 150ms ease',
          }} />
        </button>
      </div>

      {/* Back to dashboard */}
      <a
        href="/"
        style={{
          fontFamily: 'Poppins, sans-serif',
          fontSize: 10,  // Label Small — 10px (was 11, not on-scale)
          color: 'rgba(255,255,255,0.5)',
          textDecoration: 'none',
          marginLeft: space[3],
        }}
      >
        ← Dashboard
      </a>
    </div>
  )
}
