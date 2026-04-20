// Avatar — user avatar
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=1394-1699
//
// Structure ("Image with Border" / "Initials" / "Icon"):
//   Outer circle        — bg = onSurfaceDisabled (the visible ring color)
//   └ Container circle  — smaller, border: Npx solid white (the white gap), overflow:hidden
//       └ Image / Initials / Icon
//
// "No Border":
//   Outer circle        — no background, overflow:hidden clips to circle
//   └ Image (fills outer directly)
//
// Size → container measurements (containerPx = px − 2×borderWidth so ring = white gap):
//   20px  outer:20  container:18  border:1  font:8/500   icon:12
//   24px  outer:24  container:22  border:1  font:10/500  icon:16
//   32px  outer:32  container:28  border:2  font:10/500  icon:20
//   36px  outer:36  container:32  border:2  font:14/400  icon:20  ← Body/Medium
//   40px  outer:40  container:36  border:2  font:14/400  icon:20
//   48px  outer:48  container:42  border:3  font:16/400  icon:28
//   64px  outer:64  container:58  border:3  font:24/500  icon:40
//
// Props:
//   size     — "20px" | "24px" | "32px" | "36px" | "40px" | "48px" | "64px"
//   type     — "No Border" | "Image with Border" | "Initials" | "Icon"
//   src      — image URL ("No Border" and "Image with Border")
//   name     — full name → derives initials for "Initials" type
//   bgColor  — overrides ring background (default: onSurfaceDisabled)
//   online   — green presence dot bottom-right

import { color } from '../../tokens'

const sizeConfig = {
  '20px': { px: 20, containerPx: 18, borderWidth: 1, fontSize:  8, fontWeight: 500, iconPx: 12, dotPx:  5 },
  '24px': { px: 24, containerPx: 22, borderWidth: 1, fontSize: 10, fontWeight: 500, iconPx: 16, dotPx:  6 },
  '32px': { px: 32, containerPx: 28, borderWidth: 2, fontSize: 10, fontWeight: 500, iconPx: 20, dotPx:  8 },
  '36px': { px: 36, containerPx: 32, borderWidth: 2, fontSize: 14, fontWeight: 400, iconPx: 20, dotPx:  9 },
  '40px': { px: 40, containerPx: 36, borderWidth: 2, fontSize: 14, fontWeight: 400, iconPx: 20, dotPx: 10 },
  '48px': { px: 48, containerPx: 42, borderWidth: 3, fontSize: 16, fontWeight: 400, iconPx: 28, dotPx: 11 },
  '64px': { px: 64, containerPx: 58, borderWidth: 3, fontSize: 24, fontWeight: 500, iconPx: 40, dotPx: 14 },
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/)
  if (!parts[0]) return '?'
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default function Avatar({
  src,
  name = '',
  size = '40px',
  type = 'No Border',
  online = false,
  bgColor,
  className = '',
}) {
  const cfg = sizeConfig[size] ?? sizeConfig['40px']
  const { px, containerPx, borderWidth, fontSize, fontWeight, iconPx, dotPx } = cfg
  const hasRing = type !== 'No Border'

  return (
    <div
      className={`relative shrink-0 ${className}`}
      style={{
        width: px,
        height: px,
        borderRadius: '50%',
        flexShrink: 0,
        // Ring types: outer background shows as the colored ring
        // No Border: no background, outer just provides the circle clip
        backgroundColor: hasRing ? (bgColor ?? color.onSurfaceDisabled) : undefined,
        overflow: hasRing ? undefined : 'hidden',
      }}
    >
      {hasRing ? (
        // Ring types: smaller container with white border creates the gap
        // overflow:hidden clips the image/initials to the inner circle
        <div
          style={{
            position: 'absolute',
            width: containerPx,
            height: containerPx,
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: `${borderWidth}px solid ${color.surface}`,
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          {/* Photo */}
          {type === 'Image with Border' && src && (
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%' }}>
              <img
                src={src}
                alt={name || 'Avatar'}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: '50%',
                  pointerEvents: 'none',
                }}
              />
            </div>
          )}

          {/* Initials */}
          {type === 'Initials' && (
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <span style={{
                fontFamily: 'Poppins, sans-serif',
                fontSize,
                fontWeight,
                color: color.surface,
                lineHeight: 1,
                userSelect: 'none',
              }}>
                {getInitials(name)}
              </span>
            </div>
          )}

          {/* Icon */}
          {type === 'Icon' && (
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <img
                src="/icons/nav-user.svg"
                alt=""
                style={{ width: iconPx, height: iconPx }}
              />
            </div>
          )}
        </div>
      ) : (
        // No Border: image fills the outer circle directly
        src && (
          <img
            src={src}
            alt={name || 'Avatar'}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '50%',
              pointerEvents: 'none',
            }}
          />
        )
      )}

      {/* Online presence dot */}
      {online && (
        <span
          style={{
            position: 'absolute',
            width: dotPx,
            height: dotPx,
            bottom: 0,
            right: 0,
            borderRadius: '50%',
            backgroundColor: color.success,
            boxShadow: `0 0 0 2px ${color.surface}`,
          }}
        />
      )}
    </div>
  )
}
