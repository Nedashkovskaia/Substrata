// TypingIndicator — three dots with staggered opacity pulse
// Design spec: 6px dots, Surface/OnSurfaceVariant (#646f87), 150ms stagger, 900ms loop
// No bubble, no text — left-aligned like an assistant message

import { color, radius, space } from '../../tokens'

const ANIMATION_ID = 'substrata-typing-pulse'

const css = `
@keyframes ${ANIMATION_ID} {
  0%, 100% { opacity: 0.3; }
  50%       { opacity: 1;   }
}
`

export default function TypingIndicator() {
  return (
    <>
      <style>{css}</style>
      <div
        aria-label="Assistant is thinking"
        role="status"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: space[2],  // S3 — space[2] = 4px, replaces raw number
          height: 24,
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: 6,
              height: 6,
              borderRadius: radius.full,
              backgroundColor: color.onSurfaceVariant,
              flexShrink: 0,
              animation: `${ANIMATION_ID} 900ms ease-in-out ${i * 150}ms infinite`,
            }}
          />
        ))}
      </div>
    </>
  )
}
