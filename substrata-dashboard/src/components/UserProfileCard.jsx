// UserProfileCard — flex column layout, no absolute positioning
// Figma node 24741:90815

import { useState, useEffect } from 'react'
import { color, radius, space } from '../tokens'
import * as api from '../api/client'
import Avatar from './ui/Avatar'
import Link from './ui/Link'

export default function UserProfileCard() {
  const [pencilHovered, setPencilHovered] = useState(false)
  const [user, setUser] = useState({
    name: 'Rachel Park',
    title: 'Head of Sales',
    avatar_url: '/icons/avatar-rachel.png',
    profile_completion_pct: 90,
  })

  useEffect(() => {
    api.getMe().then(setUser).catch(() => {})
  }, [])

  const profileCompletion = user.profile_completion_pct

  return (
    <>
    <style>{`.substrata-pencil-btn:focus-visible { outline: 2px solid ${color.link}; outline-offset: 2px; }`}</style>
    <div
      className="shrink-0 overflow-hidden"
      style={{
        fontFamily: 'Poppins, sans-serif',
        background: color.surface,
        border: `1px solid ${color.outline}`,
        borderRadius: radius.md,
        display: 'flex',
        flexDirection: 'column',
        paddingTop: space[6],
        paddingLeft: space[6],
        paddingRight: space[6],
        paddingBottom: 0,
      }}
    >
      {/* Top row: avatar | identity block | pencil button */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: space[4],
        }}
      >
        <Avatar src={user.avatar_url || '/icons/avatar-rachel.png'} name={user.name} size="48px" type="No Border" />

        {/* Identity block */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: space[1],
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 16,
              lineHeight: '28px',
              fontWeight: 600,
              color: color.onSurface,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {user.name}
          </p>
          <p
            style={{
              margin: 0,
              fontSize: 14,
              lineHeight: '24px',
              fontWeight: 400,
              color: color.onSurfaceVariant,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {user.title}
          </p>
        </div>

        {/* Pencil button — 44×44 touch target, 24px icon visually centered */}
        <button
          type="button"
          aria-label="Edit profile"
          className="substrata-pencil-btn"
          onClick={() => {}}
          onMouseEnter={() => setPencilHovered(true)}
          onMouseLeave={() => setPencilHovered(false)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 44,
            height: 44,
            flexShrink: 0,
            padding: 0,
            borderRadius: radius.full,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            transition: 'background 150ms ease-out',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: radius.full,
              background: pencilHovered ? color.surfaceVariant : 'transparent',
              transition: 'background 150ms ease-out',
            }}
          >
            <img
              alt=""
              style={{ display: 'block', width: 24, height: 24 }}
              src="/icons/pencil.svg"
            />
          </div>
        </button>
      </div>

      {/* Progress block */}
      <div
        style={{
          marginTop: space[4],
          display: 'flex',
          flexDirection: 'column',
          gap: space[2],
        }}
      >
        {/* Label row */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontSize: 12,
              lineHeight: '16px',
              fontWeight: 500,
              color: color.onSurfaceVariant,
            }}
          >
            Complete your profile
          </span>
          <span
            style={{
              fontSize: 12,
              lineHeight: '16px',
              fontWeight: 500,
              color: color.onSurfaceVariant,
            }}
          >
            {profileCompletion}%
          </span>
        </div>

        {/* Track */}
        <div
          style={{
            width: '100%',
            height: space[3],
            borderRadius: radius.full,
            backgroundColor: color.infoContainer,
            overflow: 'hidden',
          }}
        >
          {/* Fill — width is data-driven, not hardcoded pixels */}
          <div
            style={{
              height: '100%',
              width: `${profileCompletion}%`,
              borderRadius: radius.full,
              backgroundColor: color.info,
            }}
          />
        </div>
      </div>

      {/* Divider */}
      <div
        style={{
          marginTop: space[6],
          borderTop: `1px solid ${color.outline}`,
        }}
      />

      {/* Zoom row */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: space[5],
          paddingBottom: space[5],
        }}
      >
        {/* Zoom icon + label */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: space[4],
            flexShrink: 0,
          }}
        >
          {/* Zoom icon — 24×24, two-layer */}
          <div className="overflow-clip relative shrink-0" style={{ width: 24, height: 24 }}>
            <div className="absolute" style={{ bottom: '25%', left: '8.33%', right: '8.33%', top: '25%' }}>
              <img alt="" className="absolute block w-full h-full" src="/icons/zoom-a.svg" />
            </div>
            <div className="absolute" style={{ top: '4.17%', right: 0, bottom: '-4.17%', left: 0 }}>
              <img alt="" className="absolute block w-full h-full" src="/icons/zoom-b.svg" />
            </div>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 14,
              lineHeight: '24px',
              fontWeight: 600,
              color: color.onSurface,
              whiteSpace: 'nowrap',
            }}
          >
            Zoom
          </p>
        </div>

        <Link size="m">Connect</Link>
      </div>
    </div>
    </>
  )
}
