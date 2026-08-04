"use client"

import { forwardRef, useId, useEffect, useRef, useState } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/shared/utils"

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps extends React.ComponentPropsWithoutRef<"select"> {
  label?: string
  helperText?: string
  error?: string
  options: SelectOption[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    { label, helperText, error, options, placeholder, className, id: externalId, onChange, ...props },
    ref,
  ) => {
    const generatedId = useId()
    const id = externalId ?? generatedId
    const errorId = error ? `${id}-error` : undefined
    const helperId = helperText && !error ? `${id}-helper` : undefined
    const [display, setDisplay] = useState("")
    const [hasValue, setHasValue] = useState(false)
    const selectRef = useRef<HTMLSelectElement | null>(null)

    const readDisplay = (sel: HTMLSelectElement | null) => {
      const text = sel?.selectedOptions?.[0]?.textContent ?? ""
      const value = sel?.value ?? ""
      setDisplay(text)
      setHasValue(value !== "")
    }

    // Keep the visible text in sync with the native select. Covers both
    // react-hook-form (imperative value via ref) and controlled value props.
    useEffect(() => {
      readDisplay(selectRef.current)
    }, [props.value, options])

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      readDisplay(e.currentTarget)
      onChange?.(e)
    }

    const setRefs = (el: HTMLSelectElement | null) => {
      selectRef.current = el
      if (typeof ref === "function") ref(el)
      else if (ref) ref.current = el
    }

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={id}
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            {label}
            {props.required && (
              <span className="ml-0.5 text-danger-600" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}
        <div
          className={cn(
            "relative rounded-xl bg-gray-100 dark:bg-gray-800 transition-colors duration-200",
            "hover:bg-gray-200 dark:hover:bg-gray-700",
            "focus-within:ring-2 focus-within:ring-brand-500",
            error && "bg-red-50 dark:bg-red-900/20 ring-2 ring-red-200 focus-within:ring-red-500",
            props.disabled && "cursor-not-allowed opacity-50 hover:bg-gray-100",
            className,
          )}
        >
          <div className="pointer-events-none flex max-w-full items-center px-4 py-3 pr-10 text-sm">
            <span
              data-testid="select-display"
              className={cn(
                "truncate",
                hasValue ? "text-gray-900 dark:text-gray-100" : "text-gray-400 dark:text-gray-500",
              )}
            >
              {display || placeholder || "Select…"}
            </span>
          </div>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500"
          />
          <select
            ref={setRefs}
            id={id}
            aria-invalid={!!error}
            aria-describedby={errorId ?? helperId}
            aria-required={props.required}
            onChange={handleChange}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0 focus:outline-none disabled:cursor-not-allowed"
            {...props}
          >
            {placeholder && (
              <option value="">{placeholder}</option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <p id={errorId} className="mt-1 text-xs text-danger-600" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {helperText}
          </p>
        )}
      </div>
    )
  },
)

Select.displayName = "Select"
