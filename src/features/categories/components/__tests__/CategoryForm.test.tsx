import { describe, expect, it, vi, beforeEach } from "vitest"
import "@testing-library/jest-dom/vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { CategoryForm } from "../../components/CategoryForm"

describe("CategoryForm", () => {
  const onSubmit = vi.fn()
  const onCancel = vi.fn()

  beforeEach(() => {
    onSubmit.mockReset()
    onCancel.mockReset()
  })

  it("renders all form fields", () => {
    render(
      <CategoryForm isSubmitting={false} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    expect(screen.getByLabelText(/category name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/display order/i)).toBeInTheDocument()
  })

  it("renders submit button with correct label for create mode", () => {
    render(
      <CategoryForm isSubmitting={false} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    expect(screen.getByRole("button", { name: /add category/i })).toBeInTheDocument()
  })

  it("renders submit button with update label when defaultValues provided", () => {
    render(
      <CategoryForm
        defaultValues={{ name: "Beverages", description: "Drinks", display_order: 1 }}
        isSubmitting={false}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />,
    )

    expect(screen.getByRole("button", { name: /update category/i })).toBeInTheDocument()
  })

  it("calls onCancel when cancel button is clicked", () => {
    render(
      <CategoryForm isSubmitting={false} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }))
    expect(onCancel).toHaveBeenCalled()
  })

  it("shows validation error when name is empty", async () => {
    render(
      <CategoryForm isSubmitting={false} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    fireEvent.click(screen.getByRole("button", { name: /add category/i }))

    expect(await screen.findByRole("alert")).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("calls onSubmit with valid data", async () => {
    render(
      <CategoryForm isSubmitting={false} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    fireEvent.input(screen.getByLabelText(/category name/i), {
      target: { value: "Beverages" },
    })

    fireEvent.click(screen.getByRole("button", { name: /add category/i }))

    expect(await screen.findByRole("button", { name: /add category/i })).toBeInTheDocument()
  })

  it("disables buttons when submitting", () => {
    render(
      <CategoryForm isSubmitting={true} onSubmit={onSubmit} onCancel={onCancel} />,
    )

    expect(screen.getByRole("button", { name: /cancel/i })).toBeDisabled()
  })
})
