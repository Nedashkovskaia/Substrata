// Official sidebar component — faithful copy of Figma node 3091:709077
// Hover state: Design Library node 2782:10711
// Active: filled icon only, no bg. Hover: bg onBackgroundVariant + tooltip

import { color, radius } from '../tokens'

function Tooltip({ label }) {
  return (
    <div
      className="absolute z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
      style={{ left: 'calc(100% + 20px)', top: '50%', transform: 'translateY(-50%)' }}
    >
      <div
        className="relative whitespace-nowrap"
        style={{
          background: color.inverseSurface,
          border: `1px solid ${color.onBackgroundVariant}`,
          borderRadius: radius.sm,
          padding: '12px 16px',
        }}
      >
        <p style={{ fontSize: 12, lineHeight: '20px', fontFamily: 'Poppins, sans-serif', fontWeight: 400, color: color.onInverseSurface }}>
          {label}
        </p>
        {/* Left-pointing arrow — outer (border) + inner (fill) */}
        <div className="absolute" style={{ left: -8, top: '50%', transform: 'translateY(-50%)' }}>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            transform: 'translateY(-50%)',
            width: 0, height: 0,
            borderTop: '8px solid transparent',
            borderBottom: '8px solid transparent',
            borderRight: `8px solid ${color.onBackgroundVariant}`,
          }} />
          <div style={{
            position: 'absolute',
            top: '50%',
            left: 2,
            transform: 'translateY(-50%)',
            width: 0, height: 0,
            borderTop: '7px solid transparent',
            borderBottom: '7px solid transparent',
            borderRight: `7px solid ${color.inverseSurface}`,
          }} />
        </div>
      </div>
    </div>
  )
}

function NavItem({ src, srcActive, inset, label, active = false }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className="group relative flex items-center shrink-0 transition-colors substrata-nav-item"
      style={{
        padding: 8,
        borderRadius: radius.full,
        border: 'none',
        cursor: 'pointer',
        background: 'transparent',
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = color.onBackgroundVariant }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
    >
      <div className="overflow-clip relative shrink-0" style={{ width: 24, height: 24 }}>
        <div className="absolute" style={inset}>
          <img
            alt=""
            className="absolute block max-w-none w-full h-full"
            src={active && srcActive ? srcActive : src}
          />
        </div>
      </div>
      <Tooltip label={label} />
    </button>
  )
}

export default function Sidebar() {
  return (
    <>
    <style>{`.substrata-nav-item:focus-visible { outline: 2px solid ${color.link}; outline-offset: 2px; }`}</style>
    <div
      className="flex flex-col items-center relative shrink-0"
      style={{
        width: 72,
        height: '100%',
        background: color.onSurface,
        gap: 40,
        paddingTop: 16,
        paddingBottom: 32,
        paddingLeft: 16,
        paddingRight: 16,
      }}
    >
      {/* Logo */}
      <div className="flex items-center shrink-0" style={{ padding: 8, borderRadius: radius.full }}>
        <div className="overflow-clip relative shrink-0" style={{ width: 24, height: 24 }}>
          <div className="absolute" style={{ top: '16.67%', right: '8.33%', bottom: '16.67%', left: '8.33%' }}>
            <img alt="" className="absolute block max-w-none w-full h-full" src="/icons/nav-logo.svg" />
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="flex flex-col items-center flex-1 min-h-0 min-w-0" style={{ gap: 16 }}>
        <NavItem
          src="/icons/nav-home.svg"
          srcActive="/icons/nav-home-filled.svg"
          inset={{ top: '8.34%', right: '8.33%', bottom: '8.33%', left: '8.33%' }}
          label="Dashboard"
          active
        />
        <NavItem
          src="/icons/nav-relationships.svg"
          inset={{ inset: '8.33%' }}
          label="Relationships"
        />
        <NavItem
          src="/icons/nav-meetings.svg"
          inset={{ top: '20.83%', right: '8.33%', bottom: '20.83%', left: '8.33%' }}
          label="Meetings"
        />
        <NavItem
          src="/icons/nav-performance.svg"
          inset={{ inset: '8.33%' }}
          label="Performance"
        />
        <NavItem
          src="/icons/nav-team.svg"
          inset={{ top: '8.33%', right: '8.33%', bottom: '12.5%', left: '8.33%' }}
          label="Team"
        />
        <NavItem
          src="/icons/nav-apps.svg"
          inset={{ inset: '8.33%' }}
          label="Apps"
        />
        <NavItem
          src="/icons/nav-settings.svg"
          inset={{ inset: '8.33%' }}
          label="Settings"
        />
      </div>

      {/* Extra nav */}
      <div className="flex flex-col items-start shrink-0" style={{ gap: 16 }}>
        <NavItem
          src="/icons/nav-fire.svg"
          inset={{ top: '8.33%', right: '14.58%', bottom: '8.33%', left: '12.5%' }}
          label="Live Feed"
        />
        <NavItem
          src="/icons/nav-compass.svg"
          inset={{ top: '8.62%', right: '8.06%', bottom: '8.06%', left: '8.62%' }}
          label="Quick Guide"
        />
      </div>

      {/* Support */}
      <div className="flex flex-col items-center shrink-0" style={{ gap: 16 }}>
        <div className="flex items-center justify-center shrink-0 w-full" style={{ height: 32 }}>
          <p
            className="font-medium text-center flex-1 min-w-0"
            style={{ fontSize: 12, color: color.onInverseSurface }}
          >
            Ver. -.-.-
          </p>
        </div>

        {/* Help — has dot indicator */}
        <div
          className="group relative flex items-center shrink-0 cursor-pointer transition-colors"
          style={{ padding: 8, borderRadius: radius.full }}
          onMouseEnter={e => e.currentTarget.style.background = color.onBackgroundVariant}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <div className="overflow-clip relative shrink-0" style={{ width: 24, height: 24 }}>
            <div className="absolute" style={{ top: '12.5%', right: '8.33%', bottom: '14.58%', left: '8.33%' }}>
              <img alt="" className="absolute block max-w-none w-full h-full" src="/icons/nav-help.svg" />
            </div>
          </div>
          <div className="absolute" style={{ left: 27, top: 8, width: 5, height: 5 }}>
            <img alt="" className="absolute block max-w-none w-full h-full" src="/icons/nav-dot.svg" />
          </div>
          <Tooltip label="Help" />
        </div>
      </div>
    </div>
    </>
  )
}
