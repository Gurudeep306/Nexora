/* /kit: a full form with validation (docs/redesign/01 §14.5 "forms"). */
import { useState } from 'react'
import { Button } from '@/components/sc/button'
import { TextField } from '@/components/sc/text-field'
import { RadioChoice, RadioGroup } from '@/components/sc/radio-group'
import { SwitchField } from '@/components/sc/switch'
import { Checkbox } from '@/components/sc/checkbox'
import { Label } from '@/components/sc/label'
import { Separator } from '@/components/sc/separator'
import { Status } from '@/components/sc/status'
import { KitSection } from '../kit'

export function FormsSection() {
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [agree, setAgree] = useState(false)
  const [agreeErr, setAgreeErr] = useState(false)
  return (
    <KitSection title="A full form" intro="Labels above fields, errors on blur and on submit, one primary button." source="The kit's own parts.">
      <form
        className="kit-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (!agree) {
            setAgreeErr(true)
            return
          }
          setBusy(true)
          setTimeout(() => {
            setBusy(false)
            setSent(true)
          }, 900)
        }}
      >
        <TextField label="Display name" name="name" required validate={(v) => (v.trim().length < 2 ? 'Write at least two letters.' : null)} />
        <TextField label="Email" name="email" type="email" required validate={(v) => (/^\S+@\S+\.\S+$/.test(v) ? null : 'Write an email like name@example.com.')} />
        <TextField label="Bio" name="bio" multiline rows={3} maxLength={160} description="Shown on your profile." />
        <fieldset className="kit-fieldset">
          <legend>Daily goal</legend>
          <RadioGroup defaultValue="one" aria-label="Daily goal">
            <RadioChoice value="one" label="One problem" />
            <RadioChoice value="three" label="Three problems" />
          </RadioGroup>
        </fieldset>
        <SwitchField label="Email me a weekly summary" description="Every Sunday morning." />
        <Separator />
        <div>
          <Label className="kit-inline">
            <Checkbox
              checked={agree}
              aria-invalid={agreeErr || undefined}
              onCheckedChange={(v) => {
                setAgree(!!v)
                setAgreeErr(false)
              }}
            />
            I agree to the study room rules
          </Label>
          {agreeErr && (
            <p className="kit-error" role="alert">
              Tick this to continue.
            </p>
          )}
        </div>
        <div className="kit-form-actions">
          <Button type="reset" variant="ghost">
            Clear
          </Button>
          <Button type="submit" loading={busy}>
            Save profile
          </Button>
        </div>
        <p aria-live="polite">{sent && <Status tone="ok">Saved</Status>}</p>
      </form>
    </KitSection>
  )
}
