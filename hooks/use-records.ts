// File: hooks/use-records.ts
"use client"
import { useCallback, useEffect, useState } from "react"
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query 
} from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/hooks/use-auth"
import {
  type DailyRecord,
  type Order,
  type RecordMap,
  type Weather,
  calcOrder,
  nowClock,
  recomputeTotals,
} from "@/lib/masfood"

export function useRecords() {
  const { user } = useAuth()
  const [records, setRecords] = useState<RecordMap>({})
  const [hydrated, setHydrated] = useState(false)

  // Mengambil data dari Firebase secara real-time
  useEffect(() => {
    // Jika belum login, kosongkan catatan
    if (!user) {
      setRecords({})
      setHydrated(true)
      return
    }

    // Mengambil koleksi "daily_records" khusus untuk user (kurir) yang sedang login
    const recordsRef = collection(db, "users", user.uid, "daily_records")
    const q = query(recordsRef)

    // onSnapshot akan otomatis memperbarui tampilan jika ada perubahan di database
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newRecords: RecordMap = {}
      snapshot.forEach((docSnap) => {
        newRecords[docSnap.id] = docSnap.data() as DailyRecord
      })
      setRecords(newRecords)
      setHydrated(true)
    }, (error) => {
      console.error("Error fetching records:", error)
      setHydrated(true)
    })

    return () => unsubscribe()
  }, [user])

  // Fungsi utama untuk menyimpan/menghapus data ke Firebase
  const persist = useCallback(
    async (date: string, nextRecord: DailyRecord | null) => {
      if (!user) return
      // Struktur DB: users > [user_id] > daily_records > [tanggal]
      const docRef = doc(db, "users", user.uid, "daily_records", date)
      
      try {
        if (nextRecord === null) {
          await deleteDoc(docRef)
        } else {
          await setDoc(docRef, nextRecord)
        }
      } catch (error) {
        console.error("Error saving record:", error)
      }
    },
    [user]
  )

  const markOff = useCallback(
    (date: string) => {
      persist(date, { date, status: "off", orders: [], totalNet: 0, totalAdminCut: 0 })
    },
    [persist]
  )

  const startWork = useCallback(
    (date: string) => {
      const existing = records[date]
      if (existing && existing.status !== "off") return
      persist(date, {
        date,
        status: "work",
        orders: [],
        totalNet: 0,
        totalAdminCut: 0,
      })
    },
    [records, persist]
  )

  const addOrder = useCallback(
    (
      date: string,
      input: {
        location: string
        places: number
        weather: Weather
        grossFee: number
        tips: number
      },
    ) => {
      const rec = records[date]
      if (!rec || rec.status === "closed" || rec.status === "off") return

      const calc = calcOrder(input)
      const order: Order = {
        id: crypto.randomUUID(), // Membuat ID unik otomatis
        date,
        location: input.location,
        places: input.places,
        weather: input.weather,
        grossFee: input.grossFee,
        tips: input.tips,
        adminCut: calc.adminCut,
        weatherSurcharge: calc.weatherSurcharge,
        placesSurcharge: calc.placesSurcharge,
        netFee: calc.netFee,
        time: nowClock(),
        createdAt: Date.now(),
      }

      const orders = [...rec.orders, order]
      const totals = recomputeTotals(orders)
      persist(date, { ...rec, orders, ...totals })
    },
    [records, persist]
  )

  const deleteOrder = useCallback(
    (date: string, orderId: string) => {
      const rec = records[date]
      if (!rec || rec.status === "closed") return

      const orders = rec.orders.filter((o) => o.id !== orderId)
      const totals = recomputeTotals(orders)
      persist(date, { ...rec, orders, ...totals })
    },
    [records, persist]
  )

  const closeDay = useCallback(
    (date: string) => {
      const rec = records[date]
      if (!rec) return
      persist(date, { ...rec, status: "closed", closedAt: Date.now() })
    },
    [records, persist]
  )

  const resetDay = useCallback(
    (date: string) => {
      persist(date, null)
    },
    [persist]
  )

  return {
    records,
    hydrated,
    markOff,
    startWork,
    addOrder,
    deleteOrder,
    closeDay,
    resetDay,
  }
}