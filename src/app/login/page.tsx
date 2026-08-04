import Link from "next/link"
import { LoginForm } from "@/features/auth/components/LoginForm"
import { Package } from "lucide-react"

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4">
      <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-gray-50" />
      <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-gradient-to-b from-brand-50 to-transparent opacity-60 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-900 ring-1 ring-gray-800">
            <Package className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-[22px] font-semibold tracking-tight text-gray-900">Sign in</h1>
          <p className="mt-1.5 text-sm text-gray-400">Enter your email and password</p>
        </div>

        <div className="mt-10">
          <LoginForm />
        </div>

        <p className="mt-8 text-center text-sm text-gray-400">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-gray-900 hover:text-gray-600 transition-colors">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
