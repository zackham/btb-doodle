import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { ForumDatePicker } from "../src/components/ForumDatePicker";

function PickerHarness({ fromDate }: { fromDate: Date }) {
  const [value, setValue] = useState("");
  return <ForumDatePicker value={value} onChange={setValue} fromDate={fromDate} />;
}

describe("ForumDatePicker", () => {
  it("shows the next twelve months and lets any future in-month date be selected", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(<ForumDatePicker value="" onChange={onChange} fromDate={new Date("2026-05-18T12:00:00Z")} />);

    expect(screen.getByText("May 2026")).toBeInTheDocument();
    expect(screen.getByText("April 2027")).toBeInTheDocument();
    expect(screen.getByText("June 2026")).toBeInTheDocument();
    expect(screen.getByText("Standard: Tue, Jun 9")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Wednesday, June 17, 2026" }));

    expect(onChange).toHaveBeenCalledWith("2026-06-17");
  });

  it("collapses after selection and can be expanded with Edit", async () => {
    const user = userEvent.setup();

    render(<PickerHarness fromDate={new Date("2026-05-18T12:00:00Z")} />);

    await user.click(screen.getByRole("button", { name: "Wednesday, June 17, 2026" }));

    expect(screen.getByText("Forum date changing")).toBeInTheDocument();
    expect(screen.getByText("Wednesday, June 17, 2026")).toBeInTheDocument();
    expect(screen.queryByText("June 2026")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));

    expect(screen.getByText("Which forum date is changing?")).toBeInTheDocument();
    expect(screen.getByText("June 2026")).toBeInTheDocument();
  });
});
