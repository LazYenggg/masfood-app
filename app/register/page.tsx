import { AuthShell } from "@/components/masfood/auth/auth-shell"
import { RegisterForm } from "@/components/masfood/auth/register-form"

export default function RegisterPage() {
  return (
    <AuthShell
      title="Buat akun baru"
      subtitle="Daftar untuk mulai mencatat order dan setoran mingguan."
      footer=""
    >
      <RegisterForm />
    </AuthShell>
  )
}
