// File: components/masfood/auth/register-form.tsx
"use client"
import { Eye, EyeOff, UserPlus, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  AuthField,
  AuthLink,
  authInputCls,
} from "@/components/masfood/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { cn } from "@/lib/utils"

export function RegisterForm() {
  const router = useRouter()
  const { register } = useAuth()
  
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  const mismatch = confirm.length > 0 && password !== confirm

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (mismatch) return

    setIsLoading(true)
    setErrorMsg("")
    
    try {
      await register(name, email.trim(), password)
      router.push("/")
    } catch (error: any) {
      console.error(error)
      setErrorMsg("Gagal mendaftar. Pastikan email belum digunakan dan password minimal 6 karakter.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <AuthField label="Nama Lengkap" htmlFor="name">
        <input
          id="name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="cth. Budi Santoso"
          className={authInputCls}
          disabled={isLoading}
        />
      </AuthField>

      <AuthField label="Email" htmlFor="email">
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="kurir@masfood.id"
          className={authInputCls}
          disabled={isLoading}
        />
      </AuthField>

      <AuthField label="Password" htmlFor="password">
        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
            className={authInputCls}
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </AuthField>

      <AuthField label="Konfirmasi Password" htmlFor="confirm">
        <input
          id="confirm"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Ulangi password"
          className={cn(authInputCls, mismatch && "border-destructive")}
          disabled={isLoading}
        />
        {mismatch && (
          <span className="text-xs text-destructive">Password tidak cocok</span>
        )}
      </AuthField>

      {errorMsg && (
        <div className="rounded-lg bg-destructive/15 p-3 text-sm text-destructive">
          {errorMsg}
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={mismatch || isLoading || !email || !password || !name}
        className="mt-1 w-full font-semibold"
      >
        {isLoading ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
        {isLoading ? "Membuat Akun..." : "Buat Akun"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun? <AuthLink href="/login">Masuk di sini</AuthLink>
      </p>
    </form>
  )
}