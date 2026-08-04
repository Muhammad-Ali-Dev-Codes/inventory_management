"use client"

import { useActionState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { login } from "../services/login"
import { Input } from "@/shared/ui/Input"
import { Button } from "@/shared/ui/Button"
import type { AuthResponse } from "../types"

const initialState: AuthResponse = { success: false }

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState)
  const router = useRouter()

  useEffect(() => {
    if (state.success && state.redirectTo) {
      router.push(state.redirectTo)
    }
  }, [state.success, state.redirectTo, router])

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="you@example.com"
        required
      />

      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="Enter your password"
        required
      />

      {state.error && (
        <p className="text-sm text-red-700" role="alert">{state.error}</p>
      )}

      <Button type="submit" isLoading={pending} size="lg" className="w-full mt-2">
        Sign in
      </Button>
    </form>
  )
}
