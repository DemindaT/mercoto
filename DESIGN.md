---
name: Mercoto Core
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#414755'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#717786'
  outline-variant: '#c1c6d7'
  surface-tint: '#005bc1'
  primary: '#0058bc'
  on-primary: '#ffffff'
  primary-container: '#0070eb'
  on-primary-container: '#fefcff'
  inverse-primary: '#adc6ff'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#595c5e'
  on-tertiary: '#ffffff'
  tertiary-container: '#727577'
  on-tertiary-container: '#fbfdff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a41'
  on-primary-fixed-variant: '#004493'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#e0e3e5'
  tertiary-fixed-dim: '#c4c7c9'
  on-tertiary-fixed: '#191c1e'
  on-tertiary-fixed-variant: '#444749'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
  unit-xs: 4px
  unit-sm: 8px
  unit-md: 16px
  unit-lg: 24px
  unit-xl: 48px
---

## Brand & Style
The design system for Mercoto is built upon a foundation of precision engineering and premium automotive care. The aesthetic is **Minimalist-Professional**, emphasizing clarity, technical excellence, and high-end service. It balances the industrial nature of automotive maintenance with the sophisticated cleanliness of a modern technology platform.

The target audience consists of discerning vehicle owners who value transparency and meticulous attention to detail. The UI should evoke a sense of reliability and effortless performance. To achieve this, the design system utilizes expansive white space, a light-filled palette, and a refined "Modern Corporate" aesthetic that mimics the clinical perfection of a high-end detailing studio.

## Colors
The color strategy revolves around **Circuit Blue** (#007AFF), a high-vibrancy primary hue that signals performance and innovation. It is paired with **Deep Asphalt** (#0F172A) for typography and structural elements to ensure grounded authority. 

The neutral palette is biased toward cool greys, maintaining a "clean-room" atmosphere. Backgrounds should primarily utilize pure white or the tertiary **Fog** (#F8FAFC) to separate content blocks without adding visual weight. Success and warning states should remain muted and secondary to the primary brand blue to maintain the premium, calm aesthetic.

## Typography
This design system uses **Plus Jakarta Sans** exclusively to maintain a cohesive, modern, and slightly geometric appearance. The typeface’s open counters and friendly curves provide a welcoming yet technical feel.

Headlines should utilize tighter letter-spacing and heavier weights to project confidence. Body copy is set with generous line heights to ensure maximum legibility during service browsing. Label styles are frequently used for technical specifications and data points, appearing in medium or semi-bold weights for quick scannability.

## Layout & Spacing
The layout follows a **Fixed-Width Grid** on desktop (12 columns) and a fluid layout on mobile (4 columns). The spacing philosophy is based on an 8px base unit, ensuring mathematical harmony across all components.

Internal card padding should be generous (typically `unit-lg`) to reflect the "premium" nature of the brand; avoiding cramped layouts is essential. Use `unit-xl` for section vertical spacing to allow the design to breathe.

## Elevation & Depth
Depth is created using **Tonal Layers** and ultra-soft **Ambient Shadows**. Surfaces should not look "heavy." Instead of high-contrast shadows, use subtle 1px borders in a light grey-blue tint (#E2E8F0) combined with a soft, diffused shadow (0px 4px 20px rgba(0, 0, 0, 0.04)).

Interactive elements like cards should utilize a "lift" effect on hover—slightly increasing the shadow spread and shifting 2px upward—to provide tactile feedback without breaking the minimalist aesthetic.

## Shapes
In alignment with the request for rounded-eight corners, the system adopts a **Rounded** shape language. This creates a contemporary, approachable feel that mimics the aerodynamic curves of modern vehicles. 

Large containers and cards use `rounded-lg` (16px/1rem), while primary buttons and input fields use the base `rounded` (8px/0.5rem). This hierarchy of roundedness helps distinguish between structural layout elements and interactive components.

## Components
- **Buttons:** Primary buttons use a solid Circuit Blue background with white text. Secondary buttons use a subtle light blue tint background with Circuit Blue text. All buttons have a height of 48px for a substantial, premium feel.
- **Cards:** White backgrounds with a 1px border (#E2E8F0). No heavy shadows. Information is organized with clear headline/body hierarchy.
- **Input Fields:** 8px rounded corners with a 1px #CBD5E1 border. On focus, the border transitions to Circuit Blue with a 2px outer glow.
- **Chips/Badges:** Used for vehicle status (e.g., "In Progress," "Completed"). These feature highly rounded corners (pill-shaped) and utilize pastel versions of status colors to avoid clashing with the brand blue.
- **Lists:** Clean, border-bottom separation only. Use icons from a consistent, thin-stroke library to represent automotive parts or services.
- **Service Indicators:** Specialized progress bars or radial gauges should use the primary brand blue to show service completion percentages.