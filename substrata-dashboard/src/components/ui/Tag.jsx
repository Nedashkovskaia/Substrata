// Tag — from Figma Design Library node 2595:1527
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2595-1527
// size: 'xs' (h-16) | 's' (h-20)
// style: 'light' | 'bright'
// state: 'default' | 'error' | 'danger' | 'warning' | 'neutral' | 'accent' | 'prospect' | 'success'
// leadingIcon: boolean
// secondaryIcon: boolean

const FireIcon = ({ color }) => (
  <div style={{ position: 'relative', width: 12, height: 12, flexShrink: 0, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', top: '10%', right: '20%', bottom: '10%', left: '20%' }}>
      <svg width="100%" height="100%" viewBox="0 0 12 16" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M6 16C9.314 16 12 14 12 10.5C12 9 11.5 6.5 9.5 4.5C9.75 6 8.25 6.5 8.25 6.5C9 4 7 0.5 4 0C4.357 2 4.5 4 2 6C0.75 7 0 8.729 0 10.5C0 14 2.686 16 6 16ZM6 15C4.343 15 3 14 3 12.25C3 11.5 3.25 10.25 4.25 9.25C4.125 10 5 10.5 5 10.5C4.625 9.25 5.5 7.25 7 7C6.821 8 6.75 9 8 10C8.625 10.5 9 11.364 9 12.25C9 14 7.657 15 6 15Z"
          fill={color}
          fillRule="evenodd"
        />
      </svg>
    </div>
  </div>
)

const ArrowIcon = ({ color }) => (
  <div style={{ width: 12, height: 12, flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <svg
      width="10" height="10" viewBox="0 0 10 9" fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{ transform: 'rotate(-45deg) scaleX(-1)', flexShrink: 0 }}
    >
      <path
        d="M4.14645 0.146447C4.34171 -0.0488155 4.65829 -0.0488155 4.85355 0.146447C5.04882 0.341709 5.04882 0.658291 4.85355 0.853553L1.70711 4L9.5 4C9.77614 4 10 4.22386 10 4.5C10 4.77614 9.77614 5 9.5 5L1.70711 5L4.85355 8.14645C5.04882 8.34171 5.04882 8.65829 4.85355 8.85355C4.65829 9.04882 4.34171 9.04882 4.14645 8.85355L0.146447 4.85355C-0.0488156 4.65829 -0.0488156 4.34171 0.146447 4.14645L4.14645 0.146447Z"
        fill={color}
      />
    </svg>
  </div>
)

const COLORS = {
  default:  { light: { bg: '#f5f7fa', text: '#646f87' }, bright: { bg: '#18222f', text: '#ffffff' } },
  error:    { light: { bg: '#fff5f6', text: '#b40d1e' }, bright: { bg: '#f0384a', text: '#ffffff' } },
  danger:   { light: { bg: '#fff7f5', text: '#da4207' }, bright: { bg: '#ff6325', text: '#ffffff' } },
  warning:  { light: { bg: '#fffcf5', text: '#ad6e00' }, bright: { bg: '#ffb200', text: '#ffffff' } },
  neutral:  { light: { bg: '#f5f7ff', text: '#2244b3' }, bright: { bg: '#537bff', text: '#ffffff' } },
  accent:   { light: { bg: '#f6f5ff', text: '#271ba4' }, bright: { bg: '#5243fa', text: '#ffffff' } },
  prospect: { light: { bg: '#fdf1f6', text: '#d21961' }, bright: { bg: '#ee72a3', text: '#ffffff' } },
  success:  { light: { bg: '#f6fefa', text: '#047857' }, bright: { bg: '#10b981', text: '#ffffff' } },
}

export default function Tag({
  children = 'Tag Name',
  size = 'xs',
  style = 'light',
  state = 'default',
  leadingIcon = true,
  secondaryIcon = true,
  className = '',
}) {
  const colors = (COLORS[state] ?? COLORS.default)[style] ?? COLORS.default.light

  const isXS = size === 'xs'

  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        height: isXS ? 16 : 20,
        padding: '0 4px',
        borderRadius: 4,
        overflow: 'hidden',
        backgroundColor: colors.bg,
        flexShrink: 0,
        boxSizing: 'border-box',
      }}
    >
      {leadingIcon && <FireIcon color={colors.text} />}

      <span style={{
        fontFamily: 'Poppins, sans-serif',
        fontSize: isXS ? 10 : 12,
        fontWeight: isXS ? 500 : 400,
        lineHeight: isXS ? '16px' : '20px',
        color: colors.text,
        whiteSpace: 'nowrap',
      }}>
        {children}
      </span>

      {secondaryIcon && <ArrowIcon color={colors.text} />}
    </div>
  )
}
