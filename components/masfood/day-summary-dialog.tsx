"use client"

import { CalendarOff, RotateCcw, Wallet, Scissors, Package } from "lucide-react"
import { Modal } from "@/components/masfood/modal"
import { Button } from "@/components/ui/button"
import { type DailyRecord, formatLongDate, formatRupiah } from "@/lib/masfood"

interface DaySummaryDialogProps {
  record: DailyRecord | null
  onClose: () => void
  onReset: () => void
}

export function DaySummaryDialog({
  record,
  onClose,
  onReset,
}: DaySummaryDialogProps) {
  const isOff = record?.status === "off"

  return (
    <Modal
      open={!!record}
      onClose={onClose}
      title={isOff ? "Hari Libur" : "Ringkasan Hari (Close Order)"}
      description={record ? formatLongDate(record.date) : undefined}
    >
      {record && (
        <div className="grid gap-3">
          {isOff ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-destructive/15 text-destructive">
                <CalendarOff className="size-6" />
              </span>
              <p className="text-sm text-muted-foreground">
                Kamu menandai hari ini sebagai libur. Tidak ada order yang tercatat.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  icon={<Wallet className="size-4" />}
                  label="Total Ongkir Bersih"
                  value={formatRupiah(record.totalNet)}
                  accent="primary"
                />
                <StatCard
                  icon={<Scissors className="size-4" />}
                  label="Total Potongan Admin"
                  value={formatRupiah(record.totalAdminCut)}
                  accent="destructive"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Package className="size-4" /> Jumlah order
                </span>
                <span className="font-semibold">{record.orders.length} order</span>
              </div>
            </>
          )}

          <Button
            variant="outline"
            onClick={onReset}
            className="mt-1 w-full"
          >
            <RotateCcw /> Reset catatan hari ini
          </Button>
        </div>
      )}
    </Modal>
  )
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode
  label: string
  value: string
  accent: "primary" | "destructive"
}) {
  return (
    <div
      className={
        accent === "primary"
          ? "rounded-xl border border-primary/40 bg-primary/10 p-3"
          : "rounded-xl border border-destructive/40 bg-destructive/10 p-3"
      }
    >
      <span
        className={
          accent === "primary"
            ? "flex items-center gap-1.5 text-xs font-medium text-primary"
            : "flex items-center gap-1.5 text-xs font-medium text-destructive"
        }
      >
        {icon}
        <span className="text-muted-foreground">{label}</span>
      </span>
      <p className="mt-1.5 font-display text-lg font-bold text-foreground">
        {value}
      </p>
    </div>
  )
}
