// Tabs — from Figma Design Library node 2641:9805
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2641-9805
// Container: bg white, border #e3e7ed, radius 8px, padding 4px, gap 8px
// Active: bg #18222f, text white, radius 4px, h-24px, px-8px
// Inactive: bg white, text #070b12, radius 4px
// Text: Poppins Medium 12px

export default function Tabs({
  tabs = [],
  activeTab,
  onChange,
  className = '',
}) {
  return (
    <div
      className={`inline-flex items-center bg-white border border-[#e3e7ed] rounded-[8px] ${className}`}
      style={{ padding: 4, gap: 4 }}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab
        return (
          <button
            key={tab.id}
            onClick={() => onChange && onChange(tab.id)}
            className="transition-colors duration-150 cursor-pointer rounded-[4px] whitespace-nowrap"
            style={{
              height: 24,
              paddingLeft: 8,
              paddingRight: 8,
              fontFamily: 'Poppins, sans-serif',
              fontSize: 12,
              fontWeight: 500,
              lineHeight: '16px',
              backgroundColor: isActive ? '#18222f' : 'transparent',
              color: isActive ? 'white' : '#070b12',
              border: 'none',
              outline: 'none',
            }}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
