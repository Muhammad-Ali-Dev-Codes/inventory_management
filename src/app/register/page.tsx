import Link from "next/link"
import { RegisterForm } from "@/features/auth/components/RegisterForm"
import { Package } from "lucide-react"

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4">
      <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-gray-50" />
      <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-gradient-to-b from-brand-50 to-transparent opacity-60 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-900 ring-1 ring-gray-800">
            <Package className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-[22px] font-semibold tracking-tight text-gray-900">Create account</h1>
          <p className="mt-1.5 text-sm text-gray-400">Fill in your details to get started</p>
        </div>

        <div className="mt-10">
          <RegisterForm />
        </div>

        <p className="mt-8 text-center text-sm text-gray-400">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-gray-900 hover:text-gray-600 transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
