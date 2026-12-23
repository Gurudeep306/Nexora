import type { ReactNode } from 'react'
import { Dropdown } from '@/components/sc/dropdown'

export interface SelectOption {
  value: string
  label: string
  icon?: ReactNode
  /** Small trailing text (counts, "Latest"). */
  badge?: string
  /** Options sharing a group are listed under its heading. */
  group?: string
}

/**
 * GATE's compact single-select, now drawn by the site's dropdown pack
 * (components/sc/dropdown.tsx): the same look as every other dropdown, a
 * search field when `searchable` (or the list is long), groups, trailing
 * counts, type-ahead, and a bottom sheet on phones.
 */
export function GateCustomSelect({
  value,
  onChange,
  options,
  label,
  placeholder = 'Select',
  icon,
  className,
  align = 'left',
  searchable,
  buttonClassName,
  'aria-label': ariaLabel,
}: {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  label?: string
  placeholder?: string
  icon?: ReactNode
  className?: string
  align?: 'left' | 'right'
  searchable?: boolean
  buttonClassName?: string
  'aria-label'?: string
}) {
  return (
    <Dropdown
      className={className}
      triggerClassName={buttonClassName}
      value={value}
      onValueChange={onChange}
      options={options.map((o) => ({ value: o.value, label: o.label, icon: o.icon, hint: o.badge, group: o.group }))}
      prefix={label}
      placeholder={placeholder}
      icon={icon}
      align={align === 'right' ? 'end' : 'start'}
      search={searchable ? true : 'auto'}
      aria-label={ariaLabel ?? label ?? placeholder}
    />
  )
}
