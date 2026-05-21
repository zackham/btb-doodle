import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { MonthCalendar } from "../src/components/MonthCalendar";
import type { SlotDraft } from "../src/types/poll";

function CalendarHarness() {
  const [value, setValue] = useState<SlotDraft[]>([]);
  return (
    <>
      <MonthCalendar value={value} onChange={setValue} />
      <output data-testid="value">{JSON.stringify(value)}</output>
    </>
  );
}

function firstEnabledBlock(label: "8 AM" | "1 PM") {
  return screen
    .getAllByRole("button", { name: new RegExp(` ${label} `) })
    .find((button) => !button.hasAttribute("disabled")) as HTMLButtonElement;
}

describe("MonthCalendar", () => {
  it("cycles add, if-need-be, remove", async () => {
    const user = userEvent.setup();
    render(<CalendarHarness />);
    const button = firstEnabledBlock("8 AM");

    await user.click(button);
    expect(screen.getByTestId("value")).toHaveTextContent('"choice":"yes"');

    await user.click(button);
    expect(screen.getByTestId("value")).toHaveTextContent('"choice":"if_need_be"');

    await user.click(button);
    expect(screen.getByTestId("value")).toHaveTextContent("[]");
  });

  it("shift-click jumps straight to if-need-be", () => {
    render(<CalendarHarness />);
    fireEvent.click(firstEnabledBlock("1 PM"), { shiftKey: true });

    expect(screen.getByTestId("value")).toHaveTextContent('"choice":"if_need_be"');
  });

  it("keeps weekend controls selectable", () => {
    render(<MonthCalendar value={[]} onChange={() => undefined} centerDate="2026-06-09" />);

    expect(screen.getByRole("button", { name: "2026-06-07 8 AM Not selected" })).toBeEnabled();
  });

  it("can center on a selected forum date and keep the visible week selectable", () => {
    render(<MonthCalendar value={[]} onChange={() => undefined} centerDate="2026-06-09" />);

    expect(screen.getByText("Target date")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2026-06-09 8 AM Not selected" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "2026-05-25 8 AM Not selected" })).toBeEnabled();
  });

  it("can add weeks before and after the starting window", async () => {
    const user = userEvent.setup();
    render(<MonthCalendar value={[]} onChange={() => undefined} centerDate="2026-06-09" />);

    expect(screen.queryByRole("button", { name: "2026-05-24 8 AM Not selected" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add previous week" }));
    expect(screen.getByRole("button", { name: "2026-05-24 8 AM Not selected" })).toBeEnabled();

    expect(screen.queryByRole("button", { name: "2026-07-01 8 AM Not selected" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add next week" }));
    expect(screen.getByRole("button", { name: "2026-07-01 8 AM Not selected" })).toBeEnabled();
  });
});
