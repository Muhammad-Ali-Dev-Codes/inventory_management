"use client"

import { Modal } from "@/shared/ui/Modal"
import { Button } from "@/shared/ui/Button"
import type { Category } from "../types"

interface CategoryDeleteDialogProps {
  category: Category
  isDeleting: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function CategoryDeleteDialog({
  category,
  isDeleting,
  onConfirm,
  onCancel,
}: CategoryDeleteDialogProps) {
  const hasProducts = category.product_count > 0

  return (
    <Modal
      open
      size="sm"
      title={hasProducts ? "Cannot delete" : "Delete category?"}
      onClose={onCancel}
      footer={
        hasProducts ? (
          <Button variant="secondary" size="sm" onClick={onCancel}>
            Close
          </Button>
        ) : (
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={onCancel} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={onConfirm} isLoading={isDeleting}>
              Delete
            </Button>
          </div>
        )
      }
    >
      {hasProducts ? (
        <div>
          <p className="text-sm text-gray-500">
            <strong>{category.name}</strong> has{" "}
            {category.product_count} product(s) assigned to it.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Remove or reassign these products before deleting, or archive the category instead.
          </p>
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          Are you sure you want to delete <strong>{category.name}</strong>?
          This action cannot be undone.
        </p>
      )}
    </Modal>
  )
}
