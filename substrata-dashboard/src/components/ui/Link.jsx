// Link — exact from Figma Design Library node 2762:1059
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2762-1059
// Size S: Poppins Medium 12px, line-height 16px, color #537bff, 12×12 arrow icon, gap 4px
// Size M: 14px, line-height 24px

const ArrowIcon = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2 10L10 2M10 2H4M10 2V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

export default function Link({
  children,
  href = '#',
  size = 's',      // 's' | 'm'
  disabled = false,
  onClick,
  className = '',
}) {
  const textStyle = size === 'm'
    ? { fontSize: 14, lineHeight: '24px' }
    : { fontSize: 12, lineHeight: '16px' }

  const iconSize = size === 'm' ? 14 : 12

  return (
    <a
      href={disabled ? undefined : href}
      onClick={disabled ? undefined : onClick}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        fontFamily: 'Poppins, sans-serif',
        fontWeight: 500,
        color: disabled ? '#95a1b6' : '#537bff',
        textDecoration: 'none',
        cursor: disabled ? 'default' : 'pointer',
        whiteSpace: 'nowrap',
        ...textStyle,
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.textDecoration = 'underline' }}
      onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none' }}
    >
      {children}
      <ArrowIcon size={iconSize} />
    </a>
  )
}
