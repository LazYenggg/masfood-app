"use client"

import { CloudRain, Minus, Plus, Sun, Scissors, Wallet } from "lucide-react"
import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { type Weather, calcOrder, formatRupiah } from "@/lib/masfood"
import { cn } from "@/lib/utils"

interface OrderFormProps {
  onSubmit: (input: {
    location: string
    places: number
    weather: Weather
    grossFee: number
    tips: number
  }) => void
  disabled?: boolean
}

export function OrderForm({ onSubmit, disabled }: OrderFormProps) {
  const [location, setLocation] = useState("")
  const [places, setPlaces] = useState(1)
  const [weather, setWeather] = useState<Weather>("cerah")
  const [grossFee, setGrossFee] = useState<number>(0)
  const [tips, setTips] = useState<number>(0)

  const calc = useMemo(
    () => calcOrder({ grossFee, tips, places, weather }),
    [grossFee, tips, places, weather],
  )

  const canSubmit = location.trim().length > 0 && grossFee > 0 && !disabled

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    onSubmit({ location: location.trim(), places, weather, grossFee, tips })
    setLocation("")
    setPlaces(1)
    setWeather("cerah")
    setGrossFee(0)
    setTips(0)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5"
    >
      <h3 className="font-display text-base font-semibold">Form Order Baru</h3>

      <Field label="Lokasi Pengantaran" htmlFor="location">
        <input
          id="location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="cth. Jl. Merdeka No. 12"
          disabled={disabled}
          className={inputCls}
        />
      </Field>

      <Field label="Jumlah Tempat Pembelian" htmlFor="places">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={disabled || places <= 1}
            onClick={() => setPlaces((p) => Math.max(1, p - 1))}
            aria-label="Kurangi tempat"
          >
            <Minus />
          </Button>
          <input
            id="places"
            type="number"
            min={1}
            value={places}
            onChange={(e) =>
              setPlaces(Math.max(1, Number(e.target.value) || 1))
            }
            disabled={disabled}
            className={cn(inputCls, "w-20 text-center")}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={disabled}
            onClick={() => setPlaces((p) => p + 1)}
            aria-label="Tambah tempat"
          >
            <Plus />
          </Button>
          {places > 1 && (
            <span className="text-xs text-accent">
              +{formatRupiah(calc.placesSurcharge)}
            </span>
          )}
        </div>
      </Field>

      <Field label="Kondisi Cuaca">
        <div className="grid grid-cols-2 gap-2">
          <WeatherOption
            active={weather === "cerah"}
            onClick={() => setWeather("cerah")}
            icon={<Sun className="size-4" />}
            label="Cerah"
            disabled={disabled}
          />
          <WeatherOption
            active={weather === "hujan"}
            onClick={() => setWeather("hujan")}
            icon={<CloudRain className="size-4" />}
            label="Hujan (+Rp 1.000)"
            disabled={disabled}
          />
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Harga Ongkir Kotor" htmlFor="gross">
          <MoneyInput
            id="gross"
            value={grossFee}
            onChange={setGrossFee}
            disabled={disabled}
          />
        </Field>
        <Field label="Tips" htmlFor="tips">
          <MoneyInput
            id="tips"
            value={tips}
            onChange={setTips}
            disabled={disabled}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <ReadonlyField
          label="Potongan Admin"
          value={formatRupiah(calc.adminCut)}
          icon={<Scissors className="size-4" />}
          tone="destructive"
        />
        <ReadonlyField
          label="Ongkir Bersih"
          value={formatRupiah(calc.netFee)}
          icon={<Wallet className="size-4" />}
          tone="primary"
        />
      </div>

      <Button type="submit" size="lg" disabled={!canSubmit} className="w-full">
        <Plus /> Tambah Order
      </Button>
    </form>
  )
}

const inputCls =
  "h-10 w-full rounded-lg border border-input bg-secondary/40 px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-50"

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
    </div>
  )
}

function MoneyInput({
  id,
  value,
  onChange,
  disabled,
}: {
  id: string
  value: number
  onChange: (v: number) => void
  disabled?: boolean
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
        Rp
      </span>
      <input
        id={id}
        type="number"
        min={0}
        inputMode="numeric"
        value={value === 0 ? "" : value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        placeholder="0"
        disabled={disabled}
        className={cn(inputCls, "pl-9")}
      />
    </div>
  )
}

function WeatherOption({
  active,
  onClick,
  icon,
  label,
  disabled,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cn(
        "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all disabled:opacity-50",
        active
          ? "border-primary bg-primary/15 text-primary"
          : "border-input bg-secondary/40 text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}
      {label}
    </button>
  )
}

function ReadonlyField({
  label,
  value,
  icon,
  tone,
}: {
  label: string
  value: string
  icon: React.ReactNode
  tone: "primary" | "destructive"
}) {
  return (
    <div
      className={cn(
        "rounded-lg border px-3 py-2",
        tone === "primary"
          ? "border-primary/40 bg-primary/10"
          : "border-destructive/40 bg-destructive/10",
      )}
    >
      <span
        className={cn(
          "flex items-center gap-1.5 text-xs font-medium",
          tone === "primary" ? "text-primary" : "text-destructive",
        )}
      >
        {icon}
        <span className="text-muted-foreground">{label}</span>
      </span>
      <p className="mt-1 font-display text-base font-bold text-foreground">
        {value}
      </p>
    </div>
  )
}
