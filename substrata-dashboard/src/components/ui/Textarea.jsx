// Textarea — multiline input, min-height 80px (custom, no direct Figma source)
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2727-974
// Same styling as Input: border #e3e7ed, radius 8px, bg white
// States: default, focused (border #325ce6), error (border #e53935), disabled

import { useState } from 'react'
import Hint from './Hint'

export default function Textarea({
  label,
  placeholder = '',
  value,
  onChange,
  error,
  hint,
  disabled = false,
  rows = 3,
  className = '',
  id,
}) {
  const [focused, setFocused] = useState(false)

  const borderColor = error
    ? '#e53935'
    : focused
    ? '#537bff'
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

      <textarea
        id={inputId}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="bg-white rounded-[8px] outline-none text-[#070b12] placeholder-[#646f87] resize-y transition-colors duration-150"
        style={{
          fontFamily: 'Poppins, sans-serif',
          fontSize: 14,
          fontWeight: 400,
          lineHeight: '20px',
          minHeight: 80,
          border: `1px solid ${borderColor}`,
          padding: '10px 12px',
          opacity: disabled ? 0.5 : 1,
        }}
      />

      {(hint || error) && (
        <Hint variant={error ? 'error' : 'default'}>
          {error || hint}
        </Hint>
      )}
    </div>
  )
}
