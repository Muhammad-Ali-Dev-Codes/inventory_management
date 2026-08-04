import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"
import "@testing-library/jest-dom/vitest"
import { FadeIn } from "../FadeIn"

const mockObserve = vi.fn()
const mockUnobserve = vi.fn()
const mockDisconnect = vi.fn()

beforeEach(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = mockObserve
      unobserve = mockUnobserve
      disconnect = mockDisconnect
      constructor() {}
    },
  )
  vi.stubGlobal("matchMedia", vi.fn().mockImplementation(() => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })))
  mockObserve.mockClear()
  mockUnobserve.mockClear()
  mockDisconnect.mockClear()
})

describe("FadeIn", () => {
  it("renders children", () => {
    render(<FadeIn>Hello</FadeIn>)
    expect(screen.getByText("Hello")).toBeInTheDocument()
  })

  it("wraps children in a div with transition classes", () => {
    const { container } = render(<FadeIn>Content</FadeIn>)
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.tagName).toBe("DIV")
    expect(wrapper).toHaveClass("transition-all")
    expect(wrapper).toHaveClass("duration-500")
    expect(wrapper).toHaveClass("ease-out")
  })

  it("starts invisible", () => {
    const { container } = render(<FadeIn>Content</FadeIn>)
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper).toHaveClass("opacity-0")
  })

  it("observes on mount", () => {
    render(<FadeIn>Content</FadeIn>)
    expect(mockObserve).toHaveBeenCalledTimes(1)
  })

  it("accepts custom className", () => {
    const { container } = render(<FadeIn className="my-class">Content</FadeIn>)
    const wrapper = container.firstChild as HTMLElement
    expect(wrapper).toHaveClass("my-class")
  })
})
