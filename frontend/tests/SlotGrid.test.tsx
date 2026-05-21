import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SlotGrid } from "../src/components/SlotGrid";

const slots = [
  { id: "slot-a", date: "2026-06-01", block: "AM" as const },
  { id: "slot-b", date: "2026-06-02", block: "PM" as const },
];

describe("SlotGrid", () => {
  it("renders one row per slot with No as the default", () => {
    render(<SlotGrid slots={slots} />);

    expect(screen.getByText(/Mon, Jun 1 · 8 AM/)).toBeInTheDocument();
    expect(screen.getByText(/Tue, Jun 2 · 1 PM/)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "No" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "No" })[0]).toHaveAttribute("aria-pressed", "true");
  });

  it("updates choice state", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SlotGrid slots={slots} onChange={onChange} />);

    await user.click(screen.getAllByRole("button", { name: "Yes" })[0]);

    expect(onChange).toHaveBeenCalledWith({ "slot-a": "yes" });
  });
});
