import { describe, expect, it, vi, beforeEach } from "vitest"
import "@testing-library/jest-dom/vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { SupplierForm } from "../../components/SupplierForm"

describe("SupplierForm", () => {
  const onSubmit = vi.fn()
  const onCancel = vi.fn()

  beforeEach(() => {
    onSubmit.mockReset()
    onCancel.mockReset()
  })

  it("renders all form fields", () => {
    render(
      <SupplierForm isSubmitting={false} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    expect(screen.getByLabelText(/supplier name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/contact name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/address/i)).toBeInTheDocument()
  })

  it("renders submit button with correct label for create mode", () => {
    render(
      <SupplierForm isSubmitting={false} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    expect(screen.getByRole("button", { name: /add supplier/i })).toBeInTheDocument()
  })

  it("renders update label when defaultValues provided", () => {
    render(
      <SupplierForm
        defaultValues={{ name: "Acme Corp" }}
        isSubmitting={false}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />,
    )

    expect(screen.getByRole("button", { name: /update supplier/i })).toBeInTheDocument()
  })

  it("calls onCancel when cancel button is clicked", () => {
    render(
      <SupplierForm isSubmitting={false} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }))
    expect(onCancel).toHaveBeenCalled()
  })

  it("shows validation error when name is empty", async () => {
    render(
      <SupplierForm isSubmitting={false} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    fireEvent.click(screen.getByRole("button", { name: /add supplier/i }))

    expect(await screen.findByRole("alert")).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("disables buttons when submitting", () => {
    render(
      <SupplierForm isSubmitting={true} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    expect(screen.getByRole("button", { name: /cancel/i })).toBeDisabled()
  })
})
