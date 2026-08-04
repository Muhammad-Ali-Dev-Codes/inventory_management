import { describe, expect, it, vi } from "vitest"
import "@testing-library/jest-dom/vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { Modal } from "../Modal"

describe("Modal accessibility", () => {
  it("exposes dialog semantics and closes on Escape", () => {
    const onClose = vi.fn()

    render(
      <Modal open title="Confirm delete" onClose={onClose}>
        <p>Are you sure?</p>
      </Modal>,
    )

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true")
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-label", "Confirm delete")

    fireEvent.keyDown(document, { key: "Escape" })
    expect(onClose).toHaveBeenCalled()
  })

  it("renders nothing when closed", () => {
    render(
      <Modal open={false} title="Hidden" onClose={() => {}}>
        content
      </Modal>,
    )

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })
})
