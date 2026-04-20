// Hint / Helper text — from Figma base-hint component
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u — component "hint" in 🟡 Design Library
// Variants: default (#646f87), error (#e53935), success (#065f46)

const variantColors = {
  default: '#646f87',
  error:   '#e53935',
  success: '#065f46',
}

export default function Hint({ children, variant = 'default', className = '' }) {
  return (
    <p
      className={`text-[12px] leading-[16px] ${className}`}
      style={{
        fontFamily: 'Poppins, sans-serif',
        fontWeight: 400,
        color: variantColors[variant] ?? variantColors.default,
      }}
    >
      {children}
    </p>
  )
}
