// Modal — from Figma Design Library
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2739-10130
// Overlay: bg black/50, fixed inset-0
// Dialog: bg white, rounded-12px, padding 24px, shadow-lg, max-w-lg w-full centered
// Header: title (Poppins SemiBold 18px) + close button (×)
// Body: scrollable content area
// Footer: optional action buttons

import { useEffect } from 'react'

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2 2L14 14M14 2L2 14" stroke="#646f87" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
)

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  className = '',
}) {
  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose && onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose && onClose()
      }}
    >
      <div
        className={`bg-white relative flex flex-col w-full ${className}`}
        style={{
          maxWidth: 512,
          borderRadius: 12,
          padding: 24,
          boxShadow: '0px 20px 60px rgba(0,0,0,0.15)',
          maxHeight: '90vh',
          fontFamily: 'Poppins, sans-serif',
          margin: '0 16px',
        }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {/* Header */}
        {(title || onClose) && (
          <div className="flex items-center justify-between shrink-0" style={{ marginBottom: 16, gap: 8 }}>
            {title && (
              <h2
                className="text-[#070b12] font-semibold"
                style={{ fontSize: 18, lineHeight: '26px', fontFamily: 'Poppins, sans-serif' }}
              >
                {title}
              </h2>
            )}
            {onClose && (
              <button
                onClick={onClose}
                className="shrink-0 flex items-center justify-center rounded-[6px] hover:bg-[#f5f7fa] transition-colors duration-150 cursor-pointer"
                style={{ width: 28, height: 28, border: 'none', background: 'transparent', marginLeft: 'auto' }}
                aria-label="Close"
              >
                <CloseIcon />
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div
          className="flex-1 overflow-y-auto text-[#070b12]"
          style={{ fontSize: 14, lineHeight: '20px', fontFamily: 'Poppins, sans-serif' }}
        >
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div
            className="flex items-center justify-end shrink-0"
            style={{ marginTop: 24, gap: 8 }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
