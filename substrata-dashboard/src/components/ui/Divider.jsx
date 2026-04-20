// Divider — simple horizontal rule (custom, no direct Figma source)
// Figma: https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u
// border-t border-[#e3e7ed]

export default function Divider({ className = '' }) {
  return (
    <hr
      className={`border-0 border-t border-[#e3e7ed] ${className}`}
      style={{ margin: 0 }}
    />
  )
}
