"use client"

import {
  ArrowLeft,
  Clock,
  CloudRain,
  Lock,
  MapPin,
  Package,
  Scissors,
  Sun,
  Trash2,
  Wallet,
} from "lucide-react"
import { useState } from "react"
import { Modal } from "@/components/masfood/modal"
import { OrderForm } from "@/components/masfood/order-form"
import { Button } from "@/components/ui/button"
import {
  type DailyRecord,
  type Order,
  formatLongDate,
  formatRupiah,
} from "@/lib/masfood"
import { cn } from "@/lib/utils"

interface DailyDashboardProps {
  record: DailyRecord
  onBack: () => void
  onAddOrder: (input: {
    location: string
    places: number
    weather: import("@/lib/masfood").Weather
    grossFee: number
    tips: number
  }) => void
  onDeleteOrder: (orderId: string) => void
  onCloseDay: () => void
}

export function DailyDashboard({
  record,
  onBack,
  onAddOrder,
  onDeleteOrder,
  onCloseDay,
}: DailyDashboardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const closed = record.status === "closed"

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={onBack} aria-label="Kembali ke kalender">
          <ArrowLeft />
        </Button>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-primary">
            {closed ? "Hari Ditutup" : "Hari Kerja Aktif"}
          </p>
          <h2 className="truncate font-display text-lg font-semibold sm:text-xl">
            {formatLongDate(record.date)}
          </h2>
        </div>
      </div>

      {/* Live totals */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <SummaryTile
          icon={<Wallet className="size-4" />}
          label="Ongkir Bersih"
          value={formatRupiah(record.totalNet)}
          tone="primary"
        />
        <SummaryTile
          icon={<Scissors className="size-4" />}
          label="Potongan Admin"
          value={formatRupiah(record.totalAdminCut)}
          tone="destructive"
        />
        <SummaryTile
          icon={<Package className="size-4" />}
          label="Total Order"
          value={`${record.orders.length}`}
          tone="accent"
        />
      </div>

      {closed ? (
        <div className="flex items-center gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4">
          <Lock className="size-5 shrink-0 text-primary" />
          <p className="text-sm text-foreground">
            Hari ini sudah di-<span className="font-semibold">Close Order</span>.
            Tidak bisa menambah order lagi.
          </p>
        </div>
      ) : (
        <OrderForm onSubmit={onAddOrder} />
      )}

      {/* Order list */}
      <section className="grid gap-2">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold">
            Daftar Order Hari Ini
          </h3>
          <span className="text-sm text-muted-foreground">
            {record.orders.length} order
          </span>
        </div>

        {record.orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
            <Package className="mx-auto mb-2 size-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Belum ada order. Tambahkan lewat form di atas.
            </p>
          </div>
        ) : (
          <ul className="grid gap-2">
            {[...record.orders]
              .sort((a, b) => b.createdAt - a.createdAt)
              .map((o) => (
                <OrderRow
                  key={o.id}
                  order={o}
                  closed={closed}
                  onDelete={() => onDeleteOrder(o.id)}
                />
              ))}
          </ul>
        )}
      </section>

      {!closed && (
        <Button
          size="lg"
          variant="destructive"
          className="w-full"
          disabled={record.orders.length === 0}
          onClick={() => setConfirmOpen(true)}
        >
          <Lock /> Close Order Hari Ini?
        </Button>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Close Order Hari Ini?"
        description="Setelah ditutup, kamu tidak bisa menambah atau mengubah order untuk hari ini."
      >
        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-primary/40 bg-primary/10 p-3">
              <p className="text-xs text-muted-foreground">Total Ongkir Bersih</p>
              <p className="font-display text-lg font-bold text-primary">
                {formatRupiah(record.totalNet)}
              </p>
            </div>
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3">
              <p className="text-xs text-muted-foreground">Total Potongan Admin</p>
              <p className="font-display text-lg font-bold text-destructive">
                {formatRupiah(record.totalAdminCut)}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setConfirmOpen(false)}
            >
              Batal
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                setConfirmOpen(false)
                onCloseDay()
              }}
            >
              Ya, Tutup Hari
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function SummaryTile({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode
  label: string
  value: string
  tone: "primary" | "destructive" | "accent"
}) {
  const toneCls =
    tone === "primary"
      ? "text-primary"
      : tone === "destructive"
        ? "text-destructive"
        : "text-accent"
  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <span className={cn("flex items-center gap-1.5 text-xs font-medium", toneCls)}>
        {icon}
      </span>
      <p className="mt-1.5 font-display text-sm font-bold leading-tight text-foreground sm:text-base">
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">{label}</p>
    </div>
  )
}

function OrderRow({
  order,
  closed,
  onDelete,
}: {
  order: Order
  closed: boolean
  onDelete: () => void
}) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
        {order.weather === "hujan" ? (
          <CloudRain className="size-4" />
        ) : (
          <Sun className="size-4" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 truncate text-sm font-medium">
          <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{order.location}</span>
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-3" /> {order.time}
          </span>
          <span>{order.places} tempat</span>
          <span>Kotor {formatRupiah(order.grossFee)}</span>
          {order.tips > 0 && <span>Tips {formatRupiah(order.tips)}</span>}
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className="font-display text-sm font-bold text-primary">
          {formatRupiah(order.netFee)}
        </p>
        <p className="text-[11px] text-destructive">
          -{formatRupiah(order.adminCut)}
        </p>
      </div>

      {!closed && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onDelete}
          aria-label="Hapus order"
          className="shrink-0 text-destructive"
        >
          <Trash2 />
        </Button>
      )}
    </li>
  )
}
