// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SimbangGabiCard } from "@/components/simbang-gabi/home-card";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});

function renderOn(date: Date) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(date);
  return render(<SimbangGabiCard />);
}

describe("SimbangGabiCard", () => {
  it("shows today's Mass and the count in season", () => {
    localStorage.setItem("ora:simbang-gabi:v1", JSON.stringify({ year: 2026, attended: [1, 2], intention: "" }));
    renderOn(new Date(2026, 11, 18, 9));
    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe("/simbang-gabi");
    expect(link.textContent).toContain("Mass 3 of 9");
    expect(link.textContent).toContain("2 of 9 marked");
  });

  it("stays through Christmas Day", () => {
    renderOn(new Date(2026, 11, 25, 9));
    expect(screen.getByRole("link").textContent).toContain("Merry Christmas");
  });

  it.each([new Date(2026, 11, 14), new Date(2026, 11, 26)])("renders nothing outside the season (%s)", (date) => {
    expect(renderOn(date).container.firstChild).toBeNull();
  });
});
