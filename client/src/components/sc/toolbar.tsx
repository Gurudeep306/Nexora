// Nexora Ink toolbar (docs/redesign/01 §11.11): on/off tool buttons (pen,
// highlighter, laser) in groups split by a 1×20 hairline. Base UI Toolbar
// (MIT, @base-ui/react 1.9.0) gives one tab stop and arrow-key movement.
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar"
import { cn } from "@/lib/utils"

function Toolbar({ className, ...props }: ToolbarPrimitive.Root.Props) {
  return <ToolbarPrimitive.Root data-slot="toolbar" className={cn("inline-flex items-center gap-1", className)} {...props} />
}

function ToolbarGroup({ className, ...props }: ToolbarPrimitive.Group.Props) {
  return <ToolbarPrimitive.Group data-slot="toolbar-group" className={cn("inline-flex items-center gap-1", className)} {...props} />
}

function ToolbarSeparator({ className, ...props }: ToolbarPrimitive.Separator.Props) {
  return <ToolbarPrimitive.Separator data-slot="toolbar-separator" className={className} {...props} />
}

/** A tool button; pair it with <Toggle> through render for on/off tools. */
const ToolbarButton = ToolbarPrimitive.Button

export { Toolbar, ToolbarGroup, ToolbarSeparator, ToolbarButton }
