/* The dropdown pack (components/sc/dropdown.tsx): every dropdown on the site, one look. */
import { useState } from 'react'
import { Dropdown, ActionMenu, MoreMenu, PickMenu } from '@/components/sc/dropdown'
import { Button } from '@/components/sc/button'
import { ArrowUpDown, BookOpen, ChevronDown, Code2, Copy, FileText, Languages, Link2, Pencil, Pin, Share2, Trash2 } from '@/components/icon/lucide'
import { Cell, KitSection, Note, StateGrid } from '../kit'

const SRC =
  'The dropdown pack (components/sc/dropdown.tsx) on Base UI Select, Combobox and Menu (MIT) through the kit’s shadcn/ui parts; rows after Vercel Geist’s Menu (prefix, suffix, sections, locked rows) and Linear’s menus (shortcuts in rows). Styles: styles/ink-dropdown.css.'

const SORTS = [
  { value: 'new', label: 'Newest first' },
  { value: 'old', label: 'Oldest first' },
  { value: 'hard', label: 'Hardest first' },
  { value: 'easy', label: 'Easiest first' },
]

const LANGS = [
  {
    value: 'cpp',
    label: 'C++',
    icon: <Code2 />,
    description: 'Speed with abstractions: STL, contests',
  },
  {
    value: 'python',
    label: 'Python',
    icon: <Code2 />,
    description: 'Readable, everywhere',
  },
  {
    value: 'java',
    label: 'Java',
    icon: <Code2 />,
    description: 'Classes, the JVM, interviews',
  },
  {
    value: 'c',
    label: 'C',
    icon: <Code2 />,
    description: 'Close to the machine',
    disabled: true,
  },
]

const SUBJECTS = [
  'Algorithms',
  'Compiler design',
  'Computer networks',
  'Computer organisation',
  'Databases',
  'Data structures',
  'Digital logic',
  'Discrete maths',
  'Engineering maths',
  'General aptitude',
  'Operating systems',
  'Programming in C',
  'Theory of computation',
].map((s, i) => ({
  value: s.toLowerCase().replace(/\s+/g, '-'),
  label: s,
  hint: String(40 + ((i * 37) % 260)),
  group: i < 6 ? 'Core' : 'More',
}))

export function DropdownSection() {
  const [sort, setSort] = useState('new')
  const [lang, setLang] = useState('cpp')
  const [subject, setSubject] = useState('')
  const [read, setRead] = useState('en')
  const [pinned, setPinned] = useState(true)
  const [view, setView] = useState('list')
  return (
    <KitSection title="Dropdowns" intro="One pack for every dropdown: choose a value, run an action, pick a mode. A sheet with large rows on phones." source={SRC}>
      <StateGrid min={240}>
        <Cell label="Dropdown">
          <Dropdown aria-label="Sort" value={sort} onValueChange={setSort} options={SORTS} />
        </Cell>
        <Cell label="With a prefix and glyph">
          <Dropdown aria-label="Sort" prefix="Sort" icon={<ArrowUpDown />} value={sort} onValueChange={setSort} options={SORTS} />
        </Cell>
        <Cell label="Rows with a second line">
          <Dropdown aria-label="Language" value={lang} onValueChange={setLang} options={LANGS} />
        </Cell>
        <Cell label="Long list: search, groups, counts">
          <Dropdown aria-label="Subject" placeholder="All subjects" icon={<BookOpen />} value={subject} onValueChange={setSubject} options={SUBJECTS} />
        </Cell>
        <Cell label="Small, quiet (toolbars)">
          <Dropdown aria-label="Sort" size="sm" variant="quiet" value={sort} onValueChange={setSort} options={SORTS} />
        </Cell>
        <Cell label="From <option> children">
          <Dropdown aria-label="Period" defaultValue="week">
            <option value="day">Today</option>
            <option value="week">This week</option>
            <optgroup label="Longer">
              <option value="month">This month</option>
              <option value="all">All time</option>
            </optgroup>
          </Dropdown>
        </Cell>
        <Cell label="Disabled">
          <Dropdown aria-label="Sort (disabled)" value="new" options={SORTS} disabled />
        </Cell>
        <Cell label="Action menu">
          <ActionMenu
            align="start"
            trigger={
              <Button variant="secondary">
                Actions <ChevronDown aria-hidden="true" />
              </Button>
            }
            items={[
              { label: 'Edit', icon: <Pencil />, shortcut: 'E' },
              { label: 'Copy link', icon: <Link2 />, shortcut: '⌘C' },
              {
                label: 'Duplicate',
                icon: <Copy />,
                description: 'A copy you can change',
              },
              {
                kind: 'sub',
                label: 'Share',
                icon: <Share2 />,
                items: [{ label: 'WhatsApp' }, { label: 'Telegram' }, { label: 'Email' }],
              },
              { kind: 'separator' },
              {
                kind: 'check',
                label: 'Pinned',
                icon: <Pin />,
                checked: pinned,
                onCheckedChange: setPinned,
              },
              {
                kind: 'radio',
                label: 'View',
                value: view,
                onValueChange: setView,
                options: [
                  { value: 'list', label: 'List' },
                  { value: 'grid', label: 'Grid' },
                ],
              },
              { kind: 'separator' },
              {
                label: 'Export',
                icon: <FileText />,
                disabled: true,
                reason: 'Only staff can export',
              },
              { label: 'Delete', icon: <Trash2 />, danger: true },
            ]}
          />
        </Cell>
        <Cell label="More menu (⋯)">
          <MoreMenu
            items={[
              { label: 'Open in a new tab', href: '/kit' },
              { label: 'Report a problem', icon: <FileText /> },
            ]}
          />
        </Cell>
        <Cell label="Pick menu">
          <PickMenu
            label="Reading language"
            icon={<Languages />}
            value={read}
            onValueChange={setRead}
            options={[
              { value: 'en', label: 'English' },
              { value: 'hinglish', label: 'Hinglish' },
              { value: 'hi', label: 'हिंदी', lang: 'hi', hint: 'soon' },
            ]}
          />
        </Cell>
      </StateGrid>
      <Note>
        Dropdown replaces every &lt;select&gt;: it takes the same &lt;option&gt; children and onChange, so a page changes one name. Above twelve options it grows a search field
        that matches every word, in any order, and marks the match. ActionMenu takes a list of rows (icons, a second line, shortcuts, links, submenus, ticks, choices, danger and
        locked rows with the reason in a tooltip) and tidies stray separators.
      </Note>
    </KitSection>
  )
}
