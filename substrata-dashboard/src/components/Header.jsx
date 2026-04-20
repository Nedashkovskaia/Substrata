// Header — exact structure from Figma node 24741:90634
// search: 20px icon, inset 12.5% top, 8.33% right, 8.33% bottom, 12.5% left
// bell: 20px icon, inset 8.33% top/bottom, 12.5% left/right
// bell-dot: inset 8.33% top, 8.33% right, 62.5% bottom, 62.5% left (top-right quadrant)
// avatar: 40px, rounded-full, 4px padding button

import { useState, useEffect } from 'react'
import { color, elevation, radius, space } from '../tokens'
import Avatar from './ui/Avatar'
import * as api from '../api/client'

function IconButton({ children, onClick, ariaLabel }) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className="flex items-center shrink-0 transition-colors substrata-icon-btn"
      style={{
        padding: space[2],
        borderRadius: radius.sm,
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        transition: 'background 150ms ease-out',
      }}
      onMouseEnter={e => e.currentTarget.style.background = color.surfaceVariant}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export default function Header() {
  const [avatarUrl, setAvatarUrl] = useState('/icons/avatar-rachel.png')
  const [userName, setUserName]   = useState('Rachel Park')

  useEffect(() => {
    api.getMe()
      .then((u) => {
        if (u.avatar_url) setAvatarUrl(u.avatar_url)
        if (u.name)       setUserName(u.name)
      })
      .catch(() => {})
  }, [])

  return (
    <>
    <style>{`.substrata-icon-btn:focus-visible { outline: 2px solid ${color.link}; outline-offset: 2px; }`}</style>
    <div
      className="flex items-center justify-between shrink-0 z-10"
      style={{
        fontFamily: 'Poppins, sans-serif',
        background: color.surface,
        borderBottom: `1px solid ${color.outline}`,
        paddingLeft: space[8],
        paddingRight: space[8],
        height: 64,
        boxShadow: elevation[1],
      }}
    >
      {/* Title */}
      <p
        className="font-medium whitespace-nowrap"
        style={{ fontSize: 16, lineHeight: '28px', fontFamily: 'Poppins, sans-serif', color: color.onSurface }}
      >
        Dashboard
      </p>

      {/* Right side */}
      <div className="flex items-center shrink-0" style={{ gap: space[3] }}>

        {/* Search */}
        <IconButton ariaLabel="Search contacts, deals, and meetings">
          <div className="overflow-clip relative shrink-0" style={{ width: 20, height: 20 }}>
            <div className="absolute" style={{ top: '12.5%', right: '8.33%', bottom: '8.33%', left: '12.5%' }}>
              <img alt="" className="absolute block w-full h-full" src="/icons/search.svg" />
            </div>
          </div>
        </IconButton>

        {/* Bell */}
        <IconButton ariaLabel="Notifications">
          <div className="overflow-clip relative shrink-0" style={{ width: 20, height: 20 }}>
            <div className="absolute" style={{ top: '8.33%', right: '12.5%', bottom: '8.33%', left: '12.5%' }}>
              <img alt="" className="absolute block w-full h-full" src="/icons/bell.svg" />
            </div>
            {/* notification dot: top-right quadrant */}
            <div className="absolute" style={{ top: '8.33%', right: '8.33%', bottom: '62.5%', left: '62.5%' }}>
              <img alt="" className="absolute block w-full h-full" src="/icons/bell-dot.svg" />
            </div>
          </div>
        </IconButton>

        {/* Avatar button — with hover state */}
        <button
          type="button"
          aria-label="Open profile menu"
          style={{
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
            padding: space[2],
            borderRadius: radius.full,
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            transition: 'background 150ms ease-out',
          }}
          onMouseEnter={e => e.currentTarget.style.background = color.surfaceVariant}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <Avatar src={avatarUrl} name={userName} size="40px" type="No Border" />
        </button>

      </div>
    </div>
    </>
  )
}
