import { cn } from "@/shared/utils"

interface CardHeaderProps {
  title: string
  action?: React.ReactNode
  className?: string
}

interface CardProps {
  children: React.ReactNode
  className?: string
}

export function CardHeader({ title, action, className }: CardHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800", className)}>
      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
      {action && <div>{action}</div>}
    </div>
  )
}

export function Card({ children, className }: CardProps) {
  return (
    <div className={cn("bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm", className)}>
      {children}
    </div>
  )
}

export function CardBody({ children, className }: CardProps) {
  return <div className={cn("p-6", className)}>{children}</div>
}
