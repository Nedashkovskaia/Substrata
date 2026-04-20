// Badge/Tag — from Figma Design Library (deprecated — use Tag.jsx instead)
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u — component "tag" in 🟡 Design Library
// Inline pill: rounded-full, text 12px Poppins Medium
// Variants: default, primary, success, error, dark
// Optional: dot indicator prefix, close/remove button

const CloseIcon = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
)

const variantStyles = {
  default: { backgroundColor: '#f5f7fa', color: '#646f87' },
  primary: { backgroundColor: '#e5ebff', color: '#537bff' },
  success: { backgroundColor: '#d1fae5', color: '#065f46' },
  error:   { backgroundColor: '#fee2e2', color: '#b91c1c' },
  dark:    { backgroundColor: '#18222f', color: 'white' },
}

export default function Badge({
  children,
  variant = 'default',
  dot = false,
  onRemove,
  className = '',
}) {
  const styles = variantStyles[variant] ?? variantStyles.default

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${className}`}
      style={{
        fontFamily: 'Poppins, sans-serif',
        fontSize: 12,
        fontWeight: 500,
        lineHeight: '16px',
        paddingLeft: 8,
        paddingRight: onRemove ? 4 : 8,
        paddingTop: 2,
        paddingBottom: 2,
        gap: 4,
        ...styles,
      }}
    >
      {dot && (
        <span
          className="shrink-0 rounded-full"
          style={{
            width: 6,
            height: 6,
            backgroundColor: styles.color,
          }}
        />
      )}
      <span>{children}</span>
      {onRemove && (
        <button
          onClick={onRemove}
          className="shrink-0 flex items-center justify-center rounded-full hover:opacity-70 transition-opacity duration-150 cursor-pointer"
          style={{ width: 14, height: 14, border: 'none', background: 'none', color: 'inherit', padding: 2 }}
        >
          <CloseIcon />
        </button>
      )}
    </span>
  )
}
