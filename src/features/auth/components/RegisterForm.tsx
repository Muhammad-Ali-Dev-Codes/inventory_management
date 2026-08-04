"use client"

import { useActionState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { register } from "../services/register"
import { Input } from "@/shared/ui/Input"
import { Button } from "@/shared/ui/Button"
import type { AuthResponse } from "../types"

const initialState: AuthResponse = { success: false }

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, initialState)
  const router = useRouter()

  useEffect(() => {
    if (state.success && state.redirectTo) {
      router.push(state.redirectTo)
    }
  }, [state.success, state.redirectTo, router])

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Input
        label="Name"
        name="name"
        type="text"
        placeholder="Your name"
        required
      />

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
        placeholder="At least 8 characters"
        required
        minLength={8}
      />

      {state.error && (
        <p className="text-sm text-red-700" role="alert">{state.error}</p>
      )}

      <Button type="submit" isLoading={pending} size="lg" className="w-full mt-2">
        Create account
      </Button>
    </form>
  )
}
