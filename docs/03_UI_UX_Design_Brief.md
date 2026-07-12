# TransitOps — UI/UX Design Brief

---

## 1. Overall Aesthetic Direction

**Style**: Modern SaaS Dashboard — clean, professional, data-dense yet breathable.

The design draws from the wireframe references: a structured layout with a persistent dark sidebar, a light content area, and amber/orange accent for primary actions. The goal is a **fleet management tool that feels trustworthy and efficient** — not playful, not overly corporate.

| Attribute | Direction |
|---|---|
| Tone | Professional, operational, trustworthy |
| Density | Medium — data-rich tables but with generous spacing |
| Mood | Clean, structured, purposeful |
| Inspiration | Linear, Vercel Dashboard, Retool, FleetIO, Samsara |

---

## 2. Color Palette

### 2.1 Core Palette

| Token | Hex | Usage |
|---|---|---|
| **Primary (Amber)** | `#F59E0B` | Primary buttons, active sidebar highlight, CTAs |
| **Primary Hover** | `#D97706` | Button hover states |
| **Primary Light** | `#FEF3C7` | Primary background tints, selected row |
| **Background** | `#FFFFFF` | Main content area |
| **Surface** | `#F9FAFB` | Card backgrounds, table headers, filter bars |
| **Sidebar** | `#1E293B` (Slate 800) | Sidebar background |
| **Sidebar Text** | `#E2E8F0` (Slate 200) | Sidebar nav text |
| **Sidebar Active** | `#F59E0B` left border + `rgba(245,158,11,0.1)` bg | Active nav item |
| **Text Primary** | `#111827` (Gray 900) | Headings, body text |
| **Text Secondary** | `#6B7280` (Gray 500) | Labels, helper text, secondary info |
| **Text Muted** | `#9CA3AF` (Gray 400) | Placeholders, disabled text |
| **Border** | `#E5E7EB` (Gray 200) | Card borders, dividers, table rows |
| **Border Focus** | `#F59E0B` | Input focus ring (amber) |

### 2.2 Status Colors

| Status | Badge BG | Badge Text | Usage |
|---|---|---|---|
| **Available / Active** | `#16A34A` (Green 600) | White | Vehicle/Driver Available |
| **On Trip / Dispatched** | `#2563EB` (Blue 600) | White | Active trip, driver on trip |
| **In Shop / Maintenance** | `#F97316` (Orange 500) | White | Vehicle in maintenance |
| **Retired / Cancelled** | `#DC2626` (Red 600) | White | Retired vehicle, cancelled trip |
| **Off Duty** | `#6B7280` (Gray 500) | White | Driver off duty |
| **Suspended** | `#F97316` (Orange 500) | White | Suspended driver |
| **Draft** | `#6B7280` (Gray 500) | White | Draft trip |
| **Completed** | `#16A34A` (Green 600) | White | Completed trip/maintenance |

### 2.3 Semantic Colors

| Token | Hex | Usage |
|---|---|---|
| **Success** | `#16A34A` | Toast success, form success |
| **Warning** | `#F59E0B` | Warning alerts, expiring licenses |
| **Error** | `#DC2626` | Form errors, validation failures, destructive actions |
| **Info** | `#2563EB` | Informational toasts, help text |

### 2.4 KPI Card Border Accents

Each KPI card has a **thin colored top border** to differentiate categories:

| KPI Category | Top Border Color |
|---|---|
| Vehicles | Blue `#2563EB` |
| Trips | Green `#16A34A` |
| Drivers | Amber `#F59E0B` |
| Utilization / Finance | Orange `#F97316` |

---

## 3. Typography

### 3.1 Font Stack

| Usage | Font | Fallback |
|---|---|---|
| **Primary** | `Inter` (Google Fonts) | `system-ui, -apple-system, sans-serif` |
| **Monospace** (IDs, codes) | `JetBrains Mono` | `Consolas, monospace` |

### 3.2 Type Scale

| Element | Size | Weight | Line Height | Tracking |
|---|---|---|---|---|
| Page Title (h1) | `24px` / `1.5rem` | 700 (Bold) | 1.3 | `-0.02em` |
| Section Title (h2) | `18px` / `1.125rem` | 600 (Semibold) | 1.4 | `-0.01em` |
| Card Title (h3) | `14px` / `0.875rem` | 600 (Semibold) | 1.4 | `0` |
| KPI Value | `28px` / `1.75rem` | 700 (Bold) | 1.2 | `-0.02em` |
| KPI Label | `11px` / `0.6875rem` | 600 (Semibold) | 1.4 | `0.05em` (uppercase) |
| Body Text | `14px` / `0.875rem` | 400 (Regular) | 1.5 | `0` |
| Table Header | `12px` / `0.75rem` | 600 (Semibold) | 1.4 | `0.04em` (uppercase) |
| Table Cell | `14px` / `0.875rem` | 400 (Regular) | 1.5 | `0` |
| Button Text | `14px` / `0.875rem` | 500 (Medium) | 1 | `0` |
| Input Text | `14px` / `0.875rem` | 400 (Regular) | 1.5 | `0` |
| Label | `13px` / `0.8125rem` | 500 (Medium) | 1.4 | `0` |
| Badge Text | `12px` / `0.75rem` | 600 (Semibold) | 1 | `0` |
| Caption / Helper | `12px` / `0.75rem` | 400 (Regular) | 1.4 | `0` |

---

## 4. Component Styles

### 4.1 Buttons

| Variant | Background | Text | Border | Border Radius | Padding |
|---|---|---|---|---|---|
| **Primary** | `#F59E0B` (Amber) | White | None | `8px` | `10px 20px` |
| **Primary Hover** | `#D97706` | White | None | `8px` | — |
| **Secondary** | White | `#374151` | `1px solid #E5E7EB` | `8px` | `10px 20px` |
| **Destructive** | `#DC2626` | White | None | `8px` | `10px 20px` |
| **Ghost** | Transparent | `#6B7280` | None | `8px` | `10px 20px` |
| **Disabled** | `#E5E7EB` | `#9CA3AF` | None | `8px` | — |

**States**: All buttons have `transition: all 150ms ease`. Hover scales up subtly (`transform: scale(1.02)`). Focus shows amber ring.

### 4.2 Cards

| Property | Value |
|---|---|
| Background | White (`#FFFFFF`) |
| Border | `1px solid #E5E7EB` |
| Border Radius | `12px` |
| Padding | `20px 24px` |
| Shadow | `0 1px 3px rgba(0,0,0,0.05)` |
| Hover shadow (if interactive) | `0 4px 12px rgba(0,0,0,0.08)` |

**KPI Cards**: Include a `3px` colored top border (see KPI Card Border Accents above). KPI value is large bold, label is small uppercase, muted color.

### 4.3 Tables

| Property | Value |
|---|---|
| Header BG | `#F9FAFB` |
| Header Text | `#6B7280`, uppercase, 12px, semibold |
| Row Border | `1px solid #F3F4F6` (very subtle) |
| Row Hover | `#FFFBEB` (amber-50 tint) |
| Cell Padding | `12px 16px` |
| Alternating rows | Not used (clean single-color) |

### 4.4 Inputs & Form Fields

| Property | Value |
|---|---|
| Height | `40px` |
| Border | `1px solid #D1D5DB` |
| Border Radius | `8px` |
| Focus Border | `#F59E0B` (amber) |
| Focus Ring | `0 0 0 3px rgba(245,158,11,0.15)` |
| Padding | `8px 12px` |
| Background | White |
| Placeholder color | `#9CA3AF` |
| Error border | `#DC2626` |
| Error message | `#DC2626`, 12px, below input |

### 4.5 Status Badges

| Property | Value |
|---|---|
| Border Radius | `9999px` (fully rounded pill) |
| Padding | `4px 12px` |
| Font Size | `12px` |
| Font Weight | 600 |
| Text Transform | Capitalize |

### 4.6 Sidebar

| Property | Value |
|---|---|
| Width | `240px` (expanded), `72px` (collapsed) |
| Background | `#1E293B` (Slate 800) |
| Logo area | Top padding `24px`, brand text in white |
| Nav item height | `40px` |
| Nav item padding | `8px 16px` |
| Active indicator | `3px` amber left border + `rgba(245,158,11,0.1)` bg |
| Hover | `rgba(255,255,255,0.05)` bg |
| Font | `14px`, 400 weight, `#CBD5E1` |
| Active font | `14px`, 500 weight, `#F59E0B` |

### 4.7 Modals / Dialogs

| Property | Value |
|---|---|
| Overlay | `rgba(0,0,0,0.5)` |
| Container | White, `border-radius: 16px`, `max-width: 520px` |
| Padding | `24px` |
| Shadow | `0 20px 60px rgba(0,0,0,0.15)` |
| Animation | Scale up from 0.95 + fade in, 200ms ease-out |
| Close button | Top-right X icon |

### 4.8 Toasts / Notifications

| Property | Value |
|---|---|
| Library | `sonner` |
| Position | Top-right |
| Duration | 4 seconds |
| Variants | Success (green), Error (red), Info (blue), Warning (amber) |

---

## 5. Dark Mode / Light Mode

| Aspect | Decision |
|---|---|
| **Default** | Light Mode |
| **Dark Mode** | Bonus feature — implement using `next-themes` + Tailwind `dark:` classes |
| **Toggle** | Moon/Sun icon in the top bar near the avatar |
| **Sidebar** | Stays dark in both modes (already dark by default) |

### Dark Mode Overrides (if implemented)

| Token | Light | Dark |
|---|---|---|
| Background | `#FFFFFF` | `#0F172A` (Slate 900) |
| Surface | `#F9FAFB` | `#1E293B` (Slate 800) |
| Text Primary | `#111827` | `#F1F5F9` (Slate 100) |
| Text Secondary | `#6B7280` | `#94A3B8` (Slate 400) |
| Border | `#E5E7EB` | `#334155` (Slate 700) |
| Card BG | `#FFFFFF` | `#1E293B` |

---

## 6. Inspiration & Design References

| Reference | What to Take From It |
|---|---|
| **Linear** | Clean layout, muted color usage, smooth transitions |
| **Vercel Dashboard** | Card-based KPIs, clean tables, minimal chrome |
| **Retool / Internal Tools** | Data-dense tables, filter bars, form-heavy pages |
| **FleetIO / Samsara** | Domain-specific: fleet cards, status badges, lifecycle steppers |
| **shadcn/ui Blocks** | Sidebar layout, data tables, form patterns |

---

## 7. Key UI Patterns

### 7.1 Page Layout Pattern

Every page inside the dashboard shell follows this structure:

```
┌─────────────────────────────────────────────────────┐
│  PageHeader: Title + Description + Action Buttons   │
├─────────────────────────────────────────────────────┤
│  FilterBar: Dropdowns + Search (optional)           │
├─────────────────────────────────────────────────────┤
│  Content Area:                                      │
│    • Data Table (full width)                        │
│    • Two-column layout (form + list)                │
│    • KPI cards + Charts                             │
└─────────────────────────────────────────────────────┘
```

### 7.2 Two-Column Layout (Trips, Maintenance)

```
┌──────────────────┬──────────────────────────────┐
│  Form Panel      │  Live Data Panel             │
│  (40% width)     │  (60% width)                 │
│                  │                              │
│  Input fields    │  Card list / Table           │
│  Validation      │  Real-time updates           │
│  Action buttons  │  Status badges               │
└──────────────────┴──────────────────────────────┘
```

### 7.3 Filter Bar Pattern

```
┌─────────────────────────────────────────────────────┐
│ [Type ▾ All] [Status ▾ All] [Search reg. no...]    │
│                                        [+ Add ...]  │
└─────────────────────────────────────────────────────┘
```

### 7.4 Status Badge System

Consistent across all pages — pill-shaped, color-coded, always using the same semantic colors defined in §2.2.

### 7.5 Trip Lifecycle Stepper

Horizontal stepper component showing: `Draft` → `Dispatched` → `Completed` / `Cancelled`

- Completed steps: Green circle with check
- Current step: Blue filled circle
- Future steps: Gray outlined circle
- Cancelled: Red circle with X (branches off)

---

## 8. Accessibility Considerations

| Requirement | Implementation |
|---|---|
| **Color Contrast** | All text meets WCAG AA (4.5:1 for normal text, 3:1 for large text). Status badge text on colored background is white for maximum contrast |
| **Focus Indicators** | All interactive elements have visible focus rings (amber `3px` ring) |
| **Keyboard Navigation** | Full tab navigation for forms, tables, sidebar, modals |
| **Screen Reader** | Proper `aria-labels` on icon-only buttons, `role="status"` on KPI cards, `aria-live="polite"` on toast container |
| **Font Size** | Minimum body size `14px`; no text below `11px` (KPI labels only) |
| **Form Labels** | Every input has an associated `<label>` — no floating labels without accessible fallback |
| **Error Announcements** | Form validation errors are announced via `aria-describedby` linked to error message |
| **Table Headers** | Proper `<th scope="col">` for all table headers |
| **Skip Navigation** | "Skip to main content" link (hidden until focused) |
| **Status Badge** | Not color-only — includes text label always |
| **Loading States** | `aria-busy="true"` on loading sections, screen reader announces "Loading data" |
| **Motion** | Respects `prefers-reduced-motion` — disables animations when set |

---

## 9. Responsive Behavior

| Breakpoint | Layout Changes |
|---|---|
| **≥1280px (Desktop)** | Full sidebar (240px) + main content |
| **768–1279px (Tablet)** | Collapsed sidebar (72px, icons only) + main content expands |
| **<768px (Mobile)** | Sidebar hidden → hamburger menu; two-column layouts stack vertically; tables become scrollable horizontally |

### Component-Level Responsive Rules

| Component | Desktop | Tablet | Mobile |
|---|---|---|---|
| Sidebar | Full 240px | Icon-only 72px | Hidden (hamburger) |
| KPI Cards | Horizontal row (7 cards) | 2 rows (4+3) | Single column stack |
| Data Tables | Full columns | Horizontal scroll | Horizontal scroll |
| Two-column (Trips) | Side by side | Side by side (narrower) | Stacked (form on top) |
| Filter Bar | Inline row | Inline row | Stacked vertically |
| Modals | Centered overlay | Centered overlay | Full-screen bottom sheet |
| Charts | Side by side | Stacked | Stacked, full width |

---

## 10. Micro-Animations & Transitions

| Element | Animation | Duration | Easing |
|---|---|---|---|
| Page transitions | Fade in + slight slide up | `200ms` | `ease-out` |
| Sidebar hover | Background fade | `150ms` | `ease` |
| Button hover | Scale 1.02 + color shift | `150ms` | `ease` |
| Modal open | Scale 0.95→1 + fade in | `200ms` | `ease-out` |
| Modal close | Scale 1→0.95 + fade out | `150ms` | `ease-in` |
| Toast enter | Slide in from right | `300ms` | `spring` |
| Toast exit | Slide out to right + fade | `200ms` | `ease-in` |
| Status badge change | Color morph | `300ms` | `ease` |
| KPI card number | Count-up animation on load | `800ms` | `ease-out` |
| Table row enter | Fade in row by row (stagger 50ms) | `200ms` | `ease` |
| Skeleton shimmer | Left-to-right gradient pulse | `1.5s` | `linear, infinite` |

---

## 11. Login Page — Special Design

The login page has a unique split-screen layout distinct from the dashboard shell:

```
┌──────────────────────┬──────────────────────────────┐
│                      │                              │
│   DARK BRANDED       │   WHITE LOGIN FORM           │
│   PANEL (40%)        │   PANEL (60%)                │
│                      │                              │
│   🟧 Logo           │   "Sign in to your account"  │
│   TransitOps         │   Email input                │
│   Tagline            │   Password input             │
│                      │   Role dropdown              │
│   One login,         │   [✓ Remember me]  Forgot?   │
│   four roles:        │   [     Sign In     ]        │
│   • Fleet Manager    │                              │
│   • Dispatcher       │   Role → Access mapping      │
│   • Safety Officer   │                              │
│   • Financial Analyst│                              │
│                      │                              │
│   Footer: © 2026     │                              │
└──────────────────────┴──────────────────────────────┘
```

- Left panel: Deep dark slate (`#1E293B`) with white text
- Right panel: Pure white with generous form spacing
- Sign In button: Full-width amber (`#F59E0B`)
- On mobile: Left panel hidden, only form visible
