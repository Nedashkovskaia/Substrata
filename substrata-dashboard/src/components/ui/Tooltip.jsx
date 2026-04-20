// Tooltip — from Figma Design Library node 2582:21826
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2582-21826
// bg #18222f, border #44536a, rounded 8px, px-16 py-12
// Left-pointing arrow at left-[-8px], centered vertically
// Text: Poppins Regular 12px, white
// Wraps children and shows on hover

import { useState } from 'react'

// Arrow SVG pointing left
const TooltipArrowLeft = () => (
  <svg width="8" height="14" viewBox="0 0 8 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7 1L1 7L7 13" fill="#18222f"/>
    <path d="M7 1L1 7L7 13" stroke="#44536a" strokeWidth="1" fill="none"/>
  </svg>
)

const TooltipArrowRight = () => (
  <svg width="8" height="14" viewBox="0 0 8 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 1L7 7L1 13" fill="#18222f"/>
    <path d="M1 1L7 7L1 13" stroke="#44536a" strokeWidth="1" fill="none"/>
  </svg>
)

const TooltipArrowTop = () => (
  <svg width="14" height="8" viewBox="0 0 14 8" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 7L7 1L13 7" fill="#18222f"/>
    <path d="M1 7L7 1L13 7" stroke="#44536a" strokeWidth="1" fill="none"/>
  </svg>
)

const TooltipArrowBottom = () => (
  <svg width="14" height="8" viewBox="0 0 14 8" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 1L7 7L13 1" fill="#18222f"/>
    <path d="M1 1L7 7L13 1" stroke="#44536a" strokeWidth="1" fill="none"/>
  </svg>
)

const positionStyles = {
  right: {
    tooltip: { left: '100%', top: '50%', transform: 'translateY(-50%)', marginLeft: 12 },
    arrow: { position: 'absolute', left: -8, top: '50%', transform: 'translateY(-50%)' },
    ArrowComponent: TooltipArrowLeft,
  },
  left: {
    tooltip: { right: '100%', top: '50%', transform: 'translateY(-50%)', marginRight: 12 },
    arrow: { position: 'absolute', right: -8, top: '50%', transform: 'translateY(-50%)' },
    ArrowComponent: TooltipArrowRight,
  },
  top: {
    tooltip: { bottom: '100%', left: '50%', transform: 'translateX(-50%)', marginBottom: 12 },
    arrow: { position: 'absolute', bottom: -8, left: '50%', transform: 'translateX(-50%)' },
    ArrowComponent: TooltipArrowBottom,
  },
  bottom: {
    tooltip: { top: '100%', left: '50%', transform: 'translateX(-50%)', marginTop: 12 },
    arrow: { position: 'absolute', top: -8, left: '50%', transform: 'translateX(-50%)' },
    ArrowComponent: TooltipArrowTop,
  },
}

export default function Tooltip({
  children,
  label,
  position = 'right',
  className = '',
}) {
  const [visible, setVisible] = useState(false)
  const pos = positionStyles[position] ?? positionStyles.right
  const { ArrowComponent } = pos

  return (
    <div
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}

      {visible && label && (
        <div
          className="absolute z-50 pointer-events-none"
          style={pos.tooltip}
        >
          {/* Arrow */}
          <div style={pos.arrow}>
            <ArrowComponent />
          </div>

          {/* Bubble */}
          <div
            className="bg-[#18222f] border border-[#44536a] rounded-[8px] text-white whitespace-nowrap"
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: 12,
              fontWeight: 400,
              lineHeight: '16px',
              paddingLeft: 16,
              paddingRight: 16,
              paddingTop: 12,
              paddingBottom: 12,
            }}
          >
            {label}
          </div>
        </div>
      )}
    </div>
  )
}
