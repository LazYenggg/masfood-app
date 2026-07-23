"use client"

import { Bike, CalendarDays, LogOut, Receipt } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { CalendarView } from "@/components/masfood/calendar-view"
import { DailyDashboard } from "@/components/masfood/daily-dashboard"
import { DaySummaryDialog } from "@/components/masfood/day-summary-dialog"
import { DayTypeDialog } from "@/components/masfood/day-type-dialog"
import { WeeklySummary } from "@/components/masfood/weekly-summary"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { useRecords } from "@/hooks/use-records"
import { getMonday } from "@/lib/masfood"
import { cn } from "@/lib/utils"

type View = "calendar" | "weekly"

export default function Page() {
  const router = useRouter()
  const { user, hydrated: authHydrated, logout } = useAuth()
  const {
    records,
    hydrated,
    markOff,
    startWork,
    addOrder,
    deleteOrder,
    closeDay,
    resetDay,
  } = useRecords()

  // Mock auth guard: unauthenticated visitors are sent to the login page.
  useEffect(() => {
    if (authHydrated && !user) router.replace("/login")
  }, [authHydrated, user, router])

  const now = new Date()
  const [view, setView] = useState<View>("calendar")
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [weekMonday, setWeekMonday] = useState(() => getMonday(now))

  // Dialog / navigation state
  const [typeDialogDate, setTypeDialogDate] = useState<string | null>(null)
  const [summaryDate, setSummaryDate] = useState<string | null>(null)
  const [activeDate, setActiveDate] = useState<string | null>(null)

  function handleSelectDate(dateKey: string) {
    const rec = records[dateKey]
    if (!rec) {
      setTypeDialogDate(dateKey)
    } else if (rec.status === "off" || rec.status === "closed") {
      setSummaryDate(dateKey)
    } else {
      setActiveDate(dateKey)
    }
  }

  function prevMonth() {
    setMonth((m) => {
      if (m === 0) {
        setYear((y) => y - 1)
        return 11
      }
      return m - 1
    })
  }

  function nextMonth() {
    setMonth((m) => {
      if (m === 11) {
        setYear((y) => y + 1)
        return 0
      }
      return m + 1
    })
  }

  function shiftWeek(deltaDays: number) {
    setWeekMonday((prev) => {
      const d = new Date(prev)
      d.setDate(d.getDate() + deltaDays)
      return getMonday(d)
    })
  }

  const activeRecord = activeDate ? records[activeDate] : null
  const summaryRecord = summaryDate ? records[summaryDate] : null

  // Avoid flashing the app before the session is known / redirect fires.
  if (!authHydrated || !user) {
    return (
      <main className="flex min-h-svh w-full items-center justify-center px-4">
        <p className="text-sm text-muted-foreground">Memuat...</p>
      </main>
    )
  }

  return (
    <main className="mx-auto min-h-svh w-full max-w-2xl px-4 pb-16 pt-6 sm:px-6">
      <Header
        userName={user.name}
        onLogout={() => {
          logout()
          router.replace("/login")
        }}
      />

      {activeRecord ? (
        <DailyDashboard
          record={activeRecord}
          onBack={() => setActiveDate(null)}
          onAddOrder={(input) => addOrder(activeRecord.date, input)}
          onDeleteOrder={(id) => deleteOrder(activeRecord.date, id)}
          onCloseDay={() => {
            closeDay(activeRecord.date)
            setActiveDate(null)
          }}
        />
      ) : (
        <>
          <ViewTabs view={view} onChange={setView} />

          {!hydrated ? (
            <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              Memuat data...
            </div>
          ) : view === "calendar" ? (
            <CalendarView
              year={year}
              month={month}
              records={records}
              onPrev={prevMonth}
              onNext={nextMonth}
              onSelectDate={handleSelectDate}
            />
          ) : (
            <WeeklySummary
              monday={weekMonday}
              records={records}
              onPrev={() => shiftWeek(-7)}
              onNext={() => shiftWeek(7)}
            />
          )}
        </>
      )}

      <DayTypeDialog
        dateKey={typeDialogDate}
        onClose={() => setTypeDialogDate(null)}
        onWork={() => {
          if (!typeDialogDate) return
          startWork(typeDialogDate)
          setActiveDate(typeDialogDate)
          setTypeDialogDate(null)
        }}
        onOff={() => {
          if (!typeDialogDate) return
          markOff(typeDialogDate)
          setTypeDialogDate(null)
        }}
      />

      <DaySummaryDialog
        record={summaryRecord}
        onClose={() => setSummaryDate(null)}
        onReset={() => {
          if (!summaryDate) return
          resetDay(summaryDate)
          setSummaryDate(null)
        }}
      />
    </main>
  )
}

function Header({
  userName,
  onLogout,
}: {
  userName: string
  onLogout: () => void
}) {
  return (
    <header className="mb-5 flex items-center gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <Bike className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-2xl font-extrabold leading-none tracking-tight">
          Mas<span className="text-primary">Food</span>
        </h1>
        <p className="mt-1 truncate text-sm text-muted-foreground">
          Halo, <span className="text-foreground">{userName}</span>
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onLogout}
        className="shrink-0"
      >
        <LogOut className="size-4" />
        <span className="hidden sm:inline">Keluar</span>
      </Button>
    </header>
  )
}

function ViewTabs({
  view,
  onChange,
}: {
  view: View
  onChange: (v: View) => void
}) {
  const tabs: { id: View; label: string; icon: React.ReactNode }[] = [
    { id: "calendar", label: "Kalender", icon: <CalendarDays className="size-4" /> },
    { id: "weekly", label: "Rekap Mingguan", icon: <Receipt className="size-4" /> },
  ]
  return (
    <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-card p-1.5">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          aria-pressed={view === t.id}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all",
            view === t.id
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {t.icon}
          {t.label}
        </button>
      ))}
    </div>
  )
}
