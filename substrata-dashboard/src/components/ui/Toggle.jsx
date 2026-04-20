// Toggle/Switch — from Figma Design Library
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=1-4
// 36×20px pill, off: bg #646f87, on: bg #10b981 (green)
// thumb: 16×16px, bg #f5f7fa, rounded-full, 2px padding

export default function Toggle({
  checked = false,
  onChange,
  label,
  disabled = false,
  className = '',
}) {
  return (
    <label
      className={`inline-flex items-center select-none transition-opacity duration-150 ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
      style={{ gap: 8 }}
    >
      <div
        onClick={disabled ? undefined : onChange}
        className="flex items-center rounded-[1000px] shrink-0 transition-colors duration-150"
        style={{
          width: 36,
          height: 20,
          padding: 2,
          backgroundColor: checked ? '#10b981' : '#646f87',
          justifyContent: checked ? 'flex-end' : 'flex-start',
        }}
        role="switch"
        aria-checked={checked}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (!disabled && (e.key === ' ' || e.key === 'Enter')) {
            e.preventDefault()
            onChange && onChange(e)
          }
        }}
      >
        <div
          className="bg-[#f5f7fa] rounded-[1000px] shrink-0 transition-all duration-150"
          style={{ width: 16, height: 16 }}
        />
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
