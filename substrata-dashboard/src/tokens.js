// Substrata design tokens
// Source of truth: /Design/foundations.md
// Always import from here — never hardcode hex values in components

// ─── Semantic roles ────────────────────────────────────────────────────────────

export const color = {
  // Brand
  primary:   '#ffb200',   // Primary/Primary — Brand-50
  secondary: '#ff6325',   // Secondary/Secondary — Orange-50
  attention: '#f0384a',   // Attention/Attention — Red-50
  success:   '#10b981',   // Success/Success — Green-50
  info:      '#537bff',   // Information/Information — Blue-50
  accent:    '#5243fa',   // Accent/Accent — Purple-50
  indicate:  '#ee72a3',   // Indicate/Indicate — Pink-50

  // Surfaces
  background:      '#ffffff',   // Background/Background — Neutral-0
  surface:         '#ffffff',   // Surface/Surface — Neutral-0
  surfaceVariant:  '#f5f7fa',   // Surface/SurfaceVariant — Neutral-5
  inverseSurface:  '#18222f',   // Inverse/InverseSurface — Neutral-80

  // Text / icons on surfaces
  onSurface:          '#070b12',   // Surface/OnSurface — Neutral-90
  onSurfaceVariant:   '#646f87',   // Surface/OnSurfaceVariant — Neutral-50
  onSurfaceDisabled:  '#95a1b6',   // Surface/OnSurfaceDisabled — Neutral-40
  onBackground:       '#070b12',   // Background/OnBackground — Neutral-90
  onBackgroundVariant:'#44536a',   // Background/OnBackgroundVariant — Neutral-60
  onInverseSurface:   '#ffffff',   // Inverse/OnInverseSurface

  // Outline
  outline:       '#e3e7ed',   // Outline/Outline — Neutral-20
  outlineActive: '#ffb200',   // Outline/OutlineActive — Brand-50

  // Link
  link: '#537bff',   // Link/LinkEnabled — Blue-50

  // Overlay
  overlay: 'rgba(3, 11, 26, 0.85)',   // Overlay/Overlay
  overlayYellow: '#fff3d6',            // Overlay/Overlay-yellow — Brand-10

  // On semantic backgrounds
  onSuccess:   '#ffffff',   // Success/OnSuccess — text/icons on Success/Success background
  onAttention: '#ffffff',   // Attention/OnAttention — text/icons on Attention/Attention background

  // Containers (tinted semantic backgrounds)
  primaryContainer:          '#fffcf5',   // Primary/PrimaryContainer — Brand-0
  onPrimaryContainer:        '#ad6e00',   // Primary/OnPrimaryContainer — Brand-70
  secondaryContainer:        '#fff7f5',   // Secondary/SecondaryContainer — Orange-0
  onSecondaryContainer:      '#da4207',   // Secondary/OnSecondaryContainer — Orange-70
  attentionContainer:        '#fff5f6',   // Attention/AttentionContainer — Red-0
  onAttentionContainer:      '#b40d1e',   // Attention/OnAttentionContainer — Red-70
  successContainer:          '#f6fefa',   // Success/SuccessContainer — Green-0
  onSuccessContainer:        '#047857',   // Success/OnSuccessContainer — Green-70
  infoContainer:             '#f5f7ff',   // Information/InformationContainer — Blue-0
  onInfoContainer:           '#2244b3',   // Information/OnInformationContainer — Blue-70
  accentContainer:           '#f6f5ff',   // Accent/AccentContainer — Purple-0
  onAccentContainer:         '#271ba4',   // Accent/OnAccentContainer — Purple-70
}

// ─── Raw palette (use only when no semantic token fits) ────────────────────────

export const palette = {
  neutral: {
    0:  '#ffffff',
    5:  '#f5f7fa',
    10: '#eef2f6',
    20: '#e3e7ed',
    30: '#ced4df',
    40: '#95a1b6',
    50: '#646f87',
    60: '#44536a',
    70: '#293447',
    80: '#18222f',
    90: '#070b12',
  },
  brand:  { 0:'#fffcf5', 10:'#fff3d6', 20:'#ffe3a3', 30:'#ffd166', 40:'#ffc642', 50:'#ffb200', 60:'#d68f00', 70:'#ad6e00', 80:'#7a4700', 90:'#472a00' },
  orange: { 0:'#fff7f5', 10:'#fff0eb', 20:'#ffded1', 30:'#ffba9e', 40:'#ff956b', 50:'#ff6325', 60:'#f54500', 70:'#da4207', 80:'#8a2700', 90:'#471400' },
  blue:   { 0:'#f5f7ff', 10:'#e5ebff', 20:'#ccd8ff', 30:'#a3b9ff', 40:'#7595ff', 50:'#537bff', 60:'#325ce6', 70:'#2244b3', 80:'#19307a', 90:'#0e193c' },
  green:  { 0:'#f6fefa', 10:'#d1fae5', 20:'#a7f3d0', 30:'#6ee7b7', 40:'#34d399', 50:'#10b981', 60:'#059669', 70:'#047857', 80:'#065f46', 90:'#022c22' },
  red:    { 0:'#fff5f6', 10:'#ffe5e8', 20:'#ffc2c8', 30:'#fd919c', 40:'#f86372', 50:'#f0384a', 60:'#e41126', 70:'#b40d1e', 80:'#690811', 90:'#47050c' },
  purple: { 0:'#f6f5ff', 10:'#e8e5ff', 20:'#d0ccff', 30:'#b4adff', 40:'#7b6ffd', 50:'#5243fa', 60:'#392bd2', 70:'#271ba4', 80:'#1b1372', 90:'#100b41' },
  pink:   { 0:'#fdf1f6', 10:'#fad6e4', 20:'#f6b6cf', 30:'#f4a3c3', 40:'#f189b2', 50:'#ee72a3', 60:'#eb5b94', 70:'#e94485', 80:'#e62973', 90:'#d21961' },
}

// ─── Elevation (shadow base color: Neutral-50 #646f87) ────────────────────────

export const elevation = {
  0: 'none',
  1: '0px 1px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)',
  2: '0px 2px 6px rgba(100,111,135,0.10), 0px 4px 12px rgba(100,111,135,0.16)',
  3: '0px 4px 16px rgba(100,111,135,0.12), 0px 12px 32px rgba(100,111,135,0.20)',
  4: '0px 8px 24px rgba(100,111,135,0.14), 0px 20px 48px rgba(100,111,135,0.24)',
}

// ─── Corner radius ─────────────────────────────────────────────────────────────

export const radius = {
  none:  0,
  xs:    4,    // Corner radius/2
  sm:    8,    // Corner radius/3
  md:    12,   // Corner radius/4
  lg:    16,   // Corner radius/5
  full:  1000, // Corner radius/Round — pill
}

// ─── Spacing scale ─────────────────────────────────────────────────────────────

export const space = {
  1: 0,
  2: 4,
  3: 8,
  4: 12,
  5: 16,
  6: 20,
  7: 24,
  8: 32,
  9: 40,
  10: 48,
  11: 56,
  12: 64,
  13: 72,
  14: 80,
  15: 88,
  16: 96,
}
