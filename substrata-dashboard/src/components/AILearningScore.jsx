// AILearningScore — flex row layout, no absolute positioning
// Figma node 24741:90831

import { useState, useEffect } from 'react'
import { color, radius, space } from '../tokens'
import * as api from '../api/client'

export default function AILearningScore() {
  const [analytics, setAnalytics] = useState({
    ai_learning_score: 72,
    emails_analyzed: 3400,
    meetings_analyzed: 18,
  })

  useEffect(() => {
    api.getMyAnalytics().then(setAnalytics).catch(() => {})
  }, [])

  return (
    <div
      className="shrink-0"
      style={{
        fontFamily: 'Poppins, sans-serif',
        background: color.surface,
        border: `1px solid ${color.outline}`,
        borderRadius: radius.md,
        padding: space[6],
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[4],
      }}
    >
      {/* Score ring — 40×40, position relative so the label can be absolutely centered */}
      <div style={{ position: 'relative', width: 40, height: 40, flexShrink: 0 }}>
        <img
          alt=""
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
          src="/icons/score-ring.svg"
        />
        {/* Centered percentage label — works for any value length (7%, 72%, 100%) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 12,
              lineHeight: '16px',
              fontWeight: 500,
              color: color.onSurface,
            }}
          >
            {analytics.ai_learning_score}%
          </p>
        </div>
      </div>

      {/* Text block — flex: 1 so it takes remaining width and text wraps naturally */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: space[2],
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: 16,
            lineHeight: '28px',
            fontWeight: 600,
            color: color.onSurface,
          }}
        >
          AI Learning Score
        </p>
        <p
          style={{
            margin: 0,
            fontSize: 12,
            lineHeight: '20px',
            fontWeight: 400,
            color: color.onSurfaceVariant,
          }}
        >
          {analytics.emails_analyzed.toLocaleString()} emails and {analytics.meetings_analyzed} meetings analyzed.
        </p>
        <p
          style={{
            margin: 0,
            fontSize: 12,
            lineHeight: '20px',
            fontWeight: 400,
            color: color.onSurfaceVariant,
          }}
        >
          More activity means smarter recommendations.
        </p>
      </div>
    </div>
  )
}
