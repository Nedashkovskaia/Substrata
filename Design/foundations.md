# Design Foundations

*All values sourced directly from Figma variable definitions (Design Library file).
Token names match Figma exactly for reference.*

---

## Typography

**Font:** Poppins (single typeface across the entire product)


| Style            | Size | Line Height |
| ---------------- | ---- | ----------- |
| Display Large    | 72   | 104         |
| Display Medium   | 64   | 96          |
| Display Small    | 56   | 80          |
| Headline Large   | 48   | 72          |
| Headline Medium  | 40   | 60          |
| Headline Small   | 32   | 48          |
| Title Bold Large | 24   | 36          |
| Title Bold Medium| 16   | 28          |
| Title Bold Small | 14   | 24          |
| Title Large      | 24   | 36          |
| Title Medium     | 16   | 28          |
| Title Small      | 14   | 24          |
| Body Large       | 16   | 28          |
| Body Medium      | 14   | 24          |
| Body Small       | 12   | 20          |
| Label Large      | 14   | 24          |
| Label Medium     | 12   | 16          |
| Label Small      | 10   | 16          |


---

## Color

Two collections: **General** (raw palette) and **Semantic** (mapped tokens).
Always reference Semantic tokens in design work — not raw palette values directly.

### Semantic Roles


| Role              | Token                     | Resolves to | Hex             |
| ----------------- | ------------------------- | ----------- | --------------- |
| Primary           | `Primary/Primary`         | Brand-50    | `#ffb200`       |
| Secondary         | `Secondary/Secondary`     | Orange-50   | `#ff6325`       |
| Tertiary          | `Tertiary/Tertiary`       | Neutral-80  | `#18222f`       |
| Attention (error) | `Attention/Attention`     | Red-50      | `#f0384a`       |
| Success           | `Success/Success`         | Green-50    | `#10b981`       |
| Information       | `Information/Information` | Blue-50     | `#537bff`       |
| Accent            | `Accent/Accent`           | Purple-50   | `#5243fa`       |
| Indicate          | `Indicate/Indicate`       | Pink-50     | `#ee72a3`       |
| Background        | `Background/Background`   | Neutral-0   | `#ffffff`       |
| Surface           | `Surface/Surface`         | Neutral-0   | `#ffffff`       |
| Surface Variant   | `Surface/SurfaceVariant`  | Neutral-5   | `#f5f7fa`       |
| Inverse Surface   | `Inverse/InverseSurface`  | Neutral-80  | `#18222f`       |
| Outline           | `Outline/Outline`         | Neutral-20  | `#e3e7ed`       |
| Outline Active    | `Outline/OutlineActive`   | Brand-50    | `#ffb200`       |
| Link              | `Link/LinkEnabled`        | Blue-50     | `#537bff`       |
| Overlay           | `Overlay/Overlay`         | —           | `#030b1a` / 85% |


### On-Color Tokens (text/icons on top of semantic backgrounds)


| Background         | On-token                         | Hex                    |
| ------------------ | -------------------------------- | ---------------------- |
| Primary            | `Primary/OnPrimary`              | `#ffffff`              |
| Secondary          | `Secondary/OnSecondary`          | `#ffffff`              |
| Attention          | `Attention/OnAttention`          | `#ffffff`              |
| Success            | `Success/OnSuccess`              | `#ffffff`              |
| Information        | `Information/OnInformation`      | `#ffffff`              |
| Accent             | `Accent/OnAccent`                | `#ffffff`              |
| Surface            | `Surface/OnSurface`              | `#070b12` (Neutral-90) |
| Surface Variant    | `Surface/OnSurfaceVariant`       | `#646f87` (Neutral-50) |
| Surface Disabled   | `Surface/OnSurfaceDisabled`      | `#95a1b6` (Neutral-40) |
| Inverse Surface    | `Inverse/OnInverseSurface`       | `#ffffff`              |
| Background         | `Background/OnBackground`        | `#070b12` (Neutral-90) |
| Background Variant | `Background/OnBackgroundVariant` | `#44536a` (Neutral-60) |


### Container Tokens (light tinted backgrounds for semantic colors)


| Color       | Container                                             | On-Container                                             |
| ----------- | ----------------------------------------------------- | -------------------------------------------------------- |
| Primary     | `Primary/PrimaryContainer` → Brand-0 `#fffcf5`        | `Primary/OnPrimaryContainer` → Brand-70 `#ad6e00`        |
| Secondary   | `Secondary/SecondaryContainer` → Orange-0 `#fff7f5`   | `Secondary/OnSecondaryContainer` → Orange-70 `#da4207`   |
| Attention   | `Attention/AttentionContainer` → Red-0 `#fff5f6`      | `Attention/OnAttentionContainer` → Red-70 `#b40d1e`      |
| Success     | `Success/SuccessContainer` → Green-0 `#f6fefa`        | `Success/OnSuccessContainer` → Green-70 `#047857`        |
| Information | `Information/InformationContainer` → Blue-0 `#f5f7ff` | `Information/OnInformationContainer` → Blue-70 `#2244b3` |
| Accent      | `Accent/AccentContainer` → Purple-0 `#f6f5ff`         | `Accent/OnAccentContainer` → Purple-70 `#271ba4`         |
| Indicate    | `Indicate/IndicateContainer` → Pink-0 `#fdf1f6`       | `Indicate/OnIndicateContainer` → Pink-90 `#d21961`       |


### Overlay Tokens


| Token                    | Value                         |
| ------------------------ | ----------------------------- |
| `Overlay/Overlay`        | `#030b1a` / 85% (dark scrim)  |
| `Overlay/Overlay-light`  | `#ffffff` / 85% (light scrim) |
| `Overlay/Overlay-gray`   | Neutral-10 `#eef2f6`          |
| `Overlay/Overlay-yellow` | Brand-10 `#fff3d6`            |
| `Overlay/Overlay-orange` | Orange-10 `#fff0eb`           |
| `Overlay/Overlay-purple` | Purple-10 `#e8e5ff`           |
| `Overlay/Overlay-blue`   | Blue-10 `#e5ebff`             |
| `Overlay/Overlay-green`  | Green-10 `#d1fae5`            |
| `Overlay/Overlay-red`    | Red-10 `#ffe5e8`              |
| `Overlay/Overlay-pink`   | Pink-20 `#f6b6cf`             |


### Raw Palette (General collection — use via Semantic tokens, not directly)

**Brand (Yellow)**


| Step     | Hex       |
| -------- | --------- |
| Brand-0  | `#fffcf5` |
| Brand-10 | `#fff3d6` |
| Brand-20 | `#ffe3a3` |
| Brand-30 | `#ffd166` |
| Brand-40 | `#ffc642` |
| Brand-50 | `#ffb200` |
| Brand-60 | `#d68f00` |
| Brand-70 | `#ad6e00` |
| Brand-80 | `#7a4700` |
| Brand-90 | `#472a00` |


**Orange**


| Step      | Hex       |
| --------- | --------- |
| Orange-0  | `#fff7f5` |
| Orange-10 | `#fff0eb` |
| Orange-20 | `#ffded1` |
| Orange-30 | `#ffba9e` |
| Orange-40 | `#ff956b` |
| Orange-50 | `#ff6325` |
| Orange-60 | `#f54500` |
| Orange-70 | `#da4207` |
| Orange-80 | `#8a2700` |
| Orange-90 | `#471400` |


**Purple**


| Step      | Hex       |
| --------- | --------- |
| Purple-0  | `#f6f5ff` |
| Purple-10 | `#e8e5ff` |
| Purple-20 | `#d0ccff` |
| Purple-30 | `#b4adff` |
| Purple-40 | `#7b6ffd` |
| Purple-50 | `#5243fa` |
| Purple-60 | `#392bd2` |
| Purple-70 | `#271ba4` |
| Purple-80 | `#1b1372` |
| Purple-90 | `#100b41` |


**Blue**


| Step    | Hex       |
| ------- | --------- |
| Blue-0  | `#f5f7ff` |
| Blue-10 | `#e5ebff` |
| Blue-20 | `#ccd8ff` |
| Blue-30 | `#a3b9ff` |
| Blue-40 | `#7595ff` |
| Blue-50 | `#537bff` |
| Blue-60 | `#325ce6` |
| Blue-70 | `#2244b3` |
| Blue-80 | `#19307a` |
| Blue-90 | `#0e193c` |


**Green**


| Step     | Hex       |
| -------- | --------- |
| Green-0  | `#f6fefa` |
| Green-10 | `#d1fae5` |
| Green-20 | `#a7f3d0` |
| Green-30 | `#6ee7b7` |
| Green-40 | `#34d399` |
| Green-50 | `#10b981` |
| Green-60 | `#059669` |
| Green-70 | `#047857` |
| Green-80 | `#065f46` |
| Green-90 | `#022c22` |


**Red**


| Step   | Hex       |
| ------ | --------- |
| Red-0  | `#fff5f6` |
| Red-10 | `#ffe5e8` |
| Red-20 | `#ffc2c8` |
| Red-30 | `#fd919c` |
| Red-40 | `#f86372` |
| Red-50 | `#f0384a` |
| Red-60 | `#e41126` |
| Red-70 | `#b40d1e` |
| Red-80 | `#690811` |
| Red-90 | `#47050c` |


**Pink**


| Step    | Hex       |
| ------- | --------- |
| Pink-0  | `#fdf1f6` |
| Pink-10 | `#fad6e4` |
| Pink-20 | `#f6b6cf` |
| Pink-30 | `#f4a3c3` |
| Pink-40 | `#f189b2` |
| Pink-50 | `#ee72a3` |
| Pink-60 | `#eb5b94` |
| Pink-70 | `#e94485` |
| Pink-80 | `#e62973` |
| Pink-90 | `#d21961` |


**Neutral**


| Step       | Hex       |
| ---------- | --------- |
| Neutral-0  | `#ffffff` |
| Neutral-5  | `#f5f7fa` |
| Neutral-10 | `#eef2f6` |
| Neutral-20 | `#e3e7ed` |
| Neutral-30 | `#ced4df` |
| Neutral-40 | `#95a1b6` |
| Neutral-50 | `#646f87` |
| Neutral-60 | `#44536a` |
| Neutral-70 | `#293447` |
| Neutral-80 | `#18222f` |
| Neutral-90 | `#070b12` |


---

## Spacing

Token name format: `Size/Spacing/[n]`


| Token      | Value |
| ---------- | ----- |
| Spacing/1  | 0     |
| Spacing/2  | 4px   |
| Spacing/3  | 8px   |
| Spacing/4  | 12px  |
| Spacing/5  | 16px  |
| Spacing/6  | 20px  |
| Spacing/7  | 24px  |
| Spacing/8  | 32px  |
| Spacing/9  | 40px  |
| Spacing/10 | 48px  |
| Spacing/11 | 56px  |
| Spacing/12 | 64px  |
| Spacing/13 | 72px  |
| Spacing/14 | 80px  |
| Spacing/15 | 88px  |
| Spacing/16 | 96px  |


Padding uses the same scale: `Size/Padding/[n]`

---

## Corner Radius

Token name format: `Size/Corner radius/[n]`


| Token               | Value         |
| ------------------- | ------------- |
| Corner radius/1     | 0             |
| Corner radius/2     | 4px           |
| Corner radius/3     | 8px           |
| Corner radius/4     | 12px          |
| Corner radius/5     | 16px          |
| Corner radius/Round | 1000px (pill) |


---

## Logotype

- **Icon:** `//` mark, 32px — available normal and inverse
- **Logo:** Substrata wordmark, 32px — available normal and inverse

---

## Elevation

Effect styles registered in Figma as `Elevation/0` through `Elevation/4`.
Shadow base color: Neutral-50 `#646F87` (grey-blue, softer than black).

| Level | Style name | Shadows | Usage |
|---|---|---|---|
| 0 | `Elevation/0 — Flat` | None | Inline elements, flat surfaces |
| 1 | `Elevation/1 — Raised` | y:1 blur:2 10% + y:1 blur:3 16% | Cards, input fields, subtle lift |
| 2 | `Elevation/2 — Overlay` | y:2 blur:6 10% + y:4 blur:12 16% | Dropdowns, tooltips, popovers |
| 3 | `Elevation/3 — Modal` | y:4 blur:16 12% + y:12 blur:32 20% | Modals, drawers, side panels |
| 4 | `Elevation/4 — Floating` | y:8 blur:24 14% + y:20 blur:48 spread:-4 24% | Floating actions, notifications |

---

## Design Library Structure (Figma)

**File:** Design Library (`fOhyNIdIZtAuLOrZxj6f1u`)

Foundations covered:

- Palette, Typography, Visual Identity, Icons, Grid & Spacings, Elevation, Motion

Components (partially documented — see `/Design/components/`):

- Buttons, Fields, Tabs (and more to be mapped)

---

*Source: Figma Design Library file — variables extracted directly via Figma API*