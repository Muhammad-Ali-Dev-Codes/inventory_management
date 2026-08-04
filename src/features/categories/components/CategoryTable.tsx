"use client"

import Link from "next/link"
import { Edit, Trash2 } from "lucide-react"
import type { Category } from "../types"
import { CategoryStatusBadge } from "./CategoryStatusBadge"

interface CategoryTableProps {
  categories: Category[]
  onDelete: (category: Category) => void
}

export function CategoryTable({ categories, onDelete }: CategoryTableProps) {
  if (categories.length === 0) return null

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <table className="min-w-full divide-y divide-gray-100 dark:divide-gray-700">
        <thead>
          <tr className="bg-gray-50/50 dark:bg-gray-800/50">
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Name
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden sm:table-cell">
              Description
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Status
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">
              Products
            </th>
            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
          {categories.map((category) => (
            <tr
              key={category.id}
              className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <Link
                  href={`/categories/${category.id}`}
                  className="text-sm font-medium text-gray-900 dark:text-gray-100 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                >
                  {category.name}
                </Link>
              </td>
              <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {category.description ?? "—"}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <CategoryStatusBadge status={category.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {category.product_count}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right">
                <div className="flex items-center justify-end gap-1">
                  <Link
                    href={`/categories/${category.id}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    aria-label={`View ${category.name}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onDelete(category)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                    aria-label={`Delete ${category.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
