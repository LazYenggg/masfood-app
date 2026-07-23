"use client"

import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  CircleDashed,
  Receipt,
} from "lucide-react"
import { useMemo } from "react"
import { Button } from "@/components/ui/button"
import {
  type RecordMap,
  buildWeeklySummary,
  formatRupiah,
  getWeekDates,
  parseDateKey,
  toDateKey,
} from "@/lib/masfood"
import { cn } from "@/lib/utils"

const DAY_SHORT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]

interface WeeklySummaryProps {
  monday: Date
  records: RecordMap
  onPrev: () => void
  onNext: () => void
}

export function WeeklySummary({
  monday,
  records,
  onPrev,
  onNext,
}: WeeklySummaryProps) {
  const summary = useMemo(
    () => buildWeeklySummary(monday, records),
    [monday, records],
  )
  const days = useMemo(() => getWeekDates(monday), [monday])

  const rangeLabel = `${parseDateKey(summary.weekStart).getDate()} - ${parseDateKey(
    summary.weekEnd,
  ).getDate()} ${parseDateKey(summary.weekEnd).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  })}`

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-primary">
            Rekap Mingguan
          </p>
          <h2 className="font-display text-lg font-semibold sm:text-xl">
            {rangeLabel}
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="icon-sm" onClick={onPrev} aria-label="Minggu sebelumnya">
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon-sm" onClick={onNext} aria-label="Minggu berikutnya">
            <ChevronRight />
          </Button>
        </div>
      </div>

      {/* Per-day breakdown */}
      <div className="grid gap-1.5 rounded-2xl border border-border bg-card p-3 sm:p-4">
        {days.map((d, i) => {
          const rec = records[toDateKey(d)]
          const label = `${DAY_SHORT[i]}, ${d.getDate()}`
          return (
            <div
              key={toDateKey(d)}
              className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm odd:bg-secondary/30"
            >
              <span className="w-20 shrink-0 font-medium">{label}</span>
              {!rec ? (
                <span className="text-xs text-muted-foreground">
                  Belum dicatat
                </span>
              ) : rec.status === "off" ? (
                <span className="rounded-full bg-destructive/15 px-2 py-0.5 text-xs font-medium text-destructive">
                  Libur
                </span>
              ) : (
                <span className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    Bersih {formatRupiah(rec.totalNet)}
                  </span>
                  <span className="w-24 text-right text-xs font-medium text-destructive">
                    Admin {formatRupiah(rec.totalAdminCut)}
                  </span>
                </span>
              )}
            </div>
          )
        })}
      </div>

      {/* Completion status */}
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm",
          summary.complete
            ? "border-primary/40 bg-primary/10 text-primary"
            : "border-border bg-secondary/40 text-muted-foreground",
        )}
      >
        {summary.complete ? (
          <CheckCircle2 className="size-4" />
        ) : (
          <CircleDashed className="size-4" />
        )}
        {summary.complete
          ? "Minggu ini sudah lengkap (7 hari tercatat)."
          : `Minggu belum lengkap · ${summary.workedDays} hari kerja, ${summary.offDays} libur.`}
      </div>

      {/* Billing receipt */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border bg-secondary/40 px-4 py-3">
          <Receipt className="size-4 text-primary" />
          <h3 className="font-display text-sm font-semibold">
            Setoran untuk Admin
          </h3>
        </div>
        <div className="grid gap-2 p-4 text-sm">
          <ReceiptRow
            label={`Total Potongan Admin (${summary.workedDays} hari kerja)`}
            value={formatRupiah(summary.totalAdminCut)}
          />
          <ReceiptRow
            label="Charge Mingguan (sistem)"
            value={formatRupiah(summary.weeklyCharge)}
          />
          <div className="my-1 border-t border-dashed border-border" />
          <div className="flex items-center justify-between">
            <span className="font-display font-semibold">
              Total Setoran untuk Admin
            </span>
            <span className="font-display text-xl font-bold text-primary">
              {formatRupiah(summary.totalSettlement)}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatRupiah(summary.totalAdminCut)} +{" "}
            {formatRupiah(summary.weeklyCharge)} ={" "}
            {formatRupiah(summary.totalSettlement)}
          </p>
        </div>
      </div>

      {/* Net earnings highlight */}
      <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3">
        <span className="text-sm text-muted-foreground">
          Total Ongkir Bersih Minggu Ini
        </span>
        <span className="font-display text-lg font-bold text-foreground">
          {formatRupiah(summary.totalNet)}
        </span>
      </div>
    </div>
  )
}

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  )
}
