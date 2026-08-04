import { describe, it, expect, vi } from "vitest"
import "@testing-library/jest-dom/vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { Pagination } from "../Pagination"

describe("Pagination", () => {
  const onPageChange = vi.fn()

  it("renders nothing when there is a single page", () => {
    const { container } = render(
      <Pagination
        currentPage={1}
        totalPages={1}
        totalItems={5}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it("shows the current item range", () => {
    render(
      <Pagination
        currentPage={2}
        totalPages={4}
        totalItems={40}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    )
    expect(
      screen.getByText((content) => content.startsWith("Showing")),
    ).toBeInTheDocument()
    expect(screen.getByText("11")).toBeInTheDocument()
    expect(screen.getByText("20")).toBeInTheDocument()
    expect(screen.getByText("40")).toBeInTheDocument()
  })

  it("marks the current page button with aria-current", () => {
    render(
      <Pagination
        currentPage={2}
        totalPages={4}
        totalItems={40}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    )
    expect(
      screen.getByRole("button", { current: "page" }),
    ).toHaveTextContent("2")
  })

  it("disables Previous on the first page and Next on the last", () => {
    render(
      <Pagination
        currentPage={1}
        totalPages={3}
        totalItems={30}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    )
    expect(
      screen.getByRole("button", { name: "Previous page" }),
    ).toBeDisabled()
    expect(screen.getByRole("button", { name: "Next page" })).not.toBeDisabled()
  })

  it("calls onPageChange when a page number is clicked", () => {
    render(
      <Pagination
        currentPage={1}
        totalPages={3}
        totalItems={30}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "3" }))
    expect(onPageChange).toHaveBeenCalledWith(3)
  })

  it("calls onPageChange with previous/next values via arrow buttons", () => {
    render(
      <Pagination
        currentPage={2}
        totalPages={3}
        totalItems={30}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }))
    expect(onPageChange).toHaveBeenCalledWith(1)
    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(onPageChange).toHaveBeenCalledWith(3)
  })

  it("renders ellipses when there are many pages", () => {
    render(
      <Pagination
        currentPage={5}
        totalPages={10}
        totalItems={100}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    )
    expect(screen.getAllByText("...")).toHaveLength(2)
  })
})
