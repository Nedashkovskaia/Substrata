// UIShowcase — renders every component with all variants for visual verification
// Import into App.jsx: import UIShowcase from './components/ui/UIShowcase'

import { useState } from 'react'
import Button from './Button'
import Link from './Link'
import Input from './Input'
import Textarea from './Textarea'
import RadioButton from './RadioButton'
import Checkbox from './Checkbox'
import Toggle from './Toggle'
import Tabs from './Tabs'
import Tooltip from './Tooltip'
import Tag from './Tag'
import Avatar from './Avatar'
import Modal from './Modal'
import Hint from './Hint'
import Divider from './Divider'
import Card from './Card'
import Select from './Select'

// Search icon for demo
const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M9.5 9.5L12.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
)

const StarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7 1L8.5 5H13L9.5 7.5L11 11.5L7 9L3 11.5L4.5 7.5L1 5H5.5L7 1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
  </svg>
)

// Exact Figma button icon path — filled flat chevron, viewBox 0 0 12 5.78083
// Leading = rotate -90° (points left), Trailing = rotate 90° + scaleX(-1) (points right)
// Transform centers the 12×5.78 shape in a 16×16 canvas
const DL_CHEVRON = "M5.12203 0.329896C5.62473 -0.109966 6.37534 -0.109966 6.87804 0.3299L11.7723 4.61244C12.0494 4.85489 12.0775 5.27607 11.8351 5.55316C11.5926 5.83025 11.1714 5.85833 10.8943 5.61587L6.00004 1.33333L1.10568 5.61587C0.828586 5.85833 0.407411 5.83025 0.164957 5.55316C-0.0774972 5.27607 -0.0494176 4.85489 0.227674 4.61244L5.12203 0.329896Z"

const DLChevronLeft = ({ color = 'currentColor', size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(8,8) rotate(-90) translate(-6,-2.890415)">
      <path fillRule="evenodd" clipRule="evenodd" d={DL_CHEVRON} fill={color} />
    </g>
  </svg>
)
const DLChevronRight = ({ color = 'currentColor', size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(8,8) rotate(90) scale(-1,1) translate(-6,-2.890415)">
      <path fillRule="evenodd" clipRule="evenodd" d={DL_CHEVRON} fill={color} />
    </g>
  </svg>
)

// Static button that renders a forced visual state (for the breakdown grid)
function StaticBtn({ variant, size, state, leading, trailing, text = true }) {
  const heights = { xs: 32, s: 40, m: 48 }
  const paddings = { xs: 8, s: 12, m: 16 }
  const iconSizes = { xs: 12, s: 14, m: 16 }
  const h = heights[size]
  const px = paddings[size]
  const iconSz = iconSizes[size]

  const colors = {
    default: {
      enabled:  { bg: '#18222f', color: '#ffffff',  border: 'transparent' },
      hovered:  { bg: '#293447', color: '#ffffff',  border: 'transparent' },
      pressed:  { bg: '#44536a', color: '#ffffff',  border: '#44536a' },
      disabled: { bg: '#eef2f6', color: '#95a1b6',  border: 'transparent' },
    },
    primary: {
      enabled:  { bg: '#ffb200', color: '#ffffff',  border: 'transparent' },
      hovered:  { bg: '#d68f00', color: '#ffffff',  border: 'transparent' },
      pressed:  { bg: '#ad6e00', color: '#ffffff',  border: 'transparent' },
      disabled: { bg: '#eef2f6', color: '#95a1b6',  border: 'transparent' },
    },
    secondary: {
      enabled:  { bg: '#ffffff', color: '#070b12',  border: '#e3e7ed' },
      hovered:  { bg: '#f5f7fa', color: '#070b12',  border: '#e3e7ed' },
      pressed:  { bg: '#eef2f6', color: '#070b12',  border: '#e3e7ed' },
      disabled: { bg: '#ffffff', color: '#95a1b6',  border: '#e3e7ed' },
    },
    error: {
      enabled:  { bg: '#f0384a', color: '#ffffff',  border: 'transparent' },
      hovered:  { bg: '#e41126', color: '#ffffff',  border: 'transparent' },
      pressed:  { bg: '#b40d1e', color: '#ffffff',  border: 'transparent' },
      disabled: { bg: '#eef2f6', color: '#95a1b6',  border: 'transparent' },
    },
  }

  const { bg, color, border } = colors[variant][state]
  const ChevL = () => (
    <svg width={iconSz} height={iconSz} viewBox="0 0 16 16" fill="none">
      <path d="M10 12L6 8L10 4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
  const ChevR = () => (
    <svg width={iconSz} height={iconSz} viewBox="0 0 16 16" fill="none">
      <path d="M6 4L10 8L6 12" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )

  return (
    <div style={{
      boxSizing: 'border-box',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      height: h,
      padding: `0 ${px}px`,
      borderRadius: 8,
      overflow: 'hidden',
      flexShrink: 0,
      whiteSpace: 'nowrap',
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 500,
      fontSize: size === 'xs' ? 12 : 14,
      backgroundColor: bg,
      color,
      border: `1px solid ${border}`,
    }}>
      {leading && <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}><ChevL /></span>}
      {text && <span>Button</span>}
      {trailing && <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}><ChevR /></span>}
    </div>
  )
}

// Full Figma-style button breakdown — grouped vertically by size
function ButtonGrid() {
  const sizes = [
    { key: 'xs', label: 'XS', px: '32 px', desc: 'Small Platform CTAs' },
    { key: 's',  label: 'S',  px: '40 px', desc: 'Normal Platform CTAs' },
    { key: 'm',  label: 'M',  px: '48 px', desc: 'Normal Platform CTAs' },
  ]
  const states    = ['enabled', 'hovered', 'pressed', 'disabled']
  const stateLabels = ['Enabled', 'Hovered', 'Pressed', 'Disabled']
  const rows = [
    { label: 'Filled',            leading: false, trailing: false, text: true  },
    { label: 'Leading icon',      leading: true,  trailing: false, text: true  },
    { label: 'Only leading icon', leading: true,  trailing: false, text: false },
    { label: 'Trailing icon',     leading: false, trailing: true,  text: true  },
    { label: 'Only trailing icon',leading: false, trailing: true,  text: false },
    { label: 'Both',              leading: true,  trailing: true,  text: true  },
  ]

  const labelW = 130  // row label column width
  const cellW  = 120  // each state cell width

  const T = ({ children, style: s }) => (
    <span style={{ fontFamily: 'Poppins, sans-serif', ...s }}>{children}</span>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
      {sizes.map((sz, si) => (
        <div key={sz.key}>
          {/* Size title */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 20 }}>
            <T style={{ fontSize: 13, fontWeight: 600, color: '#070b12' }}>{sz.label}</T>
            <T style={{ fontSize: 12, color: '#646f87' }}>{sz.px}</T>
            <T style={{ fontSize: 12, color: '#95a1b6' }}>·</T>
            <T style={{ fontSize: 12, color: '#537bff' }}>{sz.desc}</T>
          </div>

          {/* Filled block */}
          <div style={{
            background: 'white',
            border: '1px solid #e3e7ed',
            borderRadius: 12,
            overflow: 'hidden',
            marginBottom: 12,
          }}>
            {/* Filled header */}
            <div style={{
              padding: '10px 16px 10px 10px',
              borderBottom: '1px solid #e3e7ed',
              display: 'flex',
              alignItems: 'center',
              background: '#f5f7fa',
            }}>
              <div style={{ width: labelW, flexShrink: 0 }} />
              {stateLabels.map((sl) => (
                <div key={sl} style={{ width: cellW, flexShrink: 0 }}>
                  <T style={{ fontSize: 11, fontWeight: 500, color: '#646f87' }}>{sl}</T>
                </div>
              ))}
            </div>
            {/* Filled rows */}
            {rows.map((row, ri) => (
              <div
                key={row.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px 16px 10px 10px',
                  borderBottom: ri < rows.length - 1 ? '1px solid #f5f7fa' : 'none',
                }}
              >
                <div style={{ width: labelW, flexShrink: 0 }}>
                  <T style={{ fontSize: 11, color: '#95a1b6' }}>{row.label}</T>
                </div>
                {states.map((state) => (
                  <div key={state} style={{ width: cellW, flexShrink: 0 }}>
                    <StaticBtn variant="filled" size={sz.key} state={state} leading={row.leading} trailing={row.trailing} text={row.text} />
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Outlined block */}
          <div style={{
            background: 'white',
            border: '1px solid #e3e7ed',
            borderRadius: 12,
            overflow: 'hidden',
          }}>
            {/* Outlined header */}
            <div style={{
              padding: '10px 16px 10px 10px',
              borderBottom: '1px solid #e3e7ed',
              display: 'flex',
              alignItems: 'center',
              background: '#f5f7fa',
            }}>
              <div style={{ width: labelW, flexShrink: 0 }} />
              {stateLabels.map((sl) => (
                <div key={sl} style={{ width: cellW, flexShrink: 0 }}>
                  <T style={{ fontSize: 11, fontWeight: 500, color: '#646f87' }}>{sl}</T>
                </div>
              ))}
            </div>
            {/* Outlined rows */}
            {rows.map((row, ri) => (
              <div
                key={row.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px 16px 10px 10px',
                  borderBottom: ri < rows.length - 1 ? '1px solid #f5f7fa' : 'none',
                }}
              >
                <div style={{ width: labelW, flexShrink: 0 }}>
                  <T style={{ fontSize: 11, color: '#95a1b6' }}>{row.label}</T>
                </div>
                {states.map((state) => (
                  <div key={state} style={{ width: cellW, flexShrink: 0 }}>
                    <StaticBtn variant="outlined" size={sz.key} state={state} leading={row.leading} trailing={row.trailing} text={row.text} />
                  </div>
                ))}
              </div>
            ))}
          </div>

          {si < sizes.length - 1 && (
            <div style={{ borderBottom: '1px solid #e3e7ed', marginTop: 48 }} />
          )}
        </div>
      ))}
    </div>
  )
}

// Section wrapper
function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 48 }}>
      <h2 style={{
        fontFamily: 'Poppins, sans-serif',
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: '#646f87',
        marginBottom: 20,
      }}>
        {title}
      </h2>
      {children}
    </div>
  )
}

function Row({ children, gap = 12, wrap = true }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: wrap ? 'wrap' : 'nowrap', gap }}>
      {children}
    </div>
  )
}

export default function UIShowcase() {
  const [tab, setTab] = useState('overview')
  const [toggle1, setToggle1] = useState(false)
  const [toggle2, setToggle2] = useState(true)
  const [radio, setRadio] = useState('a')
  const [checked, setChecked] = useState(false)
  const [indeterminate, setIndeterminate] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [inputVal, setInputVal] = useState('')
  const [textareaVal, setTextareaVal] = useState('')
  const [selectVal, setSelectVal] = useState('')

  const demoTabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'details',  label: 'Details' },
    { id: 'history',  label: 'History' },
  ]

  const selectOptions = [
    { value: 'a', label: 'Option A' },
    { value: 'b', label: 'Option B' },
    { value: 'c', label: 'Option C' },
  ]

  return (
    <div
      style={{
        fontFamily: 'Poppins, sans-serif',
        background: '#f5f7fa',
        minHeight: '100vh',
        padding: '40px 48px',
      }}
    >
      <div style={{ maxWidth: 780, margin: '0 auto' }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, color: '#070b12', marginBottom: 8 }}>
          Substrata UI Library
        </h1>
        <p style={{ fontSize: 14, color: '#646f87', marginBottom: 48 }}>
          Visual showcase of all components from the Figma Design Library
        </p>

        {/* ── BUTTON ── */}
        <Section title="Button">
          <ButtonGrid />
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── LINK ── */}
        <Section title="Link">
          <Row gap={24}>
            <Link href="#" size="s">Small link</Link>
            <Link href="#" size="m">Medium link</Link>
            <Link href="#" size="s" disabled>Disabled</Link>
          </Row>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── INPUT ── */}
        <Section title="Input">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Input
              label="Email"
              placeholder="you@example.com"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              hint="We'll never share your email."
            />
            <Input
              label="Search"
              placeholder="Search..."
              leadingIcon={<SearchIcon />}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
            <Input
              label="With error"
              placeholder="Invalid value"
              value="bad@"
              error="Please enter a valid email address."
            />
            <Input
              label="Disabled"
              placeholder="Disabled input"
              disabled
              value=""
            />
          </div>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── TEXTAREA ── */}
        <Section title="Textarea">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Textarea
              label="Notes"
              placeholder="Write something..."
              value={textareaVal}
              onChange={(e) => setTextareaVal(e.target.value)}
              hint="Max 500 characters"
            />
            <Textarea
              label="With error"
              placeholder="Invalid..."
              error="This field is required."
            />
          </div>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── SELECT ── */}
        <Section title="Select">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Select
              label="Category"
              options={selectOptions}
              value={selectVal}
              onChange={(e) => setSelectVal(e.target.value)}
              placeholder="Choose category"
              hint="Pick one option"
            />
            <Select
              label="Disabled"
              options={selectOptions}
              disabled
              placeholder="Disabled select"
            />
          </div>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── RADIO BUTTON ── */}
        <Section title="RadioButton">
          <Row gap={20}>
            <RadioButton label="Option A" checked={radio === 'a'} onChange={() => setRadio('a')} />
            <RadioButton label="Option B" checked={radio === 'b'} onChange={() => setRadio('b')} />
            <RadioButton label="Option C" checked={radio === 'c'} onChange={() => setRadio('c')} />
            <RadioButton label="Disabled" checked={false} disabled />
            <RadioButton label="Disabled checked" checked={true} disabled />
          </Row>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── CHECKBOX ── */}
        <Section title="Checkbox">
          <Row gap={20}>
            <Checkbox
              label="Unchecked"
              checked={false}
            />
            <Checkbox
              label="Checked"
              checked={checked}
              onChange={() => setChecked(!checked)}
            />
            <Checkbox
              label="Indeterminate"
              checked={false}
              indeterminate={indeterminate}
              onChange={() => setIndeterminate(!indeterminate)}
            />
            <Checkbox label="Disabled" checked={false} disabled />
            <Checkbox label="Disabled checked" checked={true} disabled />
          </Row>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── TOGGLE ── */}
        <Section title="Toggle">
          <Row gap={24}>
            <Toggle checked={toggle1} onChange={() => setToggle1(!toggle1)} label="Notifications" />
            <Toggle checked={toggle2} onChange={() => setToggle2(!toggle2)} label="Auto-join" />
            <Toggle checked={false} disabled label="Disabled off" />
            <Toggle checked={true} disabled label="Disabled on" />
          </Row>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── TABS ── */}
        <Section title="Tabs">
          <Tabs
            tabs={demoTabs}
            activeTab={tab}
            onChange={setTab}
          />
          <div style={{ marginTop: 12, fontSize: 12, color: '#646f87' }}>
            Active: <strong style={{ color: '#070b12' }}>{tab}</strong>
          </div>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── TOOLTIP ── */}
        <Section title="Tooltip">
          <Row gap={40}>
            <Tooltip label="This appears on the right" position="right">
              <Button variant="outlined" size="s">Hover me (right)</Button>
            </Tooltip>
            <Tooltip label="This appears on top" position="top">
              <Button variant="outlined" size="s">Hover me (top)</Button>
            </Tooltip>
            <Tooltip label="This appears below" position="bottom">
              <Button variant="outlined" size="s">Hover me (bottom)</Button>
            </Tooltip>
            <Tooltip label="This appears on the left" position="left">
              <Button variant="outlined" size="s">Hover me (left)</Button>
            </Tooltip>
          </Row>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── TAG ── */}
        <Section title="Tag">
          {/* Light BG */}
          <div style={{ marginBottom: 8 }}>
            <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: 11, color: '#95a1b6', display: 'block', marginBottom: 8 }}>Light BG</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Row gap={8}>
                {['default','error','danger','warning','neutral','accent','prospect','success'].map(state => (
                  <Tag key={state} size="xs" style="light" state={state}>Tag Name</Tag>
                ))}
              </Row>
              <Row gap={8}>
                {['default','error','danger','warning','neutral','accent','prospect','success'].map(state => (
                  <Tag key={state} size="s" style="light" state={state}>Tag Name</Tag>
                ))}
              </Row>
            </div>
          </div>
          <div style={{ height: 16 }} />
          {/* Bright BG */}
          <div>
            <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: 11, color: '#95a1b6', display: 'block', marginBottom: 8 }}>Bright BG</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Row gap={8}>
                {['default','error','danger','warning','neutral','accent','prospect','success'].map(state => (
                  <Tag key={state} size="xs" style="bright" state={state}>Tag Name</Tag>
                ))}
              </Row>
              <Row gap={8}>
                {['default','error','danger','warning','neutral','accent','prospect','success'].map(state => (
                  <Tag key={state} size="s" style="bright" state={state}>Tag Name</Tag>
                ))}
              </Row>
            </div>
          </div>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── AVATAR ── */}
        <Section title="Avatar">
          <Row gap={16} wrap={false}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Avatar src="/icons/avatar.png" name="Rachel K" size="64px" type="No Border" online />
              <span style={{ fontSize: 10, color: '#646f87' }}>64px · No Border</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Avatar src="/icons/avatar.png" name="Rachel K" size="48px" type="Image with Border" />
              <span style={{ fontSize: 10, color: '#646f87' }}>48px · Image with Border</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Avatar name="Rachel Kim" size="48px" type="Initials" online />
              <span style={{ fontSize: 10, color: '#646f87' }}>48px · Initials</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Avatar size="40px" type="Icon" />
              <span style={{ fontSize: 10, color: '#646f87' }}>40px · Icon</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Avatar name="Alex B" size="32px" type="Initials" />
              <span style={{ fontSize: 10, color: '#646f87' }}>32px · Initials</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Avatar src="/icons/avatar.png" name="Sam W" size="24px" type="No Border" />
              <span style={{ fontSize: 10, color: '#646f87' }}>24px · No Border</span>
            </div>
          </Row>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── HINT ── */}
        <Section title="Hint">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Hint variant="filled">Default helper text — provides context or guidance.</Hint>
            <Hint variant="error">Error — something went wrong. Please fix and try again.</Hint>
            <Hint variant="success">Success — your changes have been saved.</Hint>
          </div>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── DIVIDER ── */}
        <Section title="Divider">
          <div style={{ background: 'white', padding: 20, borderRadius: 8, border: '1px solid #e3e7ed' }}>
            <p style={{ fontSize: 14, color: '#646f87', marginBottom: 16 }}>Content above</p>
            <Divider />
            <p style={{ fontSize: 14, color: '#646f87', marginTop: 16 }}>Content below</p>
          </div>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── CARD ── */}
        <Section title="Card">
          <Row gap={16} wrap={false}>
            <Card style={{ padding: 20, flex: 1 }}>
              <p style={{ fontSize: 14, color: '#070b12', fontWeight: 500 }}>Default Card (sm radius)</p>
              <p style={{ fontSize: 12, color: '#646f87', marginTop: 4 }}>radius="sm", no shadow</p>
            </Card>
            <Card radius="md" shadow style={{ padding: 20, flex: 1 }}>
              <p style={{ fontSize: 14, color: '#070b12', fontWeight: 500 }}>Card with shadow</p>
              <p style={{ fontSize: 12, color: '#646f87', marginTop: 4 }}>radius="md", shadow</p>
            </Card>
            <Card radius="lg" shadow style={{ padding: 20, flex: 1 }}>
              <p style={{ fontSize: 14, color: '#070b12', fontWeight: 500 }}>Large radius</p>
              <p style={{ fontSize: 12, color: '#646f87', marginTop: 4 }}>radius="lg", shadow</p>
            </Card>
          </Row>
        </Section>

        <Divider />
        <div style={{ height: 40 }} />

        {/* ── MODAL ── */}
        <Section title="Modal">
          <Button variant="filled" size="s" onClick={() => setModalOpen(true)}>
            Open Modal
          </Button>
          <Modal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            title="Confirm Action"
            footer={
              <>
                <Button variant="outlined" size="s" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button variant="filled" size="s" onClick={() => setModalOpen(false)}>Confirm</Button>
              </>
            }
          >
            <p style={{ fontSize: 14, color: '#646f87', lineHeight: '20px' }}>
              This is the modal body content. It supports scrolling for long content,
              and clicking outside or pressing Escape closes it.
            </p>
            <div style={{ marginTop: 16 }}>
              <Input label="Enter name" placeholder="John Doe" />
            </div>
          </Modal>
        </Section>

        <div style={{ height: 64 }} />
        <p style={{ fontSize: 11, color: '#646f87', textAlign: 'center' }}>
          Substrata UI Library — all 16 components from the Figma Design Library
        </p>
        <div style={{ height: 40 }} />
      </div>
    </div>
  )
}
