import { useState, type ReactNode } from 'react'
import { Modal } from '@/components/ui'
import { Icon, type IconName } from '@/components/icon/Icon'
import { cn } from '@/lib/utils'

/* Building blocks shared by the admin panel sections (styles: site/brand.css). */

export function Panel({
  title,
  description,
  icon,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode
  description?: ReactNode
  icon?: IconName
  actions?: ReactNode
  children?: ReactNode
  className?: string
  bodyClassName?: string
}) {
  const hasBody = children !== undefined && children !== null
  return (
    <section className={cn('nx-panel', className)}>
      {(title || actions) && (
        <header className={cn('flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-4 py-3.5 sm:px-5', hasBody && 'border-b border-[color:var(--nx-hair)]')}>
          <div className="flex min-w-0 flex-1 basis-64 items-start gap-3">
            {icon && (
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_oklab,var(--nx-b1)_10%,transparent)] text-[var(--nx-b1)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--nx-b1)_22%,transparent)]">
                <Icon name={icon} className="size-3.5" />
              </span>
            )}
            <div className="min-w-0">
              {title && <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-text-primary">{title}</h2>}
              {description && <p className="mt-0.5 text-[12.5px] leading-snug text-text-secondary">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">{actions}</div>}
        </header>
      )}
      {hasBody && <div className={cn('p-4 sm:p-5', bodyClassName)}>{children}</div>}
    </section>
  )
}

export function Chip({ tone, icon, children, className }: { tone?: string; icon?: IconName; children: ReactNode; className?: string }) {
  return (
    <span className={cn('nx-chip', className)} data-tone={tone}>
      {icon && <Icon name={icon} />}
      {children}
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('nx-skel', className)} />
}

function Empty({ icon, title, children, action }: { icon: IconName; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-2xl bg-bg-surface-2 text-text-muted shadow-[inset_0_0_0_1px_var(--nx-hair-strong)]">
        <Icon name={icon} className="size-5" />
      </span>
      <p className="mt-4 text-sm font-semibold text-text-primary">{title}</p>
      {children && <p className="mt-1 max-w-xs text-[13px] text-text-secondary">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Failed({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Empty icon="warning" title="Couldn't load this" action={onRetry && <button type="button" className="nx-btn" data-size="sm" onClick={onRetry}><Icon name="refresh" /> Try again</button>}>
      {message}
    </Empty>
  )
}

/** Confirmation dialog in the panel's style; `typeToConfirm` adds a typed safety check. */
export function Confirm({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel = 'Confirm',
  danger,
  typeToConfirm,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => Promise<unknown> | void
  title: string
  children?: ReactNode
  confirmLabel?: string
  danger?: boolean
  typeToConfirm?: string
}) {
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const close = () => {
    setTyped('')
    onClose()
  }
  const ok = !typeToConfirm || typed === typeToConfirm
  return (
    <Modal open={open} onClose={close} title={title} size="sm">
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!ok) return
          setBusy(true)
          try {
            await onConfirm()
            close()
          } finally {
            setBusy(false)
          }
        }}
      >
        {children && <div className="text-[13.5px] leading-relaxed text-text-secondary">{children}</div>}
        {typeToConfirm && (
          <label className="block">
            <span className="mb-1.5 block text-xs text-text-secondary">
              Type <span className="font-mono font-semibold text-text-primary">{typeToConfirm}</span> to confirm
            </span>
            <input className="nx-input font-mono" value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus autoComplete="off" spellCheck={false} />
          </label>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="nx-btn" onClick={close}>
            Cancel
          </button>
          {danger ? (
            <button type="submit" className="nx-btn" data-tone="danger-solid" disabled={!ok || busy}>
              {busy ? 'Working…' : confirmLabel}
            </button>
          ) : (
            <button type="submit" className="nx-cta" disabled={!ok || busy}>
              {busy ? 'Working…' : confirmLabel}
            </button>
          )}
        </div>
      </form>
    </Modal>
  )
}
