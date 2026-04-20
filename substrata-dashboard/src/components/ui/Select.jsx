// Select/Dropdown — styled select input (custom, no direct Figma source)
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2582-14923
// Same dimensions as Input: h-40, border #e3e7ed, radius 8px
// Trailing chevron icon
// States: default, focused (border #325ce6), error (border #e53935), disabled

import { useState } from 'react'
import Hint from './Hint'

const ChevronDownIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 5L7 9L11 5" stroke="#646f87" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

export default function Select({
  label,
  options = [],
  value,
  onChange,
  placeholder = 'Select an option',
  error,
  hint,
  disabled = false,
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

      <div
        className="relative flex items-center bg-white rounded-[8px] transition-colors duration-150"
        style={{
          height: 40,
          border: `1px solid ${borderColor}`,
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <select
          id={inputId}
          value={value}
          onChange={onChange}
          disabled={disabled}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full h-full bg-transparent outline-none appearance-none cursor-pointer"
          style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: 14,
            fontWeight: 400,
            lineHeight: '20px',
            color: value ? '#070b12' : '#646f87',
            paddingLeft: 12,
            paddingRight: 36,
            paddingTop: 0,
            paddingBottom: 0,
            border: 'none',
          }}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}
          {options.map((opt) => {
            const optValue = typeof opt === 'object' ? opt.value : opt
            const optLabel = typeof opt === 'object' ? opt.label : opt
            return (
              <option key={optValue} value={optValue}>
                {optLabel}
              </option>
            )
          })}
        </select>

        {/* Chevron icon — pointer-events-none so clicks pass through to select */}
        <span
          className="absolute right-[10px] top-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center"
          style={{ width: 16, height: 16 }}
        >
          <ChevronDownIcon />
        </span>
      </div>

      {(hint || error) && (
        <Hint variant={error ? 'error' : 'default'}>
          {error || hint}
        </Hint>
      )}
    </div>
  )
}
