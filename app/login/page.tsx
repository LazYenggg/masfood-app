import { AuthShell } from "@/components/masfood/auth/auth-shell"
import { LoginForm } from "@/components/masfood/auth/login-form"

export default function LoginPage() {
  return (
    <AuthShell
      title="Selamat datang kembali"
      subtitle="Masuk untuk melanjutkan catatan order harianmu."
      footer=""
    >
      <LoginForm />
    </AuthShell>
  )
}
