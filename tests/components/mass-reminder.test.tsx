// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MassReminder } from "@/components/holy-days/mass-reminder";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("MassReminder", () => {
  it("renders nothing on the server", () => {
    vi.setSystemTime(new Date(2026, 11, 8, 10));
    expect(renderToString(<MassReminder />)).toBe("");
  });

  it("announces a coming holy day and links to the full list", () => {
    vi.setSystemTime(new Date(2026, 11, 1, 10));
    render(<MassReminder />);
    expect(screen.getByText("Immaculate Conception of Mary")).toBeInTheDocument();
    expect(screen.getByText("In 7 days")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See all Mass days" })).toHaveAttribute("href", "/holy-days");
  });

  it("is a single link in its compact form", () => {
    vi.setSystemTime(new Date(2026, 11, 8, 10));
    render(<MassReminder compact />);
    expect(screen.getByRole("link", { name: /Today: Immaculate Conception of Mary/ })).toHaveAttribute("href", "/holy-days");
  });

  it("stays out of the way when no Mass day is near", () => {
    vi.setSystemTime(new Date(2026, 10, 11, 10));
    const { container } = render(<MassReminder />);
    expect(container).toBeEmptyDOMElement();
  });
});
