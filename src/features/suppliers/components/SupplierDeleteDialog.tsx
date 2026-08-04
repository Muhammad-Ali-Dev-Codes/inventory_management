"use client"

import { Modal } from "@/shared/ui/Modal"
import { Button } from "@/shared/ui/Button"
import type { Supplier } from "../types"

interface SupplierDeleteDialogProps {
  supplier: Supplier
  isDeleting: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function SupplierDeleteDialog({
  supplier,
  isDeleting,
  onConfirm,
  onCancel,
}: SupplierDeleteDialogProps) {
  return (
    <Modal
      open
      size="sm"
      title="Delete supplier?"
      onClose={onCancel}
      footer={
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm} isLoading={isDeleting}>
            Delete
          </Button>
        </div>
      }
    >
      <p className="text-sm text-gray-500">
        Are you sure you want to delete <strong>{supplier.name}</strong>?
        This action cannot be undone.
      </p>
      {supplier.status === "active" && (
        <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2 mt-3">
          This supplier is active. Consider archiving instead of deleting.
        </p>
      )}
    </Modal>
  )
}
