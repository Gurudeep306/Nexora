// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "@/lib/utils"

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  step,
  valueText,
  showValue = false,
  ticks = false,
  "aria-label": ariaLabel,
  ...props
}: SliderPrimitive.Root.Props & {
  /** Units for screen readers and the shown value, e.g. (v) => `${v}×` (01 §11.9). */
  valueText?: (value: number) => string
  /** Show the value beside the slider (t-sm, tabular). */
  showValue?: boolean
  /** Draw a 1×6px tick at every step (stepped sliders only). */
  ticks?: boolean
}) {
  // One thumb per value; a single number is one thumb (shadcn's original drew two for it).
  const _values = Array.isArray(value)
    ? value
    : typeof value === "number"
      ? [value]
      : Array.isArray(defaultValue)
        ? defaultValue
        : typeof defaultValue === "number"
          ? [defaultValue]
          : [min, max]

  return (
    <SliderPrimitive.Root
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      step={step}
      thumbAlignment="edge"
      aria-label={ariaLabel}
      {...props}
    >
      <SliderPrimitive.Control className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-ui-muted select-none data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-ui-primary select-none data-horizontal:h-full data-vertical:w-full"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: _values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            getAriaLabel={ariaLabel ? () => ariaLabel : undefined}
            getAriaValueText={valueText ? (formatted, v) => valueText(v) || formatted : undefined}
            className="relative block size-3 shrink-0 rounded-full border border-ui-ring bg-white ring-ui-ring/50 transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden active:ring-3 disabled:pointer-events-none disabled:opacity-50"
          />
        ))}
        {ticks && step && (max - min) / step <= 40 && (
          <span data-slot="slider-ticks" aria-hidden="true">
            {Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => (
              <span key={i} style={{ insetInlineStart: `${((i * step) / (max - min)) * 100}%` }} />
            ))}
          </span>
        )}
      </SliderPrimitive.Control>
      {showValue && (
        <SliderPrimitive.Value data-slot="slider-value">
          {(formatted, values) => values.map((v) => (valueText ? valueText(v) : String(v))).join(" – ") || formatted.join(" – ")}
        </SliderPrimitive.Value>
      )}
    </SliderPrimitive.Root>
  )
}

export { Slider }
