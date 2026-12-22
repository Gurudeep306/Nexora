import { createContext, lazy, Suspense, useContext, useMemo, type ReactNode } from 'react'
import { toast as sonner } from 'sonner'
import { TOAST_MS } from '@/components/sc/overlay-rules'
// Nexora Ink parts load on demand: members see the old look until the flip, so they stay out of the first load.
const ShellToaster = lazy(() => import('@/components/shell/feedback/Toaster').then((m) => ({ default: m.ShellToaster })))

type ToastKind = 'success' | 'error' | 'warning' | 'info'

interface ToastApi {
  /**
   * Says that an action worked when nothing on the page shows it: a link copied,
   * a report sent, a problem added to a set. When the page shows the result
   * itself (a filled icon, a new row), say nothing here.
   */
  done: (title: string, description?: string) => void
  toast: (kind: ToastKind, title: string, description?: string) => void
  success: (title: string, description?: string) => void
  error: (title: string, description?: string) => void
  warning: (title: string, description?: string) => void
  info: (title: string, description?: string) => void
}

const ToastContext = createContext<ToastApi | null>(null)

/** Under Nexora Ink, confirmations belong where the change happened, not in a toast. */
function quietUnderInk(kind: ToastKind): boolean {
  return kind === 'success' || kind === 'info'
}

/** Modern toast notifications using the new design system. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const api = useMemo<ToastApi>(() => {
    // Nexora Ink (01 §11.25, 02 §14, D36): errors are rare in a toast and stay
    // until closed; "Saved" and other confirmations are not toasts any more, so
    // success and info say nothing in production (each page phase removes its
    // calls; client/scripts/ui/toast-audit.mjs lists what is left). An action whose
    // result shows nowhere on the page uses done(), so no button seems dead.
    const toast = (kind: ToastKind, title: string, description?: string) => {
      if (quietUnderInk(kind)) {
        if (import.meta.env.DEV) console.warn(`[ink] useToast().${kind}("${title}") is silent under Nexora Ink; show it inline instead.`, new Error().stack?.split('\n')[3]?.trim() ?? '')
        return
      }
      sonner[kind](title, kind === 'error' ? { description, duration: Infinity } : { description })
    }
    return {
      toast,
      done: (t, d) => void sonner(t, { description: d, duration: TOAST_MS.info }),
      success: (t, d) => toast('success', t, d),
      error: (t, d) => toast('error', t, d),
      warning: (t, d) => toast('warning', t, d),
      info: (t, d) => toast('info', t, d),
    }
  }, [])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Suspense fallback={null}>
        <ShellToaster />
      </Suspense>
    </ToastContext.Provider>
  )
}

/* Field Journal: an ink slip — the page's ink as the paper, canvas-coloured
   words, square corners rounded at the foot like the clay button. */

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}