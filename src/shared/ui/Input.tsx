"use client"

import { forwardRef, useId } from "react"
import { cn } from "@/shared/utils"

export interface InputProps extends React.ComponentPropsWithoutRef<"input"> {
  label?: string
  helperText?: string
  error?: string
  leftIcon?: React.ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, helperText, error, leftIcon, className, id: externalId, ...props }, ref) => {
    const generatedId = useId()
    const id = externalId ?? generatedId
    const errorId = error ? `${id}-error` : undefined
    const helperId = helperText && !error ? `${id}-helper` : undefined

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-xs font-medium tracking-wide text-gray-500 dark:text-gray-400 uppercase">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400 dark:text-gray-500">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={id}
            aria-invalid={!!error}
            aria-describedby={errorId ?? helperId}
            aria-required={props.required}
            className={cn(
              "block w-full rounded-xl border-0 bg-gray-100 dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-gray-100",
              "placeholder:text-gray-400 dark:placeholder:text-gray-500",
              "transition-all duration-200",
              "hover:bg-gray-200 dark:hover:bg-gray-700",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:bg-white dark:focus-visible:bg-gray-800",
              error && "ring-2 ring-red-200 bg-red-50 dark:bg-red-900/20 focus-visible:ring-red-500",
              "disabled:cursor-not-allowed disabled:opacity-50",
              leftIcon && "pl-10",
              className,
            )}
            {...props}
          />
        </div>
        {error && (
          <p id={errorId} className="mt-1.5 text-xs text-red-700" role="alert">{error}</p>
        )}
        {helperText && !error && (
          <p id={helperId} className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{helperText}</p>
        )}
      </div>
    )
  },
)

Input.displayName = "Input"
