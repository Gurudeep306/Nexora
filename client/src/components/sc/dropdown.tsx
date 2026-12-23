/*
  Nexora Ink: the dropdown pack. One look for every dropdown on the site.

    <Dropdown>     choose one value. Drop-in for <select>/NativeSelect: takes
                   <option>/<optgroup> children or an `options` list (icon,
                   description, hint, group), and calls onChange with
                   { target: { value } }. Long lists grow a search field.
    <ActionMenu>   a list of actions from any trigger, from data: icons,
                   descriptions, shortcuts, links, submenus, checks, radios,
                   danger rows, disabled rows with a reason.
    <MoreMenu>     ActionMenu behind the "⋯" button.
    <PickMenu>     a compact picker in a toolbar (reading language, code
                   language): a small button that shows the choice, a menu
                   of radio rows with optional hints ("soon").

  Built on the kit's own parts (shadcn/ui on Base UI, MIT: sc/select,
  sc/dropdown-menu) and Base UI Combobox 1.9 with its "input inside popup"
  pattern for search. Details from Vercel Geist's Menu (prefix and suffix,
  sections, locked rows with a tooltip) and Linear's menus (shortcuts shown
  in rows, the safe triangle Base UI already gives submenus). Phones get the
  kit's bottom sheet with 44px rows (styles/ink-kit.css); styles for the
  pack's extra parts are in styles/ink-dropdown.css. Rules: dropdown-rules.ts.
*/
import * as React from 'react'
import { Link } from 'react-router-dom'
import { Select as SelectPrimitive } from '@base-ui/react/select'
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox'
import { cn } from '@/lib/utils'
import { CheckIcon, ChevronsUpDownIcon, MoreHorizontalIcon, SearchIcon, ExternalLinkIcon } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { SelectContent } from '@/components/sc/select'
import { NativeSelectOptGroup, NativeSelectOption } from '@/components/sc/native-select'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/sc/dropdown-menu'
import { tidyEntries, filterOptions, groupOptions, highlightParts, optionFor, resultsText, shouldSearch, toValue, type OptionData } from './dropdown-rules'

/* ───────────── options ───────────── */

export interface DropdownOption extends OptionData {
  /** What the row shows; `text` when left out. */
  label?: React.ReactNode
  /** A 16px glyph before the label, also shown in the trigger. */
  icon?: React.ReactNode
  /** A second, quieter line under the label. */
  description?: React.ReactNode
  /** Small trailing text: a count, "Latest", "soon". */
  hint?: React.ReactNode
  /** The language the label is written in (हिंदी, …). */
  lang?: string
}

/** Input for `options`: `text` may be left out when `label` is a string. */
export type DropdownOptionInput = Omit<DropdownOption, 'text' | 'value'> & {
  value: string | number
  text?: string
}

function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (React.isValidElement(node)) return textOf((node.props as { children?: React.ReactNode }).children)
  return ''
}

function normalize(list: readonly DropdownOptionInput[]): DropdownOption[] {
  return list.map((o) => {
    const value = toValue(o.value)
    const text = o.text ?? (textOf(o.label) || value)
    return { ...o, value, text }
  })
}

type OptionEl = React.ReactElement<{
  value?: string | number
  disabled?: boolean
  children?: React.ReactNode
  label?: React.ReactNode
  lang?: string
}>

const isOption = (t: unknown) => t === 'option' || t === NativeSelectOption
const isGroup = (t: unknown) => t === 'optgroup' || t === NativeSelectOptGroup

/** Read <option>/<optgroup> children (also the kit's NativeSelectOption) into options. */
function optionsFromChildren(children: React.ReactNode, group?: string): DropdownOption[] {
  const out: DropdownOption[] = []
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return
    const el = child as OptionEl
    if (el.type === React.Fragment) {
      out.push(...optionsFromChildren(el.props.children, group))
    } else if (isOption(el.type)) {
      const label = el.props.children
      const text = textOf(label)
      const value = el.props.value !== undefined ? toValue(el.props.value) : text
      out.push({
        value,
        text: text || value,
        label,
        group,
        disabled: el.props.disabled,
        lang: el.props.lang,
      })
    } else if (isGroup(el.type)) {
      out.push(...optionsFromChildren(el.props.children, textOf(el.props.label) || undefined))
    }
  })
  return out
}

/* ───────────── Dropdown (choose one) ───────────── */

export interface DropdownChange {
  target: { value: string; name?: string }
  currentTarget: { value: string; name?: string }
}

export interface DropdownProps {
  value?: string | number | null
  defaultValue?: string | number
  /** Same shape as a <select>'s change event: read `e.target.value`. */
  onChange?: (e: DropdownChange) => void
  onValueChange?: (value: string) => void
  options?: readonly DropdownOptionInput[]
  /** <option> and <optgroup> children, as a <select> takes them. */
  children?: React.ReactNode
  placeholder?: React.ReactNode
  /** A glyph at the start of the trigger (the chosen option's own icon wins). */
  icon?: React.ReactNode
  /** Quiet words before the value inside the trigger: "Sort", "Period". */
  prefix?: React.ReactNode
  /** 'auto' (default) adds a search field above SEARCH_AT options. */
  search?: boolean | 'auto'
  searchPlaceholder?: string
  size?: 'sm' | 'default'
  /** field: reads like a text field. quiet: no fill until hover, for toolbars. */
  variant?: 'field' | 'quiet'
  align?: 'start' | 'center' | 'end'
  disabled?: boolean
  required?: boolean
  name?: string
  id?: string
  className?: string
  triggerClassName?: string
  contentClassName?: string
  title?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
}

function OptionRow({ o, query }: { o: DropdownOption; query?: string }) {
  const label =
    query && (o.label === undefined || typeof o.label === 'string')
      ? highlightParts(o.text, query).map((p, i) =>
          p.hit ? (
            <span key={i} data-slot="combobox-match">
              {p.text}
            </span>
          ) : (
            <React.Fragment key={i}>{p.text}</React.Fragment>
          ),
        )
      : (o.label ?? o.text)
  return (
    <>
      {o.icon && (
        <span className="dd-icon" aria-hidden="true">
          {o.icon}
        </span>
      )}
      <span className="dd-text" lang={o.lang}>
        <span className="dd-label">{label}</span>
        {o.description && <span className="dd-desc">{o.description}</span>}
      </span>
      {o.hint != null && <span className="dd-hint">{o.hint}</span>}
    </>
  )
}

function TriggerBody({ icon, prefix, current, placeholder }: { icon?: React.ReactNode; prefix?: React.ReactNode; current?: DropdownOption; placeholder?: React.ReactNode }) {
  const lead = current?.icon ?? icon
  return (
    <>
      {lead && (
        <span className="dd-icon" aria-hidden="true">
          {lead}
        </span>
      )}
      {prefix && <span className="dd-prefix">{prefix}</span>}
      {current ? (
        <span className="dd-value" lang={current.lang}>
          {current.label ?? current.text}
        </span>
      ) : (
        <span className="dd-value dd-placeholder">{placeholder ?? 'Choose…'}</span>
      )}
    </>
  )
}

export function Dropdown(props: DropdownProps) {
  const {
    value,
    defaultValue,
    onChange,
    onValueChange,
    options,
    children,
    placeholder,
    icon,
    prefix,
    search = 'auto',
    searchPlaceholder = 'Search…',
    size = 'default',
    variant = 'field',
    align = 'start',
    disabled,
    required,
    name,
    id,
    className,
    triggerClassName,
    contentClassName,
    title,
    ...aria
  } = props
  const list = React.useMemo(() => (options ? normalize(options) : optionsFromChildren(children)), [options, children])
  const controlled = value !== undefined
  const [inner, setInner] = React.useState(() => toValue(defaultValue ?? list[0]?.value))
  const current = controlled ? toValue(value) : inner
  const chosen = optionFor(list, current)

  const commit = (next: unknown) => {
    const v = toValue(next)
    if (!controlled) setInner(v)
    if (v === current) return
    const e = { target: { value: v, name }, currentTarget: { value: v, name } }
    onChange?.(e)
    onValueChange?.(v)
  }

  const triggerProps = {
    id,
    title,
    ...aria,
    'data-slot': 'select-trigger',
    'data-dropdown': '',
    'data-size': size,
    'data-variant': variant,
    className: cn('dd-trigger', triggerClassName),
  }

  const withSearch = shouldSearch(search, list.length)
  return (
    <span className={cn('dd-root', className)} data-slot="dropdown" data-size={size}>
      {withSearch ? (
        <SearchDropdown
          list={list}
          current={current}
          chosen={chosen}
          commit={commit}
          disabled={disabled}
          triggerProps={triggerProps}
          icon={icon}
          prefix={prefix}
          placeholder={placeholder}
          searchPlaceholder={searchPlaceholder}
          align={align}
          contentClassName={contentClassName}
          name={name}
        />
      ) : (
        <SelectPrimitive.Root
          value={current}
          onValueChange={commit}
          disabled={disabled}
          required={required}
          name={name}
          items={list.map((o) => ({ value: o.value, label: o.text }))}
        >
          <SelectPrimitive.Trigger {...triggerProps}>
            <TriggerBody icon={icon} prefix={prefix} current={chosen} placeholder={placeholder} />
            <ChevronsUpDownIcon className="dd-chevron" data-slot="select-icon" aria-hidden="true" />
          </SelectPrimitive.Trigger>
          <SelectContent align={align} alignItemWithTrigger={false} data-dropdown="" className={cn('dd-pop', contentClassName)}>
            {groupOptions(list).map((g, gi) => {
              const rows = g.items.map((o) => (
                <SelectPrimitive.Item key={o.value} value={o.value} disabled={o.disabled} label={o.text} data-slot="select-item" className="dd-item">
                  <SelectPrimitive.ItemText render={<span className="dd-row" />}>
                    <OptionRow o={o} />
                  </SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator keepMounted render={<span className="dd-check" />}>
                    <CheckIcon aria-hidden="true" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))
              return g.group ? (
                <SelectPrimitive.Group key={`g${gi}`} data-slot="select-group">
                  <SelectPrimitive.GroupLabel data-slot="select-label">{g.group}</SelectPrimitive.GroupLabel>
                  {rows}
                </SelectPrimitive.Group>
              ) : (
                <React.Fragment key={`r${gi}`}>{rows}</React.Fragment>
              )
            })}
          </SelectContent>
        </SelectPrimitive.Root>
      )}
    </span>
  )
}

function SearchDropdown({
  list,
  current,
  chosen,
  commit,
  disabled,
  triggerProps,
  icon,
  prefix,
  placeholder,
  searchPlaceholder,
  align,
  contentClassName,
  name,
}: {
  list: DropdownOption[]
  current: string
  chosen?: DropdownOption
  commit: (v: unknown) => void
  disabled?: boolean
  triggerProps: Record<string, unknown>
  icon?: React.ReactNode
  prefix?: React.ReactNode
  placeholder?: React.ReactNode
  searchPlaceholder: string
  align: 'start' | 'center' | 'end'
  contentClassName?: string
  name?: string
}) {
  const [query, setQuery] = React.useState('')
  const [said, setSaid] = React.useState('')
  const shown = React.useMemo(() => filterOptions(list, query), [list, query])
  const byValue = React.useMemo(() => new Map(list.map((o) => [o.value, o])), [list])
  // Count the results aloud, quietly, once typing pauses (01 §11.5).
  React.useEffect(() => {
    if (!query) return
    const t = window.setTimeout(() => setSaid(resultsText(shown.length)), 500)
    return () => window.clearTimeout(t)
  }, [query, shown.length])

  return (
    <ComboboxPrimitive.Root<string>
      items={shown.map((o) => o.value)}
      filter={null}
      value={chosen ? current : null}
      onValueChange={(v) => {
        if (v != null) commit(v)
      }}
      inputValue={query}
      onInputValueChange={(q) => setQuery(q)}
      onOpenChange={(open) => {
        if (!open) setQuery('')
      }}
      itemToStringLabel={(v) => byValue.get(v)?.text ?? v}
      isItemEqualToValue={(a, b) => a === b}
      autoHighlight
      disabled={disabled}
      name={name}
    >
      <ComboboxPrimitive.Trigger {...triggerProps} render={<button type="button" />}>
        <TriggerBody icon={icon} prefix={prefix} current={chosen} placeholder={placeholder} />
        <ChevronsUpDownIcon className="dd-chevron" data-slot="select-icon" aria-hidden="true" />
      </ComboboxPrimitive.Trigger>
      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Backdrop data-slot="select-backdrop" className="ink-scrim hidden" />
        <ComboboxPrimitive.Positioner side="bottom" sideOffset={4} align={align} className="ink-positioner isolate z-50">
          <ComboboxPrimitive.Popup data-slot="select-content" data-dropdown="" data-search="" className={cn('ink-pop dd-pop', contentClassName)}>
            <div className="dd-search">
              <SearchIcon aria-hidden="true" />
              <ComboboxPrimitive.Input className="dd-search-input" placeholder={searchPlaceholder} aria-label={searchPlaceholder.replace(/…$/, '')} />
            </div>
            <ComboboxPrimitive.Empty data-slot="combobox-empty">{query ? `No match for “${query}”` : null}</ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List className="dd-list">
              {groupOptions(shown).map((g, gi) => {
                const rows = g.items.map((o) => (
                  <ComboboxPrimitive.Item key={o.value} value={o.value} disabled={o.disabled} data-slot="select-item" className="dd-item">
                    <span className="dd-row">
                      <OptionRow o={o} query={query} />
                    </span>
                    <ComboboxPrimitive.ItemIndicator keepMounted render={<span className="dd-check" />}>
                      <CheckIcon aria-hidden="true" />
                    </ComboboxPrimitive.ItemIndicator>
                  </ComboboxPrimitive.Item>
                ))
                return g.group ? (
                  <ComboboxPrimitive.Group key={`g${gi}`} data-slot="select-group">
                    <ComboboxPrimitive.GroupLabel data-slot="select-label">{g.group}</ComboboxPrimitive.GroupLabel>
                    {rows}
                  </ComboboxPrimitive.Group>
                ) : (
                  <React.Fragment key={`r${gi}`}>{rows}</React.Fragment>
                )
              })}
            </ComboboxPrimitive.List>
            <span className="sr-only" aria-live="polite">
              {query ? said : ''}
            </span>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  )
}

/* ───────────── ActionMenu, MoreMenu ───────────── */

interface EntryBase {
  key?: string
  label: React.ReactNode
  icon?: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
  /** Why a disabled row can't be used: shown in a tooltip (Geist's locked rows). */
  reason?: string
}

export interface MenuAction extends EntryBase {
  kind?: 'item'
  onSelect?: () => void
  /** An address inside the site, or a full https:// link (opens a new tab). */
  href?: string
  shortcut?: React.ReactNode
  danger?: boolean
  /** Keep the menu open after the click. */
  keepOpen?: boolean
}
export interface MenuCheck extends EntryBase {
  kind: 'check'
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}
export interface MenuRadio {
  kind: 'radio'
  key?: string
  label?: React.ReactNode
  value: string
  onValueChange: (value: string) => void
  options: readonly DropdownOptionInput[]
}
export interface MenuSub extends EntryBase {
  kind: 'sub'
  items: readonly MenuEntry[]
}
export type MenuEntry = MenuAction | MenuCheck | MenuRadio | MenuSub | { kind: 'separator'; key?: string } | { kind: 'label'; label: React.ReactNode; key?: string }

const isExternal = (href: string) => /^(https?:)?\/\//.test(href) || href.startsWith('mailto:')

function RowBody({ e, children }: { e: EntryBase; children?: React.ReactNode }) {
  return (
    <>
      {e.icon && (
        <span className="dd-icon" aria-hidden="true">
          {e.icon}
        </span>
      )}
      <span className="dd-text">
        <span className="dd-label">{e.label}</span>
        {e.description && <span className="dd-desc">{e.description}</span>}
      </span>
      {children}
    </>
  )
}

/** A label starts a group (Base UI needs its labels inside one) that runs to the next separator or label. */
function renderEntries(entries: readonly (MenuEntry | null | false | undefined)[]): React.ReactNode[] {
  const list = tidyEntries(entries) as MenuEntry[]
  const out: React.ReactNode[] = []
  for (let i = 0; i < list.length; i++) {
    const e = list[i]
    if (e.kind !== 'label') {
      out.push(renderEntry(e, i))
      continue
    }
    const members: React.ReactNode[] = []
    let j = i + 1
    for (; j < list.length && list[j].kind !== 'separator' && list[j].kind !== 'label'; j++) members.push(renderEntry(list[j], j))
    out.push(
      <DropdownMenuGroup key={e.key ?? `g${i}`}>
        <DropdownMenuLabel>{e.label}</DropdownMenuLabel>
        {members}
      </DropdownMenuGroup>,
    )
    i = j - 1
  }
  return out
}

function renderEntry(e: MenuEntry, i: number): React.ReactNode {
  const key = e.key ?? `e${i}`
  switch (e.kind) {
    case 'separator':
      return <DropdownMenuSeparator key={key} />
    case 'label':
      return null
    case 'check':
      return (
        <DropdownMenuCheckboxItem
          key={key}
          checked={e.checked}
          onCheckedChange={(c) => e.onCheckedChange(Boolean(c))}
          disabled={e.disabled}
          closeOnClick={false}
          className="dd-item"
        >
          <RowBody e={e} />
        </DropdownMenuCheckboxItem>
      )
    case 'radio': {
      const opts = normalize(e.options)
      return (
        <DropdownMenuGroup key={key}>
          {e.label && <DropdownMenuLabel>{e.label}</DropdownMenuLabel>}
          <DropdownMenuRadioGroup value={e.value} onValueChange={(v) => e.onValueChange(String(v))}>
            {opts.map((o) => (
              <DropdownMenuRadioItem key={o.value} value={o.value} disabled={o.disabled} className="dd-item" lang={o.lang}>
                <OptionRow o={o} />
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      )
    }
    case 'sub':
      return (
        <DropdownMenuSub key={key}>
          <DropdownMenuSubTrigger disabled={e.disabled} className="dd-item">
            <RowBody e={e} />
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent data-dropdown="">{renderEntries(e.items)}</DropdownMenuSubContent>
        </DropdownMenuSub>
      )
    default: {
      const a = e as MenuAction
      const body = (
        <RowBody e={a}>
          {a.shortcut != null && <DropdownMenuShortcut>{a.shortcut}</DropdownMenuShortcut>}
          {a.href && isExternal(a.href) && <ExternalLinkIcon className="dd-ext" aria-hidden="true" />}
        </RowBody>
      )
      const render = a.href ? isExternal(a.href) ? <a href={a.href} target="_blank" rel="noopener noreferrer" /> : <Link to={a.href} /> : undefined
      return (
        <DropdownMenuItem
          key={key}
          className="dd-item"
          variant={a.danger ? 'destructive' : 'default'}
          disabled={a.disabled}
          reason={a.reason}
          closeOnClick={!a.keepOpen}
          onClick={a.onSelect}
          render={render}
        >
          {body}
        </DropdownMenuItem>
      )
    }
  }
}

export interface ActionMenuProps {
  /** The button that opens the menu (an element; it receives the open/close wiring). */
  trigger: React.ReactElement
  items: readonly (MenuEntry | null | false | undefined)[]
  /** A quiet heading at the top of the menu. */
  title?: React.ReactNode
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'bottom' | 'left' | 'right'
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

export function ActionMenu({ trigger, items, title, align = 'end', side = 'bottom', open, onOpenChange, className }: ActionMenuProps) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange ? (o) => onOpenChange(o) : undefined}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align={align} side={side} data-dropdown="" className={cn('dd-menu', className)}>
        {title ? (
          <DropdownMenuGroup>
            <DropdownMenuLabel>{title}</DropdownMenuLabel>
            {renderEntries(items)}
          </DropdownMenuGroup>
        ) : (
          renderEntries(items)
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function MoreMenu({
  label = 'More actions',
  size = 'icon-sm',
  ...rest
}: Omit<ActionMenuProps, 'trigger'> & {
  label?: string
  size?: 'icon-sm' | 'icon'
}) {
  return (
    <ActionMenu
      {...rest}
      trigger={
        <Button variant="ghost" size={size} aria-label={label} title={label}>
          <MoreHorizontalIcon aria-hidden="true" />
        </Button>
      }
    />
  )
}

/* ───────────── PickMenu ───────────── */

export interface PickMenuProps {
  value: string
  onValueChange: (value: string) => void
  options: readonly DropdownOptionInput[]
  /** Names the choice for screen readers: "Language", "Code in". */
  label: string
  /** A glyph before the value in the button. */
  icon?: React.ReactNode
  /** Show only the icon (and `short`) in the button, the label in a tooltip. */
  compact?: boolean
  /** What the compact button shows beside its icon, when anything. */
  short?: React.ReactNode
  align?: 'start' | 'center' | 'end'
  className?: string
  /** Extra state on the button (e.g. a non-default choice). */
  active?: boolean
}

export function PickMenu({ value, onValueChange, options, label, icon, compact, short, align = 'end', className, active }: PickMenuProps) {
  const list = normalize(options)
  const cur = optionFor(list, value) ?? list[0]
  const name = `${label}: ${cur?.text ?? ''}`
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className={cn('dd-pick', className)}
            data-slot="pick-trigger"
            data-compact={compact ? '' : undefined}
            data-active={active ? '' : undefined}
            aria-label={name}
            title={name}
          />
        }
      >
        {icon && (
          <span className="dd-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        {compact ? (
          short != null && <span className="dd-short">{short}</span>
        ) : (
          <span className="dd-value" lang={cur?.lang}>
            {cur?.label ?? cur?.text}
          </span>
        )}
        {!compact && <ChevronsUpDownIcon className="dd-chevron" aria-hidden="true" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} data-dropdown="" className="dd-menu">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={cur?.value} onValueChange={(v) => onValueChange(String(v))}>
            {list.map((o) => (
              <DropdownMenuRadioItem key={o.value} value={o.value} disabled={o.disabled} className="dd-item">
                <OptionRow o={o} />
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
