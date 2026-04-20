// Logo — company logo with fallback icons
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2582-14924
// Sizes: sm (24px), md (32px), lg (40px), xl (52px)
// Shape: rounded square (radius.sm = 8px)
// variant: 'substrata' (dark bg, // mark) | 'building' (light bg, company icon)
// border prop: adds outline ring (Outline token) — default false
// src prop: optional custom logo image (overrides variant fallback)

import { color, radius } from '../../tokens'

const sizeMap = {
  sm: { size: 24, iconSize: 13, fontSize: 9 },
  md: { size: 32, iconSize: 17, fontSize: 12 },
  lg: { size: 40, iconSize: 22, fontSize: 15 },
  xl: { size: 52, iconSize: 28, fontSize: 19 },
}

export default function Logo({
  src,
  variant = 'substrata',
  size = 'md',
  border = false,
  className = '',
}) {
  const { size: px, iconSize, fontSize } = sizeMap[size] ?? sizeMap.md
  const isDark = variant === 'substrata'

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center overflow-hidden ${className}`}
      style={{
        width: px,
        height: px,
        borderRadius: radius.sm,
        backgroundColor: isDark ? color.inverseSurface : color.surfaceVariant,
        boxShadow: border ? `0 0 0 2px ${color.outline}` : undefined,
      }}
    >
      {src ? (
        <img
          src={src}
          alt="Company logo"
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: radius.sm }}
        />
      ) : isDark ? (
        <span
          style={{
            fontFamily: 'Poppins, sans-serif',
            fontWeight: 700,
            fontSize,
            color: color.onInverseSurface,
            lineHeight: 1,
            letterSpacing: '-0.5px',
            userSelect: 'none',
          }}
        >
          //
        </span>
      ) : (
        <img
          src="/icons/library/company-state-filled.svg"
          alt="Company"
          style={{ width: iconSize, height: iconSize, opacity: 0.5 }}
        />
      )}
    </div>
  )
}
