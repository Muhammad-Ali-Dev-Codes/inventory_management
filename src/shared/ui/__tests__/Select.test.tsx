import { describe, it, expect } from "vitest"
import "@testing-library/jest-dom/vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { useForm } from "react-hook-form"
import { Select } from "../Select"

const OPTIONS = [
  { value: "s1", label: "Supplier A" },
  { value: "s2", label: "Supplier B" },
]

describe("Select (inline chevron)", () => {
  it("shows the placeholder text with the chevron next to it when empty", () => {
    render(<Select options={OPTIONS} placeholder="Select a supplier" />)
    const placeholder = screen.getByTestId("select-display")
    expect(placeholder).toHaveTextContent("Select a supplier")
    expect(placeholder).toHaveClass("text-gray-400")
  })

  it("updates the visible label when a selection changes", () => {
    render(<Select options={OPTIONS} placeholder="Select a supplier" />)
    const select = screen.getByRole("combobox")
    fireEvent.change(select, { target: { value: "s2" } })
    const label = screen.getByTestId("select-display")
    expect(label).toHaveTextContent("Supplier B")
    expect(label).toHaveClass("text-gray-900")
  })

  it("shows the selected value label when controlled via value prop", () => {
    render(<Select options={OPTIONS} value="s1" onChange={() => {}} />)
    expect(screen.getByTestId("select-display")).toHaveTextContent("Supplier A")
  })

  it("synchronizes the visible label when react-hook-form pre-fills a value", () => {
    function Form() {
      const { register } = useForm({ defaultValues: { supplier_id: "s2" } })
      return <Select options={OPTIONS} {...register("supplier_id")} />
    }
    render(<Form />)
    expect(screen.getByTestId("select-display")).toHaveTextContent("Supplier B")
  })

  it("keeps the native select functional for the dropdown", () => {
    render(<Select options={OPTIONS} placeholder="Pick" />)
    const select = screen.getByRole("combobox")
    expect(select.tagName).toBe("SELECT")
    expect(select).toHaveClass("appearance-none")
  })
})
