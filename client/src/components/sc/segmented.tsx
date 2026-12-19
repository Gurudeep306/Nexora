// Nexora Ink segmented control (docs/redesign/01 §11.10): switches a mode or a
// filter in place (List / Map, 0.5× 1× 2×). Not for views that change the URL:
// those are Tabs. Built on Base UI RadioGroup and Radio (MIT, @base-ui/react
// 1.9.0) for radiogroup semantics: one tab stop, arrows move and select,
// aria-checked on the chosen segment. Selection changes colour only; nothing
// slides. When the segments do not fit (phones), it becomes a native select.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { NativeSelect, NativeSelectOption } from "@/components/sc/native-select"
import { cn } from "@/lib/utils"

interface SegmentedOption<T extends string> {
  value: T
  /** Text, or an icon (then give `label` for its name and tooltip). */
  content?: ReactNode
  label: string
  disabled?: boolean
}

interface SegmentedProps<T extends string> {
  value: T
  onValueChange: (value: T) => void
  options: SegmentedOption<T>[]
  /** Accessible name of the group (for example "View"). */
  label: string
  size?: "sm" | "md"
  className?: string
}

function Segmented<T extends string>({ value, onValueChange, options, label, size = "md", className }: SegmentedProps<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const [overflow, setOverflow] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === "undefined") return
    const check = () => {
      const parent = el.parentElement
      if (!parent) return
      // Measure at full width: overflow means the segments need more room than the parent gives.
      setOverflow(el.scrollWidth > parent.clientWidth + 1)
    }
    check()
    const ro = new ResizeObserver(check)
    if (el.parentElement) ro.observe(el.parentElement)
    return () => ro.disconnect()
  }, [options.length])

  return (
    <>
      <RadioGroup
        ref={ref}
        data-slot="segmented"
        data-size={size}
        aria-label={label}
        value={value}
        onValueChange={(v) => onValueChange(v as T)}
        className={cn("inline-flex", overflow && "ink-segmented-measure", className)}
        aria-hidden={overflow || undefined}
        inert={overflow || undefined}
      >
        {options.map((o) => (
          <Radio.Root
            key={o.value}
            value={o.value}
            disabled={o.disabled}
            data-slot="segmented-item"
            aria-label={o.content && typeof o.content !== "string" ? o.label : undefined}
            title={o.content && typeof o.content !== "string" ? o.label : undefined}
            nativeButton
            render={<button type="button" />}
          >
            {o.content ?? o.label}
          </Radio.Root>
        ))}
      </RadioGroup>
      {overflow && (
        <NativeSelect aria-label={label} value={value} onChange={(e) => onValueChange(e.target.value as T)} className={className}>
          {options.map((o) => (
            <NativeSelectOption key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      )}
    </>
  )
}

export { Segmented }
export type { SegmentedOption, SegmentedProps }
