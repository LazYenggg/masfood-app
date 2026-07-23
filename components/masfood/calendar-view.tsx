"use client"

import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react"
import { useMemo } from "react"
import { Button } from "@/components/ui/button"
import {
  type RecordMap,
  formatRupiah,
  monthLabel,
  toDateKey,
} from "@/lib/masfood"
import { cn } from "@/lib/utils"

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]

interface CalendarViewProps {
  year: number
  month: number // 0-11
  records: RecordMap
  onPrev: () => void
  onNext: () => void
  onSelectDate: (dateKey: string) => void
}

export function CalendarView({
  year,
  month,
  records,
  onPrev,
  onNext,
  onSelectDate,
}: CalendarViewProps) {
  const todayKey = toDateKey(new Date())

  const cells = useMemo(() => {
    const first = new Date(year, month, 1)
    // Convert Sunday-start (0) to Monday-start index (0 = Monday)
    const startOffset = (first.getDay() + 6) % 7
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const list: (string | null)[] = []
    for (let i = 0; i < startOffset; i++) list.push(null)
    for (let d = 1; d <= daysInMonth; d++) {
      list.push(toDateKey(new Date(year, month, d)))
    }
    while (list.length % 7 !== 0) list.push(null)
    return list
  }, [year, month])

  return (
    <section className="rounded-2xl border border-border bg-card p-3 sm:p-5">
      <header className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <CalendarDays className="size-5" />
          </span>
          <h2 className="font-display text-lg font-semibold sm:text-xl">
            {monthLabel(year, month)}
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="icon-sm" onClick={onPrev} aria-label="Bulan sebelumnya">
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon-sm" onClick={onNext} aria-label="Bulan berikutnya">
            <ChevronRight />
          </Button>
        </div>
      </header>

      <div className="mb-2 grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className="py-1 text-center text-xs font-medium text-muted-foreground"
          >
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((key, i) => {
          if (!key) return <div key={`empty-${i}`} aria-hidden="true" />
          const day = Number(key.split("-")[2])
          const rec = records[key]
          const isToday = key === todayKey
          const status = rec?.status

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDate(key)}
              aria-label={`Tanggal ${day}`}
              className={cn(
                "group relative flex aspect-square flex-col items-center justify-start rounded-xl border p-1 text-left transition-all hover:-translate-y-0.5 hover:border-primary/60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-1.5",
                "border-border bg-secondary/30",
                status === "off" && "border-destructive/40 bg-destructive/10",
                status === "closed" && "border-primary/50 bg-primary/10",
                status === "work" && "border-accent/50 bg-accent/10",
                isToday && "ring-2 ring-primary/70",
              )}
            >
              <span
                className={cn(
                  "text-xs font-semibold sm:text-sm",
                  status === "off" && "text-destructive",
                  status === "closed" && "text-primary",
                )}
              >
                {day}
              </span>

              {status === "off" && (
                <span className="mt-auto hidden text-[10px] font-medium text-destructive sm:block">
                  Libur
                </span>
              )}
              {status === "work" && (
                <span className="mt-auto hidden text-[10px] font-medium text-accent sm:block">
                  Aktif
                </span>
              )}
              {status === "closed" && rec && (
                <span className="mt-auto hidden text-[10px] font-semibold leading-tight text-primary sm:block">
                  {formatRupiah(rec.totalNet).replace("Rp ", "")}
                </span>
              )}

              {/* Mobile dot indicators */}
              {status && (
                <span
                  className={cn(
                    "mt-auto size-1.5 rounded-full sm:hidden",
                    status === "off" && "bg-destructive",
                    status === "work" && "bg-accent",
                    status === "closed" && "bg-primary",
                  )}
                  aria-hidden="true"
                />
              )}
            </button>
          )
        })}
      </div>

      <Legend />
    </section>
  )
}

function Legend() {
  const items = [
    { label: "Aktif", cls: "bg-accent" },
    { label: "Close Order", cls: "bg-primary" },
    { label: "Libur", cls: "bg-destructive" },
  ]
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3">
      {items.map((it) => (
        <div key={it.label} className="flex items-center gap-1.5">
          <span className={cn("size-2.5 rounded-full", it.cls)} aria-hidden="true" />
          <span className="text-xs text-muted-foreground">{it.label}</span>
        </div>
      ))}
    </div>
  )
}
