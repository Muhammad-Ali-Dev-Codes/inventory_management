"use client"

import { Modal } from "@/shared/ui/Modal"
import { Button } from "@/shared/ui/Button"
import type { ProductWithRelations } from "../types"

interface ProductDeleteDialogProps {
  product: ProductWithRelations
  mode: "archive" | "delete" | "delete-confirm" | "restore"
  isProcessing: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ProductDeleteDialog({
  product,
  mode,
  isProcessing,
  onConfirm,
  onCancel,
}: ProductDeleteDialogProps) {
  if (mode === "delete") {
    return (
      <Modal
        open
        size="sm"
        title="Cannot delete"
        onClose={onCancel}
        footer={
          <Button variant="secondary" size="sm" onClick={onCancel}>
            Close
          </Button>
        }
      >
        <p className="text-sm text-gray-500">
          <strong>{product.name}</strong> still has stock in inventory. Sell or
          remove its stock first, then you can delete it.
        </p>
      </Modal>
    )
  }

  if (mode === "delete-confirm") {
    return (
      <Modal
        open
        size="sm"
        title="Delete product permanently?"
        onClose={onCancel}
        footer={
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={onCancel}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={onConfirm}
              isLoading={isProcessing}
            >
              Delete
            </Button>
          </div>
        }
      >
        <p className="text-sm text-gray-500">
          Are you sure you want to permanently delete{" "}
          <strong>{product.name}</strong>? This cannot be undone and will also
          remove its inventory and transaction history. Deleting is blocked if
          the product still has stock.
        </p>
      </Modal>
    )
  }

  if (mode === "restore") {
    return (
      <Modal
        open
        size="sm"
        title="Reactivate product?"
        onClose={onCancel}
        footer={
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={onCancel}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={onConfirm}
              isLoading={isProcessing}
            >
              Reactivate
            </Button>
          </div>
        }
      >
        <p className="text-sm text-gray-500">
          Are you sure you want to reactivate <strong>{product.name}</strong>?
          It will be available for stock in and stock out again.
        </p>
      </Modal>
    )
  }

  return (
    <Modal
      open
      size="sm"
      title="Archive product?"
      onClose={onCancel}
      footer={
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={onCancel}
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={onConfirm}
            isLoading={isProcessing}
          >
            Archive
          </Button>
        </div>
      }
    >
      <p className="text-sm text-gray-500">
        Are you sure you want to archive <strong>{product.name}</strong>?
        Archived products cannot be used for stock in or stock out.
      </p>
    </Modal>
  )
}
