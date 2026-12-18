// Nexora Ink: one labelled value to type (docs/redesign/01 §11.2, §11.3).
// Built on Base UI Field (MIT, @base-ui/react 1.9.0: Field.Root, Label, Control,
// Description, Error), which links the label, help and error to the control.
// The look is in styles/ink-kit.css under :root[data-ui='ink'].
import { useId, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { CircleAlert } from "@/components/icon/lucide"
import { Icon } from "@/components/icon/Icon"
import { Spinner } from "@/components/sc/spinner"
import { useDelayedFlag } from "@/lib/useDelayedFlag"
import { cn } from "@/lib/utils"
import { counterText } from "@/components/sc/field-rules"

interface TextFieldBase {
  label: ReactNode
  /** Help under the field (t-cap, --text-3). */
  description?: ReactNode
  /** An error from the page (for example the server said "Username taken"). */
  error?: string | null
  /** Shows "(required)" after the label; never a red star. */
  required?: boolean
  /** Shows a counter "0/280" that turns into "12 left" at 90%. */
  maxLength?: number
  /** An async check is running (a spinner in the trailing slot after 150ms). */
  loading?: boolean
  /** Checks the value on blur and on submit, never while typing the first time. */
  validate?: (value: string) => string | null | undefined
  /** Leading adornment (a 16px icon, a unit). */
  start?: ReactNode
  /** Trailing adornment (a ghost icon button such as show-password). */
  end?: ReactNode
  /** Read-only: plain text, no edge, no hover. */
  readOnly?: boolean
  disabled?: boolean
  name?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  autoComplete?: string
  className?: string
  id?: string
  /** Trim spaces pasted around the value (usernames, codes). */
  trimPaste?: boolean
}

type TextFieldProps = TextFieldBase &
  (
    | { multiline?: false; type?: "text" | "email" | "password" | "search" | "url" | "tel" | "number"; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"] }
    | { multiline: true; rows?: number }
  )

function TextField(props: TextFieldProps) {
  const {
    label, description, error, required, maxLength, loading = false, validate, start, end, readOnly, disabled,
    name, value, defaultValue, onValueChange, placeholder, autoComplete, className, id, trimPaste,
  } = props
  const autoId = useId()
  const controlId = id ?? autoId
  const [inner, setInner] = useState(defaultValue ?? "")
  const current = value ?? inner
  const spinning = useDelayedFlag(loading)
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null)

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (value === undefined) setInner(e.target.value)
    onValueChange?.(e.target.value)
  }
  const onPaste = trimPaste
    ? (e: React.ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const text = e.clipboardData.getData("text")
        if (text.trim() === text) return
        e.preventDefault()
        const el = e.currentTarget
        el.setRangeText(text.trim(), el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length, "end")
        el.dispatchEvent(new Event("input", { bubbles: true }))
      }
    : undefined
  // ⌘↵ / Ctrl+↵ submits the form; Enter adds a line (01 §11.3).
  const onKeyDown = props.multiline
    ? (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault()
          e.currentTarget.form?.requestSubmit()
        }
      }
    : undefined

  const count = maxLength ? counterText(current.length, maxLength) : null
  const shared = {
    id: controlId,
    name,
    value: current,
    onChange,
    onPaste,
    placeholder,
    autoComplete,
    readOnly,
    maxLength,
    required,
    ref,
  }
  return (
    <FieldPrimitive.Root
      data-slot="text-field"
      className={cn("ink-field", className)}
      name={name}
      disabled={disabled}
      invalid={error ? true : undefined}
      validationMode="onBlur"
      validate={validate ? (v) => validate(String(v ?? "")) ?? null : undefined}
      data-readonly={readOnly || undefined}
    >
      <FieldPrimitive.Label data-slot="text-field-label" className="ink-field-label">
        {label}
        {required && <span className="ink-field-req"> (required)</span>}
      </FieldPrimitive.Label>
      <div className="ink-field-box" data-multiline={props.multiline || undefined}>
        {start && <span className="ink-field-start">{start}</span>}
        {props.multiline ? (
          <FieldPrimitive.Control
            data-slot="textarea"
            {...shared}
            render={<textarea rows={props.rows ?? 3} onKeyDown={onKeyDown} />}
          />
        ) : (
          <FieldPrimitive.Control data-slot="input" type={props.type ?? "text"} inputMode={props.inputMode} {...shared} />
        )}
        {(spinning || end) && (
          <span className="ink-field-end">
            {spinning && <Spinner />}
            {end}
          </span>
        )}
      </div>
      {(description || count) && (
        <div className="ink-field-help">
          {description && <FieldPrimitive.Description className="ink-field-desc">{description}</FieldPrimitive.Description>}
          {count && (
            <span className="ink-field-count t-num" data-near={count.near || undefined} aria-live={count.near ? "polite" : undefined}>
              {count.text}
            </span>
          )}
        </div>
      )}
      <FieldPrimitive.Error className="ink-field-error" match={error ? true : undefined} aria-live="polite">
        <Icon icon={CircleAlert} size={16} />
        {error ? (
          <span>{error}</span>
        ) : (
          <FieldPrimitive.Validity>{(v) => <span>{v.error}</span>}</FieldPrimitive.Validity>
        )}
      </FieldPrimitive.Error>
    </FieldPrimitive.Root>
  )
}

export { TextField }
export type { TextFieldProps }
