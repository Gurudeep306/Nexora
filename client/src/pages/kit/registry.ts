/* The /kit sections, in order (docs/redesign/01 §14.5). The screenshot rig
   reads this list from the page, so adding a section here is enough. */
import type { ComponentType } from 'react'
import * as F from './sections/foundations'
import * as C from './sections/controls'
import * as O from './sections/overlays'
import * as D from './sections/data'
import * as DD from './sections/dropdowns'
import * as T from './sections/content'
import { FormsSection } from './sections/forms'
import { PageHeaderSection, PremiumSection, TemplatesSection } from './sections/patterns'
import * as L from './sections/learning'

export const KIT_GROUPS = ['Foundations', 'Controls', 'Overlays', 'Data', 'Content', 'Patterns'] as const
export type KitGroup = (typeof KIT_GROUPS)[number]

export interface KitSectionDef {
  id: string
  title: string
  group: KitGroup
  Component: ComponentType
}

export const KIT_SECTIONS: KitSectionDef[] = [
  { id: 'tokens', title: 'Colour tokens', group: 'Foundations', Component: F.TokensSection },
  { id: 'type', title: 'Type', group: 'Foundations', Component: F.TypeSection },
  { id: 'space', title: 'Space', group: 'Foundations', Component: F.SpaceSection },
  { id: 'radii', title: 'Radii', group: 'Foundations', Component: F.RadiiSection },
  { id: 'lines', title: 'Lines', group: 'Foundations', Component: F.LinesSection },
  { id: 'shadows', title: 'Surfaces and shadows', group: 'Foundations', Component: F.ShadowsSection },
  { id: 'motion', title: 'Motion', group: 'Foundations', Component: F.MotionSection },
  { id: 'icons', title: 'Icons', group: 'Foundations', Component: F.IconsSection },
  { id: 'signature', title: 'Signature', group: 'Foundations', Component: F.SignatureSection },
  { id: 'button', title: 'Button', group: 'Controls', Component: C.ButtonSection },
  { id: 'field', title: 'Field and input', group: 'Controls', Component: C.FieldSection },
  { id: 'textarea', title: 'Textarea', group: 'Controls', Component: C.TextareaSection },
  { id: 'select', title: 'Select', group: 'Controls', Component: C.SelectSection },
  { id: 'combobox', title: 'Combobox', group: 'Controls', Component: C.ComboboxSection },
  { id: 'dropdowns', title: 'Dropdowns', group: 'Controls', Component: DD.DropdownSection },
  { id: 'checkbox', title: 'Checkbox', group: 'Controls', Component: C.CheckboxSection },
  { id: 'radio', title: 'Radio group', group: 'Controls', Component: C.RadioSection },
  { id: 'switch', title: 'Switch', group: 'Controls', Component: C.SwitchSection },
  { id: 'slider', title: 'Slider', group: 'Controls', Component: C.SliderSection },
  { id: 'segmented', title: 'Segmented control', group: 'Controls', Component: C.SegmentedSection },
  { id: 'toggle', title: 'Toggle', group: 'Controls', Component: C.ToggleSection },
  { id: 'label', title: 'Label, separator, spinner, kbd', group: 'Controls', Component: C.LabelSection },
  { id: 'badge', title: 'Badge and status', group: 'Controls', Component: C.BadgeSection },
  { id: 'tabs', title: 'Tabs', group: 'Controls', Component: C.TabsSection },
  { id: 'avatar', title: 'Avatar', group: 'Controls', Component: C.AvatarSection },
  { id: 'menu', title: 'Menu', group: 'Overlays', Component: O.MenuSection },
  { id: 'context-menu', title: 'Context menu', group: 'Overlays', Component: O.ContextMenuSection },
  { id: 'popover', title: 'Popover', group: 'Overlays', Component: O.PopoverSection },
  { id: 'hover-card', title: 'Hover card', group: 'Overlays', Component: O.HoverCardSection },
  { id: 'tooltip', title: 'Tooltip', group: 'Overlays', Component: O.TooltipSection },
  { id: 'dialog', title: 'Dialog', group: 'Overlays', Component: O.DialogSection },
  { id: 'alert-dialog', title: 'Alert dialog', group: 'Overlays', Component: O.AlertDialogSection },
  { id: 'sheet', title: 'Sheet', group: 'Overlays', Component: O.SheetSection },
  { id: 'drawer', title: 'Drawer', group: 'Overlays', Component: O.DrawerSection },
  { id: 'toast', title: 'Toast', group: 'Overlays', Component: O.ToastSection },
  { id: 'command', title: 'Command list', group: 'Overlays', Component: O.CommandSection },
  { id: 'table', title: 'Table', group: 'Data', Component: D.TableSection },
  { id: 'data-table', title: 'Data table', group: 'Data', Component: D.DataTableSection },
  { id: 'pagination', title: 'Pagination', group: 'Data', Component: D.PaginationSection },
  { id: 'breadcrumb', title: 'Breadcrumb', group: 'Data', Component: D.BreadcrumbSection },
  { id: 'progress', title: 'Progress', group: 'Data', Component: D.ProgressSection },
  { id: 'skeleton', title: 'Skeleton', group: 'Data', Component: D.SkeletonSection },
  { id: 'empty', title: 'Empty states', group: 'Data', Component: D.EmptySection },
  { id: 'code', title: 'Code block', group: 'Content', Component: T.CodeSection },
  { id: 'code-theme', title: 'Code theme', group: 'Content', Component: T.CodeThemeSection },
  { id: 'callout', title: 'Callout', group: 'Content', Component: T.CalloutSection },
  { id: 'sidenote', title: 'Sidenote', group: 'Content', Component: T.SidenoteSection },
  { id: 'figure', title: 'Figure', group: 'Content', Component: T.FigureSection },
  { id: 'charts', title: 'Chart frame', group: 'Content', Component: T.ChartSection },
  { id: 'stat', title: 'Stat line', group: 'Content', Component: T.StatSection },
  { id: 'surface', title: 'Surface and rows', group: 'Content', Component: T.SurfaceSection },
  { id: 'forms', title: 'A full form', group: 'Patterns', Component: FormsSection },
  { id: 'page-header', title: 'Page header', group: 'Patterns', Component: PageHeaderSection },
  { id: 'premium', title: 'Premium parts', group: 'Patterns', Component: PremiumSection },
  { id: 'templates', title: 'Page templates', group: 'Patterns', Component: TemplatesSection },
  { id: 'index-row', title: 'Index row', group: 'Patterns', Component: L.IndexRowSection },
  { id: 'state-glyph', title: 'State glyph', group: 'Patterns', Component: L.StateGlyphSection },
  { id: 'reading-line', title: 'Reading line', group: 'Patterns', Component: L.ReadingLineSection },
  { id: 'chapter-fold', title: 'Chapter fold', group: 'Patterns', Component: L.ChapterFoldSection },
  { id: 'reader-tools', title: 'Reader tools and pages', group: 'Patterns', Component: L.ReaderToolsSection },
  { id: 'lesson-end', title: 'Checks and the end of a lesson', group: 'Patterns', Component: L.LessonEndSection },
  { id: 'coach', title: 'Coach and preview', group: 'Patterns', Component: L.CoachSection },
]

export function findSection(id: string): KitSectionDef | undefined {
  return KIT_SECTIONS.find((s) => s.id === id)
}
