"use client"

import { Bike, CalendarOff } from "lucide-react"
import { Modal } from "@/components/masfood/modal"
import { formatLongDate } from "@/lib/masfood"

interface DayTypeDialogProps {
  dateKey: string | null
  onClose: () => void
  onWork: () => void
  onOff: () => void
}

export function DayTypeDialog({
  dateKey,
  onClose,
  onWork,
  onOff,
}: DayTypeDialogProps) {
  return (
    <Modal
      open={!!dateKey}
      onClose={onClose}
      title="Pilih jenis hari"
      description={dateKey ? formatLongDate(dateKey) : undefined}
    >
      <div className="grid gap-3">
        <button
          type="button"
          onClick={onWork}
          className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Bike className="size-5" />
          </span>
          <span>
            <span className="block font-display font-semibold">
              Buat catatan order harian
            </span>
            <span className="block text-sm text-muted-foreground">
              Mulai hari kerja & catat setiap order
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onOff}
          className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-destructive/60 hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-destructive/15 text-destructive">
            <CalendarOff className="size-5" />
          </span>
          <span>
            <span className="block font-display font-semibold">Libur</span>
            <span className="block text-sm text-muted-foreground">
              Tandai hari ini sebagai hari libur
            </span>
          </span>
        </button>
      </div>
    </Modal>
  )
}
