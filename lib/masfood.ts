// ---------------------------------------------------------------------------
// Types — designed to map cleanly onto a future relational database schema.
// ---------------------------------------------------------------------------

export type Weather = "cerah" | "hujan"

/** A single delivery order made during a working day. */
export interface Order {
  id: string
  /** ISO date (YYYY-MM-DD) this order belongs to. */
  date: string
  location: string
  places: number
  weather: Weather
  grossFee: number
  tips: number
  adminCut: number
  weatherSurcharge: number
  placesSurcharge: number
  netFee: number
  /** Real-time clock captured at submission, formatted HH:mm. */
  time: string
  createdAt: number
}

export type DayStatus = "work" | "off" | "closed"

/** A record for one calendar day. */
export interface DailyRecord {
  date: string // YYYY-MM-DD
  status: DayStatus
  orders: Order[]
  totalNet: number
  totalAdminCut: number
  closedAt?: number
}

/** A settlement summary for a Monday–Sunday week. */
export interface WeeklySummary {
  weekStart: string // Monday YYYY-MM-DD
  weekEnd: string // Sunday YYYY-MM-DD
  totalAdminCut: number
  totalNet: number
  workedDays: number
  offDays: number
  weeklyCharge: number
  totalSettlement: number
  complete: boolean
}

export const WEEKLY_CHARGE = 15000

// ---------------------------------------------------------------------------
// Calculation logic
// ---------------------------------------------------------------------------

export function calcAdminCut(gross: number): number {
  if (gross >= 6000 && gross <= 8000) return 2000
  if (gross >= 9000 && gross <= 10000) return 3000
  if (gross >= 11000 && gross <= 15000) return 4000
  if (gross > 15000) return 5000
  return 0
}

export function calcWeatherSurcharge(weather: Weather): number {
  return weather === "hujan" ? 1000 : 0
}

export function calcPlacesSurcharge(places: number): number {
  return places > 1 ? (places - 1) * 1000 : 0
}

export interface OrderCalc {
  adminCut: number
  weatherSurcharge: number
  placesSurcharge: number
  netFee: number
}

export function calcOrder(input: {
  grossFee: number
  tips: number
  places: number
  weather: Weather
}): OrderCalc {
  const adminCut = calcAdminCut(input.grossFee)
  const weatherSurcharge = calcWeatherSurcharge(input.weather)
  const placesSurcharge = calcPlacesSurcharge(input.places)
  const netFee =
    input.grossFee - adminCut + weatherSurcharge + placesSurcharge + input.tips
  return { adminCut, weatherSurcharge, placesSurcharge, netFee }
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

export function formatRupiah(value: number): string {
  return "Rp " + Math.round(value).toLocaleString("id-ID")
}

export function toDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d)
}

const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]
const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
]

export function formatLongDate(key: string): string {
  const d = parseDateKey(key)
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`
}

export function monthLabel(year: number, month: number): string {
  return `${MONTH_NAMES[month]} ${year}`
}

export function nowClock(): string {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
}

// ---------------------------------------------------------------------------
// Week helpers (Monday–Sunday)
// ---------------------------------------------------------------------------

/** Returns the Monday of the week containing the given date. */
export function getMonday(d: Date): Date {
  const date = new Date(d)
  const day = date.getDay() // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day
  date.setDate(date.getDate() + diff)
  date.setHours(0, 0, 0, 0)
  return date
}

export function getWeekDates(monday: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
}

// ---------------------------------------------------------------------------
// Persistence (localStorage)
// ---------------------------------------------------------------------------

export const STORAGE_KEY = "masfood:records:v1"

export type RecordMap = Record<string, DailyRecord>

export function loadRecords(): RecordMap {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as RecordMap
  } catch {
    return {}
  }
}

export function saveRecords(records: RecordMap): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {
    // ignore quota / serialization errors
  }
}

export function recomputeTotals(orders: Order[]): {
  totalNet: number
  totalAdminCut: number
} {
  return orders.reduce(
    (acc, o) => {
      acc.totalNet += o.netFee
      acc.totalAdminCut += o.adminCut
      return acc
    },
    { totalNet: 0, totalAdminCut: 0 },
  )
}

export function buildWeeklySummary(
  monday: Date,
  records: RecordMap,
): WeeklySummary {
  const dates = getWeekDates(monday)
  let totalAdminCut = 0
  let totalNet = 0
  let workedDays = 0
  let offDays = 0
  let recordedDays = 0

  for (const d of dates) {
    const rec = records[toDateKey(d)]
    if (!rec) continue
    recordedDays++
    if (rec.status === "off") {
      offDays++
    } else {
      workedDays++
      totalAdminCut += rec.totalAdminCut
      totalNet += rec.totalNet
    }
  }

  return {
    weekStart: toDateKey(dates[0]),
    weekEnd: toDateKey(dates[6]),
    totalAdminCut,
    totalNet,
    workedDays,
    offDays,
    weeklyCharge: WEEKLY_CHARGE,
    totalSettlement: totalAdminCut + WEEKLY_CHARGE,
    complete: recordedDays === 7,
  }
}
