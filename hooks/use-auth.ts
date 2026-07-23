// File: hooks/use-auth.ts
"use client"
import { useEffect, useState } from "react"
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  updateProfile 
} from "firebase/auth"
import { auth } from "@/lib/firebase"

export interface MasUser {
  uid: string
  name: string
  email: string
}

export function useAuth() {
  const [user, setUser] = useState<MasUser | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    // Firebase otomatis memantau apakah ada user yang sedang login
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser({
          uid: currentUser.uid,
          name: currentUser.displayName || "Kurir",
          email: currentUser.email || "",
        })
      } else {
        setUser(null)
      }
      setHydrated(true)
    })
    
    return () => unsubscribe()
  }, [])

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass)
  }

  const register = async (name: string, email: string, pass: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass)
    // Simpan nama kurir ke profil Firebase
    await updateProfile(userCredential.user, { displayName: name })
    
    setUser({
      uid: userCredential.user.uid,
      name: name,
      email: email,
    })
  }

  const logout = async () => {
    await signOut(auth)
  }

  return { user, hydrated, login, register, logout }
}