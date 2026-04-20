// Input — from Figma Design Library "fields" component_set
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2582-14923
// h-40, border #e3e7ed, radius 8px, bg white
// States: default, focused (border #325ce6), error (border #e53935), disabled
// Optional: label above, hint/error below, leadingIcon, trailingIcon

import { useState } from 'react'
import Hint from './Hint'

export default function Input({
  label,
  placeholder = '',
  value,
  onChange,
  onKeyDown,
  leadingIcon,
  trailingIcon,
  error,
  hint,
  valid = false,
  disabled = false,
  type = 'text',
  className = '',
  id,
}) {
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)

  const borderColor = error
    ? '#e53935'
    : focused
    ? '#537bff'
    : valid
    ? '#10b981'
    : hovered
    ? '#b0bccf'
    : '#e3e7ed'

  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <div className={`flex flex-col ${className}`} style={{ gap: 4 }}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-[#070b12] font-medium"
          style={{ fontFamily: 'Poppins, sans-serif', fontSize: 12, lineHeight: '16px' }}
        >
          {label}
        </label>
      )}

      <div
        className="flex items-center bg-white rounded-[8px] transition-colors duration-150"
        style={{
          height: 40,
          border: `1px solid ${borderColor}`,
          paddingLeft: leadingIcon ? 8 : 12,
          paddingRight: trailingIcon ? 8 : 12,
          gap: 8,
          opacity: disabled ? 0.5 : 1,
          cursor: disabled ? 'not-allowed' : 'text',
        }}
        onMouseEnter={() => { if (!disabled) setHovered(true) }}
        onMouseLeave={() => setHovered(false)}
      >
        {leadingIcon && (
          <span className="shrink-0 flex items-center justify-center text-[#646f87]" style={{ width: 16, height: 16 }}>
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={onKeyDown}
          className="flex-1 min-w-0 bg-transparent outline-none text-[#070b12] placeholder-[#646f87]"
          style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: 14,
            fontWeight: 400,
            lineHeight: '20px',
          }}
        />
        {trailingIcon && (
          <span className="shrink-0 flex items-center justify-center text-[#646f87]" style={{ width: 16, height: 16 }}>
            {trailingIcon}
          </span>
        )}
      </div>

      {(hint || error) && (
        <Hint variant={error ? 'error' : 'default'}>
          {error || hint}
        </Hint>
      )}
    </div>
  )
}
