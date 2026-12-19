/* /kit: the overlays (docs/redesign/01 §11.17–11.26). Each demo opens on a
   click; the screenshot rig opens them through their data-kit-open buttons. */
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/sc/button'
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
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@/components/sc/context-menu'
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/sc/popover'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/sc/hover-card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/sc/tooltip'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/sc/dialog'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@/components/sc/sheet'
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/sc/drawer'
import {
  Command,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/components/sc/command'
import { TextField } from '@/components/sc/text-field'
import { Kbd } from '@/components/sc/kbd'
import { PersonAvatar } from '@/components/sc/avatar'
import { MoreHorizontal, MessageSquare } from '@/components/icon/lucide'
import { toastUndo } from '@/lib/undo'
import { Demo, KitSection, Note, Row } from '../kit'

const SRC_BASE = 'shadcn/ui on Base UI (MIT, @base-ui/react 1.9.0), Ink layer in styles/ink-kit.css.'

export function MenuSection() {
  const [sort, setSort] = useState('newest')
  const [wrap, setWrap] = useState(true)
  return (
    <KitSection title="Menu" intro="A list of actions from a trigger." source={`${SRC_BASE} Base UI Menu.`}>
      <Demo title="Actions, groups, a submenu, checkable items">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" data-kit-open="menu" />}>Options</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Lesson</DropdownMenuLabel>
              <DropdownMenuItem>
                Open in new tab<DropdownMenuShortcut>⌘↵</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                Copy link<DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem disabled reason="Only the author can rename it.">
                Rename
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Sort by</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                  <DropdownMenuRadioItem value="newest">Newest</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="oldest">Oldest</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="title">Title</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuCheckboxItem checked={wrap} onCheckedChange={setWrap}>
              Wrap long lines
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Note>Arrows, Home and End move; letters jump; Esc returns focus to the trigger. On a phone it opens as a bottom sheet with 44px rows.</Note>
      </Demo>
      <Demo title="Icon trigger (the ⋯ menu)">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="More actions" />}>
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Share</DropdownMenuItem>
            <DropdownMenuItem>Save</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Demo>
    </KitSection>
  )
}

export function ContextMenuSection() {
  return (
    <KitSection title="Context menu" intro="The same menu on right-click or a long press; it opens without animation." source={`${SRC_BASE} Base UI ContextMenu.`}>
      <Demo title="Right-click (or press and hold) the area">
        <ContextMenu>
          <ContextMenuTrigger className="kit-target" data-kit-open="context-menu">
            Right-click here
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>
              Copy<ContextMenuShortcut>⌘C</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>Highlight</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive">Remove</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        <Note>Every item here also lives in a visible ⋯ menu and in ⌘K.</Note>
      </Demo>
    </KitSection>
  )
}

export function PopoverSection() {
  return (
    <KitSection title="Popover" intro="A small panel tied to a trigger: a filter, a short form." source={`${SRC_BASE} Base UI Popover.`}>
      <Demo title="With a title and a control">
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" data-kit-open="popover" />}>Reminder</PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>Remind me</PopoverTitle>
              <PopoverDescription>We send one note at this time, then stop.</PopoverDescription>
            </PopoverHeader>
            <TextField label="Time" defaultValue="18:30" />
            <Row>
              <Button size="sm">Save</Button>
            </Row>
          </PopoverContent>
        </Popover>
      </Demo>
    </KitSection>
  )
}

export function HoverCardSection() {
  return (
    <KitSection title="Hover card" intro="A preview when the pointer rests on a link; never on touch." source={`${SRC_BASE} Base UI PreviewCard.`}>
      <Demo title="Rest on the name for half a second">
        <p className="kit-p">
          Solved by{' '}
          <HoverCard>
            <HoverCardTrigger href="#asha" data-kit-open="hover-card">
              Asha Rao
            </HoverCardTrigger>
            <HoverCardContent>
              <div className="kit-row" data-align="start">
                <PersonAvatar name="Asha Rao" id={7} size="lg" decorative />
                <div>
                  <p className="kit-strong">Asha Rao</p>
                  <p className="kit-muted">Rating 1,482 · 214 solved</p>
                </div>
              </div>
            </HoverCardContent>
          </HoverCard>{' '}
          yesterday.
        </p>
      </Demo>
    </KitSection>
  )
}

export function TooltipSection() {
  return (
    <KitSection title="Tooltip" intro="Inverted ink: the name of a control and its shortcut. Never the only place information lives." source={`${SRC_BASE} Base UI Tooltip.`}>
      <Demo title="Icon button with a shortcut">
        <Row>
          <Tooltip>
            <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="Messages" data-kit-open="tooltip" />}>
              <MessageSquare />
            </TooltipTrigger>
            <TooltipContent>
              Messages <Kbd>M</Kbd>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger render={<Button variant="secondary" disabled />}>Publish</TooltipTrigger>
            <TooltipContent>Add a title first</TooltipContent>
          </Tooltip>
        </Row>
        <Note>The first tooltip waits 400ms; a neighbour within 300ms shows at once. A disabled button stays focusable so its tooltip can say why.</Note>
      </Demo>
    </KitSection>
  )
}

export function DialogSection() {
  return (
    <KitSection title="Dialog" intro="Interrupts for a short task. On a phone it becomes a bottom sheet." source={`${SRC_BASE} Base UI Dialog.`}>
      <Demo title="A short form (sm 440)">
        <Dialog>
          <DialogTrigger render={<Button variant="secondary" data-kit-open="dialog" />}>Rename page</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rename board page</DialogTitle>
              <DialogDescription>The new name shows in the page list.</DialogDescription>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault()
              }}
            >
              <TextField label="Name" defaultValue="Page 3" />
            </form>
            <DialogFooter>
              <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
              <DialogClose render={<Button />}>Save</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Note>Type something, then press Esc or click outside: it asks "Discard changes?". ⌘↵ submits.</Note>
      </Demo>
      <Demo title="A long body that scrolls (md 560)">
        <Dialog>
          <DialogTrigger render={<Button variant="secondary" />}>Read the terms</DialogTrigger>
          <DialogContent size="md">
            <DialogHeader>
              <DialogTitle>Study room rules</DialogTitle>
            </DialogHeader>
            <DialogBody>
              {Array.from({ length: 14 }, (_, i) => (
                <p key={i} className="kit-p">
                  Rule {i + 1}. Keep the room on the question. The host may mute anyone who talks over the lesson.
                </p>
              ))}
            </DialogBody>
            <DialogFooter>
              <DialogClose render={<Button />}>I agree</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Demo>
    </KitSection>
  )
}

export function AlertDialogSection() {
  return (
    <KitSection title="Alert dialog" intro="Confirms a destructive action; Cancel is focused first. Prefer Undo for anything reversible." source={`${SRC_BASE} Base UI AlertDialog.`}>
      <Row>
        <ConfirmDialog
          trigger={<Button variant="danger" data-kit-open="alert-dialog">Delete note</Button>}
          title="Delete this note?"
          description="It leaves your notebook and every device."
          actionLabel="Delete"
          onConfirm={() => undefined}
        />
        <ConfirmDialog
          trigger={<Button variant="secondary">Sign everyone out</Button>}
          title="Sign everyone out?"
          description="Every member must sign in again on every device."
          actionLabel="Sign everyone out"
          confirmWord="SIGN OUT"
          onConfirm={() => new Promise((r) => setTimeout(r, 900))}
        />
      </Row>
      <Note>The second is the typed confirmation: the action stays unavailable, and says why, until the exact words are typed.</Note>
    </KitSection>
  )
}

export function SheetSection() {
  return (
    <KitSection title="Sheet" intro="Inspect or edit beside the page. Non-modal sheets keep the page usable; F6 moves between them." source={`${SRC_BASE} Base UI Dialog as a side sheet.`}>
      <Row>
        <Sheet>
          <SheetTrigger render={<Button variant="secondary" data-kit-open="sheet" />}>Filters</SheetTrigger>
          <SheetContent size="sm">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Narrow the list.</SheetDescription>
            </SheetHeader>
            <SheetBody>
              <TextField label="Topic" placeholder="Graphs" />
            </SheetBody>
            <SheetFooter>
              <Button variant="secondary">Clear</Button>
              <Button>Show 42 problems</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
        <Sheet modal={false}>
          <SheetTrigger render={<Button variant="secondary" />}>Ask (non-modal, resizable)</SheetTrigger>
          <SheetContent size="md" resizeId="kit-ask" minimise={{ label: 'Ask', icon: <MessageSquare /> }}>
            <SheetHeader>
              <SheetTitle>Ask</SheetTitle>
              <SheetDescription>The page beside stays usable.</SheetDescription>
            </SheetHeader>
            <SheetBody>
              <TextField label="Your question" multiline rows={4} />
            </SheetBody>
          </SheetContent>
        </Sheet>
      </Row>
      <Note>Drag the left edge, or focus it and press ← / →, to resize (320–720px, remembered on this device). Minimise folds it to a 40px strip.</Note>
    </KitSection>
  )
}

export function DrawerSection() {
  return (
    <KitSection title="Drawer" intro="The phone's sheet: a handle, swipe down to close, two snap points." source={`${SRC_BASE} Base UI Drawer (replaces vaul).`}>
      <Drawer>
        <DrawerTrigger render={<Button variant="secondary" data-kit-open="drawer" />}>Open drawer</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Share this lesson</DrawerTitle>
            <DrawerDescription>Send the link to a friend.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <Button>Copy link</Button>
            <Button variant="secondary">WhatsApp</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </KitSection>
  )
}

export function ToastSection() {
  return (
    <KitSection title="Toast" intro="Only Undo and background events. Errors show inline instead." source="Sonner 2.0.8 (MIT) in unstyled mode with the kit's classes; lib/undo.ts.">
      <Row>
        <Button variant="secondary" data-kit-open="toast" onClick={() => toastUndo('Note deleted', () => toast('Note restored'))}>
          Delete a note (Undo)
        </Button>
        <Button variant="secondary" onClick={() => toast('Upload finished', { description: 'binary-search.mp4 · 12 MB' })}>
          Background event
        </Button>
        <Button variant="secondary" onClick={() => toast.success('Connection back')}>
          Success
        </Button>
      </Row>
      <Note>F8 moves focus to the toasts. While an Undo shows, ⌘Z runs it. Undo stays 6s; pointer rest pauses it.</Note>
    </KitSection>
  )
}

export function CommandSection() {
  return (
    <KitSection title="Command list" intro="The look of the ⌘K palette: no open animation, a shortcut on every row." source="cmdk 1.1.1 (MIT) through shadcn/ui's Command (MIT).">
      <div className="kit-command">
        <Command>
          <CommandInput placeholder="Search lessons, actions, people…" />
          <CommandList>
            <CommandEmpty>No results</CommandEmpty>
            <CommandGroup heading="Go to">
              <CommandItem>
                Courses<CommandShortcut>G C</CommandShortcut>
              </CommandItem>
              <CommandItem>
                Past questions<CommandShortcut>G P</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandGroup heading="Actions">
              <CommandItem>
                New note<CommandShortcut>N</CommandShortcut>
              </CommandItem>
              <CommandItem disabled>
                Start a test<CommandShortcut>T</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
          <CommandFooter>↵ open · ⌘↵ new tab · esc close</CommandFooter>
        </Command>
      </div>
      <Note>Groups are parted by their headings, not by CommandSeparator: cmdk gives a separator role="separator" inside the listbox, which screen readers do not expect there.</Note>
    </KitSection>
  )
}
