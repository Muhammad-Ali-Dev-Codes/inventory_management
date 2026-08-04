import { describe, it, expect, vi } from "vitest"
import "@testing-library/jest-dom/vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { ErrorState } from "../ErrorState"

describe("ErrorState", () => {
  it("renders default title and description", () => {
    render(<ErrorState />)
    expect(
      screen.getByRole("heading", { name: "Something went wrong" }),
    ).toBeInTheDocument()
    expect(
      screen.getByText("We couldn't load this data. Please try again."),
    ).toBeInTheDocument()
  })

  it("renders custom title and description", () => {
    render(<ErrorState title="Failed to load" description="Network error." />)
    expect(
      screen.getByRole("heading", { name: "Failed to load" }),
    ).toBeInTheDocument()
    expect(screen.getByText("Network error.")).toBeInTheDocument()
  })

  it("marks the container with role alert", () => {
    render(<ErrorState />)
    expect(screen.getByRole("alert")).toBeInTheDocument()
  })

  it("shows a retry button when onRetry is provided and triggers it", () => {
    const onRetry = vi.fn()
    render(<ErrorState onRetry={onRetry} />)
    const button = screen.getByRole("button", { name: "Try Again" })
    fireEvent.click(button)
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it("hides the retry button when onRetry is omitted", () => {
    render(<ErrorState />)
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })
})
