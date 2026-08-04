"use client"

import { Moon, Sun, Monitor } from "lucide-react"
import { useTheme } from "@/shared/providers/ThemeProvider"
import { cn } from "@/shared/utils"

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()

  const cycle = () => {
    const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light"
    setTheme(next)
  }

  return (
    <button
      type="button"
      onClick={cycle}
      className={cn(
        "rounded-md p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors",
        className,
      )}
      aria-label={`Theme: ${theme}. Click to cycle.`}
    >
      {theme === "light" && <Sun className="h-4 w-4" />}
      {theme === "dark" && <Moon className="h-4 w-4" />}
      {theme === "system" && <Monitor className="h-4 w-4" />}
    </button>
  )
}
