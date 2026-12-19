/* /kit: the base parts (docs/redesign/01 §11.1–11.16, §11.30). */
import { useState } from 'react'
import { Button } from '@/components/sc/button'
import { TextField } from '@/components/sc/text-field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/sc/select'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/sc/combobox'
import { Checkbox } from '@/components/sc/checkbox'
import { RadioChoice, RadioGroup } from '@/components/sc/radio-group'
import { Switch, SwitchField } from '@/components/sc/switch'
import { Slider } from '@/components/sc/slider'
import { Segmented } from '@/components/sc/segmented'
import { Toggle } from '@/components/sc/toggle'
import { ToggleGroup, ToggleGroupItem } from '@/components/sc/toggle-group'
import { Label } from '@/components/sc/label'
import { Separator } from '@/components/sc/separator'
import { Spinner } from '@/components/sc/spinner'
import { Kbd, KbdShortcut } from '@/components/sc/kbd'
import { Badge } from '@/components/sc/badge'
import { Meter3, Status } from '@/components/sc/status'
import { Tabs, TabsContent, TabsList, TabsTrigger, TabCount, TabsNav, TabsNavLink } from '@/components/sc/tabs'
import { AvatarGroup, AvatarGroupCount, PersonAvatar } from '@/components/sc/avatar'
import { Bold, Eye, Italic, Plus, Search, Settings, Underline } from '@/components/icon/lucide'
import { Cell, Demo, KitSection, Note, Row, StateGrid } from '../kit'

const SRC = 'shadcn/ui on Base UI (MIT), regenerated in the "nova" style; Ink layer in styles/ink-kit.css.'

export function ButtonSection() {
  const [busy, setBusy] = useState(false)
  return (
    <KitSection title="Button" intro="Starts one action. One primary per screen." source={SRC}>
      <Demo title="Variants">
        <Row>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="danger-solid">Delete</Button>
          <Button variant="link">Link</Button>
        </Row>
      </Demo>
      <Demo title="Sizes">
        <Row>
          <Button size="sm" variant="secondary">Small</Button>
          <Button variant="secondary">Medium</Button>
          <Button size="lg" variant="secondary">Large</Button>
          <Button size="icon-sm" variant="ghost" aria-label="Settings">
            <Settings />
          </Button>
          <Button size="icon" variant="ghost" aria-label="Search">
            <Search />
          </Button>
          <Button size="icon-lg" variant="secondary" aria-label="Add">
            <Plus />
          </Button>
        </Row>
      </Demo>
      <Demo title="States">
        <StateGrid>
          <Cell label="Rest">
            <Button variant="secondary">Save</Button>
          </Cell>
          <Cell label="Disabled (stays focusable)">
            <Button disabled>Save</Button>
          </Cell>
          <Cell label="Loading">
            <Button loading>Saving</Button>
          </Cell>
          <Cell label="With a shortcut">
            <Button variant="secondary" shortcut="$mod+enter">
              Submit
            </Button>
          </Cell>
          <Cell label="Try it">
            <Button
              variant="secondary"
              loading={busy}
              onClick={() => {
                setBusy(true)
                setTimeout(() => setBusy(false), 1200)
              }}
            >
              Run
            </Button>
          </Cell>
        </StateGrid>
        <Note>Hover changes colour only; press scales to 0.97 for 110ms; focus draws the 2px link ring.</Note>
      </Demo>
    </KitSection>
  )
}

export function FieldSection() {
  return (
    <KitSection title="Field and input" intro="One labelled value to type, with help, a counter and its error." source="Base UI Field (MIT) through sc/text-field.tsx.">
      <StateGrid min={240}>
        <Cell label="Rest">
          <TextField label="Display name" description="Shown on your profile." placeholder="Asha Rao" />
        </Cell>
        <Cell label="Required, counter">
          <TextField label="Bio" required maxLength={40} defaultValue="Learning graphs this month." />
        </Cell>
        <Cell label="Invalid">
          <TextField label="Username" defaultValue="asha" error="That name is taken." />
        </Cell>
        <Cell label="Checking">
          <TextField label="Username" defaultValue="asha_r" loading />
        </Cell>
        <Cell label="Disabled">
          <TextField label="Email" defaultValue="asha@example.com" disabled />
        </Cell>
        <Cell label="Read-only">
          <TextField label="Member since" defaultValue="March 2025" readOnly />
        </Cell>
        <Cell label="Adornments">
          <TextField label="Search" type="search" start={<Search />} placeholder="Lessons" />
        </Cell>
        <Cell label="Password">
          <TextField
            label="Password"
            type="password"
            defaultValue="secret123"
            end={
              <Button variant="ghost" size="icon-sm" aria-label="Show password">
                <Eye />
              </Button>
            }
          />
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

export function TextareaSection() {
  return (
    <KitSection title="Textarea" intro="Longer text. ⌘↵ submits its form." source="Base UI Field (MIT) through sc/text-field.tsx.">
      <StateGrid min={260}>
        <Cell label="Rest">
          <TextField label="Your answer" multiline rows={3} placeholder="Explain in two lines" />
        </Cell>
        <Cell label="Counter near the limit">
          <TextField label="Note" multiline rows={3} maxLength={60} defaultValue="Binary search needs a sorted array and halves the range." />
        </Cell>
        <Cell label="Invalid">
          <TextField label="Note" multiline rows={3} error="Write at least ten words." />
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

const LANGS = [
  { value: 'cpp', label: 'C++' },
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'js', label: 'JavaScript' },
  { value: 'c', label: 'C' },
]

export function SelectSection() {
  const [v, setV] = useState('cpp')
  return (
    <KitSection title="Select" intro="One choice from a short list. A sheet on phones." source={`${SRC} Base UI Select.`}>
      <StateGrid min={200}>
        <Cell label="Rest">
          <Select items={LANGS} value={v} onValueChange={(x) => setV(String(x))}>
            <SelectTrigger aria-label="Language" data-kit-open="select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGS.map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Cell>
        <Cell label="Disabled">
          <Select items={LANGS} value="python" disabled>
            <SelectTrigger aria-label="Language (disabled)">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGS.map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Cell>
        <Cell label="Small">
          <Select items={LANGS} value={v} onValueChange={(x) => setV(String(x))}>
            <SelectTrigger size="sm" aria-label="Language (small)">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGS.map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

const TOPICS = ['Arrays', 'Binary search', 'Graphs', 'Greedy', 'Hashing', 'Heaps', 'Linked lists', 'Recursion', 'Sorting', 'Trees', 'Tries']

export function ComboboxSection() {
  return (
    <KitSection title="Combobox" intro="Type to find one item in a long list." source="shadcn/ui base registry combobox.tsx (MIT) on Base UI Combobox.">
      <Demo title="Search a topic">
        <div className="kit-narrow">
          <Combobox items={TOPICS}>
            <ComboboxInput placeholder="Find a topic" showSearch aria-label="Topic" />
            <ComboboxContent>
              <ComboboxEmpty>No topic matches</ComboboxEmpty>
              <ComboboxList>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>
      </Demo>
    </KitSection>
  )
}

export function CheckboxSection() {
  return (
    <KitSection title="Checkbox" intro="On or off for one item in a list of choices." source={`${SRC} Base UI Checkbox.`}>
      <StateGrid>
        <Cell label="Off">
          <Label className="kit-inline">
            <Checkbox /> Show hints
          </Label>
        </Cell>
        <Cell label="On">
          <Label className="kit-inline">
            <Checkbox defaultChecked /> Show hints
          </Label>
        </Cell>
        <Cell label="Mixed">
          <Label className="kit-inline">
            <Checkbox indeterminate /> All topics
          </Label>
        </Cell>
        <Cell label="Disabled">
          <Label className="kit-inline">
            <Checkbox disabled defaultChecked /> Locked
          </Label>
        </Cell>
        <Cell label="Invalid">
          <Label className="kit-inline">
            <Checkbox aria-invalid="true" /> I agree
          </Label>
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

export function RadioSection() {
  return (
    <KitSection title="Radio group" intro="One choice from a few, all visible." source={`${SRC} Base UI RadioGroup.`}>
      <RadioGroup defaultValue="week" aria-label="Goal">
        <RadioChoice value="day" label="Daily goal" description="One problem every day." />
        <RadioChoice value="week" label="Weekly goal" description="Five problems by Sunday." />
        <RadioChoice value="none" label="No goal" disabled description="Turned off by your institute." />
      </RadioGroup>
    </KitSection>
  )
}

export function SwitchSection() {
  return (
    <KitSection title="Switch" intro="A setting that applies at once. No pill." source={`${SRC} Base UI Switch.`}>
      <StateGrid min={260}>
        <Cell label="Off / on">
          <Row>
            <Switch aria-label="Off example" />
            <Switch aria-label="On example" defaultChecked />
            <Switch aria-label="Disabled example" disabled />
          </Row>
        </Cell>
        <Cell label="Settings row">
          <SwitchField label="Reduce motion" description="Fades instead of movement." />
        </Cell>
        <Cell label="Settings row with error">
          <SwitchField label="Email alerts" error="Add an email address first." />
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

export function SliderSection() {
  return (
    <KitSection title="Slider" intro="A fader for one number in a range." source={`${SRC} Base UI Slider.`}>
      <StateGrid min={240}>
        <Cell label="With value">
          <Slider defaultValue={60} aria-label="Volume" showValue valueText={(v) => `${v}%`} />
        </Cell>
        <Cell label="Stepped with ticks">
          <Slider defaultValue={1} min={0.5} max={2} step={0.5} ticks showValue aria-label="Speed" valueText={(v) => `${v}×`} />
        </Cell>
        <Cell label="Disabled">
          <Slider defaultValue={30} disabled aria-label="Disabled slider" />
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

export function SegmentedSection() {
  const [view, setView] = useState<'list' | 'map'>('list')
  const [speed, setSpeed] = useState<'0.5' | '1' | '2'>('1')
  return (
    <KitSection title="Segmented control" intro="Switches a mode in place. Selection changes colour only; nothing slides." source="Base UI RadioGroup and Radio (MIT).">
      <Row>
        <Segmented
          label="View"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'list', label: 'List' },
            { value: 'map', label: 'Map' },
          ]}
        />
        <Segmented
          label="Speed"
          size="sm"
          value={speed}
          onValueChange={setSpeed}
          options={[
            { value: '0.5', label: '0.5×' },
            { value: '1', label: '1×' },
            { value: '2', label: '2×', disabled: true },
          ]}
        />
      </Row>
    </KitSection>
  )
}

export function ToggleSection() {
  return (
    <KitSection title="Toggle and toggle group" intro="Pressed or not: formatting, filters." source={`${SRC} Base UI Toggle and ToggleGroup.`}>
      <Row>
        <Toggle aria-label="Bold">
          <Bold />
        </Toggle>
        <Toggle aria-label="Italic" defaultPressed>
          <Italic />
        </Toggle>
        <ToggleGroup aria-label="Text style" multiple defaultValue={['underline']}>
          <ToggleGroupItem value="bold" aria-label="Bold">
            <Bold />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic">
            <Italic />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline">
            <Underline />
          </ToggleGroupItem>
        </ToggleGroup>
      </Row>
    </KitSection>
  )
}

export function LabelSection() {
  return (
    <KitSection title="Label, separator, spinner, kbd" intro="The small parts." source={SRC}>
      <StateGrid min={200}>
        <Cell label="Label">
          <Label htmlFor="kit-l">Display name</Label>
          <input id="kit-l" className="sr-only" />
        </Cell>
        <Cell label="Separator">
          <div className="kit-sep">
            <span>Before</span>
            <Separator />
            <span>After</span>
          </div>
        </Cell>
        <Cell label="Spinner">
          <Row>
            <Spinner />
          </Row>
        </Cell>
        <Cell label="Kbd">
          <Row>
            <Kbd>K</Kbd>
            <KbdShortcut keys="$mod+k" />
            <KbdShortcut keys="shift+enter" />
          </Row>
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

export function BadgeSection() {
  return (
    <KitSection title="Badge and status" intro="Labels and states. A state is always an icon and a word, never colour alone." source={SRC}>
      <Demo title="Badges">
        <Row>
          <Badge>Draft</Badge>
          <Badge variant="secondary">GATE 2024</Badge>
          <Badge variant="outline">Easy</Badge>
          <Badge variant="count">12</Badge>
        </Row>
      </Demo>
      <Demo title="Status">
        <Row>
          <Status tone="ok">Accepted</Status>
          <Status tone="err">Wrong answer</Status>
          <Status tone="warn">Time limit</Status>
          <Status tone="info">Queued</Status>
          <Status tone="pending">Not tried</Status>
          <Status tone="ok" solo>
            Passed
          </Status>
        </Row>
      </Demo>
      <Demo title="Difficulty">
        <Row>
          <Meter3 level={1} label="Easy · 900" />
          <Meter3 level={2} label="Medium · 1450" />
          <Meter3 level={3} label="Hard · 2100" />
        </Row>
      </Demo>
    </KitSection>
  )
}

export function TabsSection() {
  return (
    <KitSection title="Tabs" intro="Views of one thing. The current tab is underlined in link colour." source={`${SRC} Base UI Tabs.`}>
      <Demo title="In-page tabs">
        <Tabs defaultValue="lessons">
          <TabsList aria-label="Subject">
            <TabsTrigger value="lessons">Lessons</TabsTrigger>
            <TabsTrigger value="questions">
              Questions <TabCount>214</TabCount>
            </TabsTrigger>
            <TabsTrigger value="plan">Plan</TabsTrigger>
            <TabsTrigger value="board" disabled>
              Leaderboard
            </TabsTrigger>
          </TabsList>
          <TabsContent value="lessons">
            <p className="kit-p">Twelve chapters, one click from the reader.</p>
          </TabsContent>
          <TabsContent value="questions">
            <p className="kit-p">Every worked example and past question.</p>
          </TabsContent>
          <TabsContent value="plan">
            <p className="kit-p">Your plan for this subject.</p>
          </TabsContent>
        </Tabs>
      </Demo>
      <Demo title="Tabs that are links">
        <TabsNav label="GATE">
          <TabsNavLink href="#home" current>
            Home
          </TabsNavLink>
          <TabsNavLink href="#pyqs">Past questions</TabsNavLink>
          <TabsNavLink href="#tests">Tests</TabsNavLink>
        </TabsNav>
      </Demo>
    </KitSection>
  )
}

export function AvatarSection() {
  return (
    <KitSection title="Avatar" intro="A person: their photo or a monogram on a neutral tile. No cartoon avatars." source={`${SRC} Base UI Avatar; monogram rules in sc/monogram.ts.`}>
      <Demo title="Sizes">
        <Row>
          <PersonAvatar name="Asha Rao" id={1} size="xs" />
          <PersonAvatar name="Vikram Singh" id={2} size="sm" />
          <PersonAvatar name="Meera Iyer" id={3} />
          <PersonAvatar name="आदित्य वर्मा" id={4} size="lg" />
          <PersonAvatar name="Ravi" id={5} size="xl" />
          <PersonAvatar name="Kiran Das" id={6} size="2xl" />
        </Row>
      </Demo>
      <Demo title="Photo, failed photo, group">
        <Row>
          <PersonAvatar name="Broken photo" id={8} src="/does-not-exist.png" size="lg" />
          <AvatarGroup>
            <PersonAvatar name="Asha Rao" id={1} />
            <PersonAvatar name="Vikram Singh" id={2} />
            <PersonAvatar name="Meera Iyer" id={3} />
            <PersonAvatar name="Kiran Das" id={6} />
            <AvatarGroupCount>+12</AvatarGroupCount>
          </AvatarGroup>
        </Row>
        <Note>A photo that fails falls back to the monogram. Presence is a word in the row ("Online"), never a dot on the avatar.</Note>
      </Demo>
    </KitSection>
  )
}
