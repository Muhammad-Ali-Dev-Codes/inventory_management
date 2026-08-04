import { describe, it, expect } from "vitest"
import "@testing-library/jest-dom/vitest"
import { render, screen } from "@testing-library/react"
import { Package } from "lucide-react"
import { EmptyState } from "../EmptyState"

describe("EmptyState", () => {
  it("renders the title and description", () => {
    render(
      <EmptyState
        title="No products yet"
        description="Create your first product to get started."
      />,
    )
    expect(
      screen.getByRole("heading", { name: "No products yet" }),
    ).toBeInTheDocument()
    expect(
      screen.getByText("Create your first product to get started."),
    ).toBeInTheDocument()
  })

  it("renders the icon when provided and marks it aria-hidden", () => {
    render(<EmptyState icon={Package} title="Empty" />)
    expect(document.querySelector("svg")).toBeInTheDocument()
    expect(document.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  })

  it("does not render the icon when omitted", () => {
    render(<EmptyState title="Empty" />)
    expect(document.querySelector("svg")).not.toBeInTheDocument()
  })

  it("renders the action node", () => {
    render(
      <EmptyState
        title="Empty"
        action={<button type="button">Add item</button>}
      />,
    )
    expect(
      screen.getByRole("button", { name: "Add item" }),
    ).toBeInTheDocument()
  })

  it("omits the description when not provided", () => {
    render(<EmptyState title="Empty" />)
    expect(screen.queryByRole("paragraph")).not.toBeInTheDocument()
  })
})
