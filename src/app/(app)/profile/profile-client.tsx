"use client"

import { useEffect, useState } from "react"
import { createBrowserSupabase } from "@/shared/lib/supabase-browser"
import { useAuth } from "@/features/auth/hooks"
import { logout } from "@/features/auth/services/logout"
import { Card, CardHeader, CardBody } from "@/shared/ui/Card"
import { Button } from "@/shared/ui/Button"
import { Skeleton } from "@/shared/ui/Skeleton"
import { Mail, Store, Calendar, LogOut } from "lucide-react"

interface ProfileMeta {
  createdAt: string | null
}

export function ProfileClient() {
  const { user } = useAuth()
  const [meta, setMeta] = useState<ProfileMeta>({ createdAt: null })

  useEffect(() => {
    if (!user?.id) return
    const supabase = createBrowserSupabase()
    supabase
      .from("profiles")
      .select("created_at")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        setMeta({ createdAt: data?.created_at ?? null })
      })
  }, [user?.id])

  const initial = user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"
  const displayName = user?.name || user?.email?.split("@")[0] || "User"
  const memberSince = meta.createdAt
    ? new Date(meta.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null

  const handleSignOut = () => {
    logout()
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Profile</h1>
        <p className="mt-1 text-sm text-gray-500">Your account information</p>
      </div>

      <Card>
        <CardHeader title="Account" />
        <CardBody className="flex flex-col items-center gap-6 pt-8 sm:flex-row sm:items-start">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-brand-50 text-2xl font-semibold text-brand-600">
            {initial}
          </div>

          <div className="w-full space-y-4">
            <div>
              <p className="text-base font-semibold text-gray-900">{displayName}</p>
              <p className="text-sm text-gray-500">{user?.email ?? "Loading email…"}</p>
            </div>

            <dl className="divide-y divide-gray-100 border-t border-gray-100">
              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2 text-sm text-gray-500">
                  <Mail className="h-4 w-4" /> Email
                </dt>
                <dd className="text-sm text-gray-900">{user?.email ?? "—"}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2 text-sm text-gray-500">
                  <Store className="h-4 w-4" /> Store ID
                </dt>
                <dd className="max-w-[60%] truncate font-mono text-sm text-gray-900">
                  {user?.storeId ? user.storeId : "No store assigned"}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="h-4 w-4" /> Member since
                </dt>
                <dd className="text-sm text-gray-900">
                  {memberSince ? (
                    memberSince
                  ) : (
                    <Skeleton className="h-4 w-24" />
                  )}
                </dd>
              </div>
            </dl>

            <div className="pt-2">
              <Button variant="danger" size="sm" onClick={handleSignOut} leftIcon={<LogOut className="h-4 w-4" />}>
                Sign out
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
