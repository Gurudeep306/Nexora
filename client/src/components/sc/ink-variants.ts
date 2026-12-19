/*
  Nexora Ink names for the kit's variants and sizes (docs/redesign/01 §11).

  The parts in components/sc keep shadcn's names so old pages keep working in
  today's look; each part writes its Ink name in data-variant / data-size, and
  styles/ink-kit.css draws the Ink look from those under :root[data-ui='ink'].
  Plain TypeScript (no imports) so tests/ink-kit.test.js can read it.
*/

/** The six Ink button variants (01 §11.1). */
export const INK_BUTTON_VARIANTS = ['primary', 'secondary', 'ghost', 'danger', 'danger-solid', 'link'] as const
export type InkButtonVariant = (typeof INK_BUTTON_VARIANTS)[number]

/** The four Ink button sizes, plus the three square icon sizes (01 §11.1). */
export const INK_BUTTON_SIZES = ['sm', 'md', 'lg'] as const
export const INK_BUTTON_ICON_SIZES = ['icon-sm', 'icon', 'icon-lg'] as const
export type InkButtonSize = (typeof INK_BUTTON_SIZES)[number] | (typeof INK_BUTTON_ICON_SIZES)[number]

/** shadcn / old kit name → Ink name (also the codemod table for components/ui/Button, 01 §11.1 step 5). */
export const BUTTON_VARIANT_TO_INK: Record<string, InkButtonVariant> = {
  default: 'primary',
  primary: 'primary',
  outline: 'secondary',
  secondary: 'secondary',
  ghost: 'ghost',
  destructive: 'danger',
  danger: 'danger',
  'danger-solid': 'danger-solid',
  link: 'link',
}
export const BUTTON_SIZE_TO_INK: Record<string, InkButtonSize> = {
  xs: 'sm',
  sm: 'sm',
  default: 'md',
  md: 'md',
  lg: 'lg',
  'icon-xs': 'icon-sm',
  'icon-sm': 'icon-sm',
  icon: 'icon',
  'icon-lg': 'icon-lg',
}

export const inkButtonVariant = (v: string | null | undefined): InkButtonVariant => BUTTON_VARIANT_TO_INK[v ?? 'default'] ?? 'primary'
export const inkButtonSize = (s: string | null | undefined): InkButtonSize => BUTTON_SIZE_TO_INK[s ?? 'default'] ?? 'md'

/** Badge (01 §11.15): neutral by default, a count, or link-coloured text for "New". */
export const INK_BADGE_VARIANTS = ['neutral', 'count', 'link'] as const
export type InkBadgeVariant = (typeof INK_BADGE_VARIANTS)[number]
export const BADGE_VARIANT_TO_INK: Record<string, InkBadgeVariant> = {
  default: 'neutral',
  neutral: 'neutral',
  secondary: 'neutral',
  outline: 'neutral',
  ghost: 'neutral',
  destructive: 'neutral',
  count: 'count',
  link: 'link',
}
export const inkBadgeVariant = (v: string | null | undefined): InkBadgeVariant => BADGE_VARIANT_TO_INK[v ?? 'default'] ?? 'neutral'
