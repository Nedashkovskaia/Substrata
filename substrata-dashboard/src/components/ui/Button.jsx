// Button — matches live platform Button.tsx
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2582-11673
// variant: 'default' | 'primary' | 'secondary' | 'error'
// size: 'xs' (h-32) | 's' (h-40) | 'm' (h-48)
// All native button attributes pass through via ...rest

export default function Button({
  children,
  variant = 'filled',
  size = 'm',
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  style: styleProp,
  ...rest
}) {
  const heights  = { xs: 32, s: 40, m: 48 }
  const paddings = { xs: 8,  s: 12, m: 16 }
  const h  = heights[size]  ?? 40
  const px = paddings[size] ?? 12

  const base = {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: h,
    padding: `0 ${px}px`,
    borderRadius: 8,
    overflow: 'hidden',
    flexShrink: 0,
    whiteSpace: 'nowrap',
    fontFamily: 'Poppins, sans-serif',
    fontWeight: 500,
    fontSize: 14,
    lineHeight: 'normal',
    cursor: disabled ? 'default' : 'pointer',
    transition: 'background-color 0.15s, color 0.15s, border-color 0.15s',
    appearance: 'none',
    WebkitAppearance: 'none',
    outline: 'none',
    margin: 0,
  }

  // Disabled state shared across all variants
  const disabledStyle = {
    ...base,
    backgroundColor: '#eef2f6', // Neutral-10
    color: '#95a1b6',            // Neutral-40 / OnSurfaceDisabled
    border: '1px solid transparent',
  }

  const styles = {
    filled: {
      ...base,
      backgroundColor: '#18222f', // Tertiary / InverseSurface / Neutral-80
      color: '#ffffff',            // OnInverseSurface
      border: '1px solid transparent',
    },
    outlined: {
      ...base,
      backgroundColor: '#ffffff', // Surface
      color: '#070b12',            // OnSurface / Neutral-90
      border: '1px solid #e3e7ed', // Outline / Neutral-20
    },
  }

  const hoverColors = {
    filled:   { bg: '#293447', color: '#ffffff', border: 'transparent' }, // Neutral-70
    outlined: { bg: '#f5f7fa', color: '#070b12', border: '#e3e7ed'     }, // Neutral-5
  }

  const pressedColors = {
    filled:   { bg: '#44536a', color: '#ffffff', border: '#44536a'     }, // Neutral-60
    outlined: { bg: '#eef2f6', color: '#070b12', border: '#e3e7ed'     }, // Neutral-10
  }

  const style = { ...(disabled ? disabledStyle : (styles[variant] ?? styles.filled)), ...styleProp }

  const onMouseEnter = (e) => {
    if (disabled) return
    const c = hoverColors[variant]
    e.currentTarget.style.backgroundColor = c.bg
    e.currentTarget.style.color = c.color
    e.currentTarget.style.borderColor = c.border
  }

  const onMouseLeave = (e) => {
    if (disabled) return
    const s = styles[variant]
    e.currentTarget.style.backgroundColor = s.backgroundColor
    e.currentTarget.style.color = s.color
    e.currentTarget.style.borderColor = s.border === '1px solid transparent' ? 'transparent' : s.border?.replace('1px solid ', '') ?? 'transparent'
  }

  const onMouseDown = (e) => {
    if (disabled) return
    const c = pressedColors[variant]
    e.currentTarget.style.backgroundColor = c.bg
    e.currentTarget.style.color = c.color
    e.currentTarget.style.borderColor = c.border
  }

  const onMouseUp = (e) => {
    if (disabled) return
    const c = hoverColors[variant]
    e.currentTarget.style.backgroundColor = c.bg
    e.currentTarget.style.color = c.color
    e.currentTarget.style.borderColor = c.border
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      style={style}
      className={className}
      {...rest}
    >
      {children}
    </button>
  )
}
