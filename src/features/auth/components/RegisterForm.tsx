"use client"

import { useActionState, useEffect, useState, useCallback, useId } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Check, X } from "lucide-react"
import { register } from "../services/register"
import { Button } from "@/shared/ui/Button"
import { cn } from "@/shared/utils"
import type { AuthResponse } from "../types"

const initialState: AuthResponse = { success: false }

interface PasswordRequirement {
  label: string
  test: (pw: string) => boolean
}

const requirements: PasswordRequirement[] = [
  { label: "At least 8 characters", test: (pw) => pw.length >= 8 },
  { label: "One uppercase letter", test: (pw) => /[A-Z]/.test(pw) },
  { label: "One lowercase letter", test: (pw) => /[a-z]/.test(pw) },
  { label: "One number", test: (pw) => /[0-9]/.test(pw) },
  {
    label: "One special character",
    test: (pw) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(pw),
  },
]

function getStrength(pw: string): { label: string; color: string; barColor: string; score: number } {
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(pw)) score++

  if (score <= 1) return { label: "Weak", color: "text-red-600", barColor: "bg-red-500", score }
  if (score <= 2) return { label: "Medium", color: "text-orange-500", barColor: "bg-orange-500", score }
  if (score <= 3) return { label: "Strong", color: "text-blue-600", barColor: "bg-blue-500", score }
  return { label: "Very Strong", color: "text-green-600", barColor: "bg-green-500", score }
}

function PasswordInput({
  id,
  name,
  label,
  placeholder,
  value,
  onChange,
  error,
  describedBy,
}: {
  id: string
  name: string
  label: string
  placeholder: string
  value: string
  onChange: (v: string) => void
  error?: string
  describedBy?: string
}) {
  const [visible, setVisible] = useState(false)
  const errorId = error ? `${id}-error` : undefined

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 dark:text-gray-400 uppercase"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={errorId ?? describedBy}
          autoComplete="new-password"
          className={cn(
            "block w-full rounded-xl border-0 bg-gray-100 dark:bg-gray-800 px-4 py-3 pr-11 text-sm text-gray-900 dark:text-gray-100",
            "placeholder:text-gray-400 dark:placeholder:text-gray-500",
            "transition-all duration-200",
            "hover:bg-gray-200 dark:hover:bg-gray-700",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:bg-white dark:focus-visible:bg-gray-800",
            error && "ring-2 ring-red-200 bg-red-50 dark:bg-red-900/20 focus-visible:ring-red-500",
          )}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, initialState)
  const router = useRouter()
  const formId = useId()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const markTouched = useCallback((field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }, [])

  useEffect(() => {
    if (state.success && state.redirectTo) {
      router.push(state.redirectTo)
    }
  }, [state.success, state.redirectTo, router])

  const passwordStrength = getStrength(password)
  const passwordChecks = requirements.map((r) => ({
    ...r,
    passed: r.test(password),
  }))
  const allPassed = passwordChecks.every((c) => c.passed)
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0

  return (
    <form
      action={(formData) => {
        formData.set("password", password)
        formData.set("confirmPassword", confirmPassword)
        formData.set("name", name)
        formData.set("email", email)
        formAction(formData)
      }}
      className="flex flex-col gap-5"
      noValidate
    >
      <div className="w-full">
        <label
          htmlFor={`${formId}-name`}
          className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 dark:text-gray-400 uppercase"
        >
          Name
        </label>
        <input
          id={`${formId}-name`}
          name="name"
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => markTouched("name")}
          autoComplete="name"
          className={cn(
            "block w-full rounded-xl border-0 bg-gray-100 dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-gray-100",
            "placeholder:text-gray-400 dark:placeholder:text-gray-500",
            "transition-all duration-200",
            "hover:bg-gray-200 dark:hover:bg-gray-700",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:bg-white dark:focus-visible:bg-gray-800",
            touched.name && name.length < 2 && "ring-2 ring-red-200 bg-red-50 dark:bg-red-900/20",
          )}
        />
        {touched.name && name.length > 0 && name.length < 2 && (
          <p className="mt-1.5 text-xs text-red-700" role="alert">Name must be at least 2 characters</p>
        )}
      </div>

      <div className="w-full">
        <label
          htmlFor={`${formId}-email`}
          className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 dark:text-gray-400 uppercase"
        >
          Email
        </label>
        <input
          id={`${formId}-email`}
          name="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => markTouched("email")}
          autoComplete="email"
          className={cn(
            "block w-full rounded-xl border-0 bg-gray-100 dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-gray-100",
            "placeholder:text-gray-400 dark:placeholder:text-gray-500",
            "transition-all duration-200",
            "hover:bg-gray-200 dark:hover:bg-gray-700",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:bg-white dark:focus-visible:bg-gray-800",
            touched.email && email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && "ring-2 ring-red-200 bg-red-50 dark:bg-red-900/20",
          )}
        />
        {touched.email && email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (
          <p className="mt-1.5 text-xs text-red-700" role="alert">Invalid email address</p>
        )}
      </div>

      <div className="w-full">
        <PasswordInput
          id={`${formId}-password`}
          name="password"
          label="Password"
          placeholder="Minimum 8 characters (letters, numbers & special character)"
          value={password}
          onChange={setPassword}
          describedBy={`${formId}-strength`}
        />

        {password.length > 0 && (
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Strength</span>
              <span className={cn("text-xs font-semibold", passwordStrength.color)}>
                {passwordStrength.label}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all duration-500 ease-out", passwordStrength.barColor)}
                style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
              />
            </div>

            <ul className="mt-2 space-y-1" aria-label="Password requirements">
              {passwordChecks.map((check) => (
                <li key={check.label} className="flex items-center gap-2">
                  {check.passed ? (
                    <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />
                  ) : (
                    <X className="h-3.5 w-3.5 text-gray-300 dark:text-gray-600 shrink-0" />
                  )}
                  <span
                    className={cn(
                      "text-xs transition-colors duration-200",
                      check.passed ? "text-green-600 dark:text-green-400" : "text-gray-400 dark:text-gray-500",
                    )}
                  >
                    {check.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="w-full">
        <PasswordInput
          id={`${formId}-confirm`}
          name="confirmPassword"
          label="Confirm Password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={
            touched.confirmPassword && confirmPassword.length > 0 && !passwordsMatch
              ? "Passwords do not match"
              : undefined
          }
        />
        {passwordsMatch && confirmPassword.length > 0 && (
          <p className="mt-1.5 text-xs text-green-600 flex items-center gap-1">
            <Check className="h-3.5 w-3.5" /> Passwords match
          </p>
        )}
      </div>

      {state.error && (
        <p className="text-sm text-red-700" role="alert">{state.error}</p>
      )}

      <Button type="submit" isLoading={pending} size="lg" className="w-full mt-2">
        Create account
      </Button>
    </form>
  )
}
