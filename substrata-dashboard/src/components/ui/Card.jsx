// Card — base container used throughout the dashboard (custom, no direct Figma source)
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u
// bg-white border border-[#e3e7ed] rounded-[8px] or rounded-[12px]
// Optional shadow

const radiusMap = {
  sm:  8,
  md:  12,
  lg:  16,
  full: 1000,
}

export default function Card({
  children,
  radius = 'sm',
  shadow = false,
  className = '',
  style = {},
  onClick,
}) {
  return (
    <div
      className={`bg-white border border-[#e3e7ed] ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={{
        borderRadius: radiusMap[radius] ?? radiusMap.sm,
        boxShadow: shadow ? '0px 4px 12px 0px rgba(0,0,0,0.07)' : undefined,
        fontFamily: 'Poppins, sans-serif',
        ...style,
      }}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
