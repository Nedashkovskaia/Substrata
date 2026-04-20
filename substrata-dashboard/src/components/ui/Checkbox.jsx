// Checkbox — from Figma Design Library check-box component
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2674-10630
// 16×16px square, radius 4px, border #646f87 default
// Checked: bg #325ce6, white checkmark
// Indeterminate: bg #325ce6, white dash
// Optional label (Poppins Regular 14px)

const CheckIcon = () => (
  <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const IndeterminateIcon = () => (
  <svg width="8" height="2" viewBox="0 0 8 2" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 1H7" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
)

export default function Checkbox({
  label,
  checked = false,
  indeterminate = false,
  onChange,
  disabled = false,
  className = '',
}) {
  const isActive = checked || indeterminate

  return (
    <label
      className={`inline-flex items-center cursor-pointer select-none transition-opacity duration-150 ${disabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
      style={{ gap: 8 }}
    >
      <div className="relative shrink-0" style={{ width: 16, height: 16 }}>
        <input
          type="checkbox"
          checked={checked}
          onChange={disabled ? undefined : onChange}
          disabled={disabled}
          className="sr-only"
        />
        {/* Box */}
        <div
          className="absolute inset-0 rounded-[4px] flex items-center justify-center transition-colors duration-150"
          style={{
            border: isActive ? 'none' : '1.5px solid #646f87',
            backgroundColor: isActive ? '#537bff' : 'white',
          }}
        >
          {indeterminate ? (
            <IndeterminateIcon />
          ) : checked ? (
            <CheckIcon />
          ) : null}
        </div>
      </div>

      {label && (
        <span
          className="text-[#070b12]"
          style={{ fontFamily: 'Poppins, sans-serif', fontSize: 14, fontWeight: 400, lineHeight: '20px' }}
        >
          {label}
        </span>
      )}
    </label>
  )
}
