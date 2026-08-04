import { describe, expect, it, vi } from "vitest"
import "@testing-library/jest-dom/vitest"
import { render, screen } from "@testing-library/react"
import { Table, type Column } from "../Table"

interface TestItem {
  id: string
  name: string
  value: number
}

const columns: Column<TestItem>[] = [
  { key: "name", label: "Name", render: (item) => item.name },
  { key: "value", label: "Value", render: (item) => String(item.value), align: "right" },
]

const data: TestItem[] = [
  { id: "1", name: "Alpha", value: 100 },
  { id: "2", name: "Beta", value: 200 },
]

describe("Table", () => {
  it("renders column headers", () => {
    render(<Table columns={columns} data={data} keyExtractor={(i) => i.id} />)

    expect(screen.getByText("Name")).toBeInTheDocument()
    expect(screen.getByText("Value")).toBeInTheDocument()
  })

  it("renders data rows", () => {
    render(<Table columns={columns} data={data} keyExtractor={(i) => i.id} />)

    expect(screen.getByText("Alpha")).toBeInTheDocument()
    expect(screen.getByText("100")).toBeInTheDocument()
    expect(screen.getByText("Beta")).toBeInTheDocument()
    expect(screen.getByText("200")).toBeInTheDocument()
  })

  it("shows loading skeletons when isLoading is true", () => {
    const { container } = render(
      <Table columns={columns} data={[]} keyExtractor={(i) => i.id} isLoading={true} />,
    )

    // Should render 5 skeleton rows (tbody only, not counting the thead row)
    const skeletonRows = container.querySelectorAll("tbody tr")
    expect(skeletonRows.length).toBe(5)
  })

  it("shows empty state when data is empty", () => {
    render(
      <Table
        columns={columns}
        data={[]}
        keyExtractor={(i) => i.id}
        emptyTitle="No items found"
      />,
    )

    expect(screen.getByText("No items found")).toBeInTheDocument()
  })

  it("shows error state with retry button", () => {
    const onRetry = vi.fn()
    render(
      <Table
        columns={columns}
        data={[]}
        keyExtractor={(i) => i.id}
        error="Something broke"
        onRetry={onRetry}
      />,
    )

    expect(screen.getByRole("alert")).toBeInTheDocument()
  })

  it("sets aria-sort on sorted column", () => {
    render(
      <Table
        columns={columns}
        data={data}
        keyExtractor={(i) => i.id}
        sortKey="name"
        sortDirection="asc"
      />,
    )

    const nameHeader = screen.getByText("Name").closest("th")
    expect(nameHeader).toHaveAttribute("aria-sort", "ascending")
  })

  it("applies scope col to all headers", () => {
    const { container } = render(
      <Table columns={columns} data={data} keyExtractor={(i) => i.id} />,
    )

    const headers = container.querySelectorAll("th")
    headers.forEach((th) => {
      expect(th).toHaveAttribute("scope", "col")
    })
  })
})
