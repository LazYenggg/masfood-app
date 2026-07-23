// File: components/masfood/auth/login-form.tsx
"use client"
import { Eye, EyeOff, LogIn, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  AuthField,
  AuthLink,
  authInputCls,
} from "@/components/masfood/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"

export function LoginForm() {
  const router = useRouter()
  const { login } = useAuth()
  
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg("")

    try {
      await login(email.trim(), password)
      router.push("/")
    } catch (error: any) {
      console.error(error)
      setErrorMsg("Email atau password salah. Silakan coba lagi.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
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
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password"
            className={authInputCls}
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </AuthField>

      {errorMsg && (
        <div className="rounded-lg bg-destructive/15 p-3 text-sm text-destructive">
          {errorMsg}
        </div>
      )}

      <Button type="submit" size="lg" disabled={isLoading || !email || !password} className="mt-1 w-full font-semibold">
        {isLoading ? <Loader2 className="size-4 animate-spin" /> : <LogIn className="size-4" />}
        {isLoading ? "Masuk..." : "Masuk"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Belum punya akun? <AuthLink href="/register">Daftar sekarang</AuthLink>
      </p>
    </form>
  )
}