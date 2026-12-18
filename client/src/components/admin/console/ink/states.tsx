import { Eye, Lock } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'

/** A section this staff member can't open, reached by its address (06 F0). */
export function NoAccess({ onBack }: { onBack: () => void }) {
  return (
    <div className="aci-empty" role="status">
      <Icon icon={Lock} size={24} />
      <h1 className="aci-empty-title">You don't have access to this section.</h1>
      <p className="aci-empty-text">The owner decides who sees each part of Admin, in Staff access.</p>
      <Button variant="outline" onClick={onBack}>
        Back to Dashboard
      </Button>
    </div>
  )
}

/** View-only access: every control stays visible but the server refuses changes (06 F0). */
export function ReadOnlyNote() {
  return (
    <p className="aci-note" role="note">
      <Icon icon={Eye} size={16} />
      <span>You can view this section. Ask the owner to change it.</span>
    </p>
  )
}
