import type { ReactNode } from 'react'
import { Dropdown } from '@/components/sc/dropdown'

/* The older Select's name and props, drawn by the site's dropdown pack
 * (components/sc/dropdown.tsx). Callers keep their <option>/<optgroup>
 * children and their onChange({ target: { value } }); they now get the one
 * look every dropdown shares, search on long lists and a sheet on phones.
 */

export interface SelectProps {
  value?: string | number
  defaultValue?: string | number
  onChange?: (e: { target: { value: string } }) => void
  onValueChange?: (value: string) => void
  children?: ReactNode
  /** Sizing and layout classes (w-auto, flex-1…) for the control. */
  className?: string
  contentClassName?: string
  placeholder?: string
  disabled?: boolean
  name?: string
  required?: boolean
  id?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
  /** `field` (default) is a full-width form control; `pill` is the compact filter-row control. */
  variant?: 'field' | 'pill'
}

export function Select({ variant = 'field', className, ...rest }: SelectProps) {
  return <Dropdown {...rest} className={className ?? (variant === 'field' ? 'w-full' : undefined)} size={variant === 'pill' ? 'sm' : 'default'} />
}

Select.displayName = 'Select'
