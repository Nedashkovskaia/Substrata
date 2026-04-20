// SignalLogo — 32px logo container with event type icon badge below
// Uses Logo component (size="md", 32×32px) for the company logo.
// Event type icon: 20×20px circle, absolutely positioned at bottom-center overlapping the logo.
// Unread dot: 8×8px, top-right of logo.
// Note: monogram fallback (initial letter with deterministic color) is SignalLogo-only behavior.
//   The Logo component is not modified — it handles substrata and building variants per its spec.
//   For Skellar (src prop): Logo renders the image directly.
// Figma: live feed panel signal row spec

import { color, radius } from '../../tokens'
import Logo from '../ui/Logo'
import { EVENT_ICON } from '../../data/liveFeedData'

export default function SignalLogo({ signal, allRead = false }) {
  const isSubstrata = signal.companyName.toLowerCase() === 'substrata'
  const showUnread = signal.isUnread && !allRead

  const logoVariant = isSubstrata ? 'substrata' : 'building'
  const logoSrc = signal.companyLogo || undefined

  return (
    <div
      style={{
        position: 'relative',
        width: 32,
        flexShrink: 0,
      }}
    >
      {/* 32×32px company logo via Logo component (size="md") */}
      <Logo
        variant={logoVariant}
        src={logoSrc}
        size="md"
      />

      {/* Unread dot — top-right corner, 8×8px */}
      {showUnread && (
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
  )
}
