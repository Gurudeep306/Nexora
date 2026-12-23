import { isValidElement, type ComponentProps, type ReactElement, type ReactNode, type Ref } from 'react'
import { Popover as PO } from 'radix-ui'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/sc/dropdown-menu'
import { cn } from '@/lib/utils'

/* ── Dropdown menu: the older names, drawn by the site's dropdown pack ──
   (components/sc/dropdown-menu.tsx on Base UI; look and phone sheet from
   styles/ink-kit.css and styles/ink-dropdown.css). Callers keep Radix's
   shape: MenuTrigger asChild, MenuItem onSelect/icon/shortcut/danger. */

export function Menu({ modal, open, defaultOpen, onOpenChange, children }: { modal?: boolean; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; children?: ReactNode }) {
  return (
    <DropdownMenu modal={modal} open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange ? (o) => onOpenChange(o) : undefined}>
      {children}
    </DropdownMenu>
  )
}

export function MenuTrigger({ asChild, children, ref, ...props }: { asChild?: boolean; children?: ReactNode; ref?: Ref<HTMLElement> } & Omit<ComponentProps<'button'>, 'ref' | 'children'>) {
  if (asChild && isValidElement(children)) return <DropdownMenuTrigger ref={ref as Ref<HTMLButtonElement>} {...(props as object)} render={children as ReactElement<Record<string, unknown>>} />
  return (
    <DropdownMenuTrigger ref={ref as Ref<HTMLButtonElement>} {...(props as object)}>
      {children}
    </DropdownMenuTrigger>
  )
}

export function MenuGroup({ children }: { children?: ReactNode }) {
  return <DropdownMenuGroup>{children}</DropdownMenuGroup>
}

export function MenuContent({
  className,
  align = 'end',
  side = 'bottom',
  sideOffset = 6,
  children,
}: {
  className?: string
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'bottom' | 'left' | 'right'
  sideOffset?: number
  children?: ReactNode
}) {
  return (
    <DropdownMenuContent align={align} side={side} sideOffset={sideOffset} data-dropdown="" className={cn('dd-menu', className)}>
      {children}
    </DropdownMenuContent>
  )
}

export function MenuItem({
  className,
  icon,
  shortcut,
  danger,
  disabled,
  onSelect,
  children,
}: {
  className?: string
  icon?: ReactNode
  shortcut?: ReactNode
  danger?: boolean
  disabled?: boolean
  onSelect?: () => void
  children?: ReactNode
}) {
  return (
    <DropdownMenuItem className={cn('dd-item', className)} variant={danger ? 'destructive' : 'default'} disabled={disabled} onClick={onSelect}>
      {icon && (
        <span className="dd-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="dd-text">
        <span className="dd-label">{children}</span>
      </span>
      {shortcut != null && <DropdownMenuShortcut>{shortcut}</DropdownMenuShortcut>}
    </DropdownMenuItem>
  )
}

/** A quiet heading inside a menu (no group needed). */
export function MenuLabel({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <div role="presentation" data-slot="dropdown-menu-label" className={cn('px-1.5 py-1 text-xs font-medium text-ui-muted-foreground', className)}>
      {children}
    </div>
  )
}

export function MenuSeparator({ className }: { className?: string }) {
  return <DropdownMenuSeparator className={className} />
}

/* ── Popover (Radix) ── */

export const Popover = PO.Root
export const PopoverTrigger = PO.Trigger
export const PopoverClose = PO.Close

export function PopoverContent({
  className,
  align = 'end',
  sideOffset = 8,
  ...props
}: ComponentProps<typeof PO.Content>) {
  return (
    <PO.Portal>
      <PO.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn(
          'pop-surface z-[1100] origin-[var(--radix-popover-content-transform-origin)] max-h-[var(--radix-popover-content-available-height)] overflow-y-auto overscroll-contain data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-200 data-[state=open]:ease-out',
          className,
        )}
        {...props}
      />
    </PO.Portal>
  )
}
