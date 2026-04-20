// RadioButton — from Figma Design Library radio-button component
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2674-10630
// 16×16px circle, border #646f87 default, fill #325ce6 when selected
// Optional label (Poppins Regular 14px)

export default function RadioButton({
  label,
  checked = false,
  onChange,
  disabled = false,
  value,
  name,
  className = '',
}) {
  return (
    <label
      className={`inline-flex items-center cursor-pointer select-none transition-opacity duration-150 ${disabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
      style={{ gap: 8 }}
    >
      <div className="relative shrink-0" style={{ width: 16, height: 16 }}>
        <input
          type="radio"
          checked={checked}
          onChange={disabled ? undefined : onChange}
          value={value}
          name={name}
          disabled={disabled}
          className="sr-only"
        />
        {/* Outer circle */}
        <div
          className="absolute inset-0 rounded-full transition-colors duration-150"
          style={{
            border: `1.5px solid ${checked ? '#537bff' : '#646f87'}`,
            backgroundColor: 'white',
          }}
        />
        {/* Inner fill dot when checked */}
        {checked && (
          <div
            className="absolute rounded-full bg-[#537bff]"
            style={{
              top: '50%',
              left: '50%',
              width: 8,
              height: 8,
              transform: 'translate(-50%, -50%)',
            }}
          />
        )}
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
