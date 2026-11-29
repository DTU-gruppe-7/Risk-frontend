import type { MissionCardDto } from '../types'
import { PrimaryButton } from '../../../ui/buttons'
import { ModalDialog } from '../../../ui/dialogs'

/** The player's secret mission, shown until they press OK (see useMissionIntro). */
export default function MissionDialog({
  missions,
  onOk,
}: {
  missions: MissionCardDto[]
  onOk: () => void
}) {
  return (
    <ModalDialog
      eyebrow="Hemmelig mission"
      title="Din mission"
      actions={
        <PrimaryButton type="button" autoFocus onClick={onOk}>
          OK
        </PrimaryButton>
      }
    >
      <div className="flex flex-col gap-3">
        {missions.map((mission) => (
          <div key={mission.id}>
            <p className="text-lg font-semibold">{mission.title}</p>
            <p className="text-sm text-stone-300">{mission.description}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-stone-400">
        Hold den hemmelig. Du kan altid se den igen under fanen «Mission».
      </p>
    </ModalDialog>
  )
}
