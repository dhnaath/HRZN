# Sphere 360° Design System · version 1
Source of truth for shared visual primitives across HRZN and MRDN, while preserving the existing application implementations.

- `tokens/foundation.css`: common scales, neutral palette, geometry, typography, focus and motion; HRZN professional preset, MRDN personal preset, dark and reduced-motion variants.
- `materials/surfaces.css`: opt-in solid asymmetric launcher card.
- `accessibility/preferences.css`: visible keyboard focus and low-motion affordances.
- `adapters/react.css`: React HRZN / MRDN Life & Learning, maps native CSS custom properties and material state.
- `adapters/native.css`: native MRDN, maps existing desktop tokens while retaining configured blur and material choices.
- `fonts/`: licensed Inter font shared by both build systems.

The source is imported by React entry and inlined by native MRDN standalone builder. Runtime settings remain owned by the applications. No new wrapper UI, no storage namespace or data model migration, and no removal of existing workflows. Old CSS remains in place for legacy screens not yet migrated. Do not use glass for tables, forms or text-heavy record content; prefer solid surfaces.
