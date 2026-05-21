import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ChoiceToggle } from "../src/components/ChoiceToggle";

describe("ChoiceToggle", () => {
  it("renders three states and calls onChange when selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<ChoiceToggle value="no" onChange={onChange} name="slot-a" />);

    expect(screen.getByRole("button", { name: "Yes" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "If need be" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "No" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Yes" }));

    expect(onChange).toHaveBeenCalledWith("yes");
  });

  it("marks the selected state distinctly", () => {
    render(<ChoiceToggle value="if_need_be" onChange={() => undefined} name="slot-a" />);

    const selected = screen.getByRole("button", { name: "If need be" });
    expect(selected).toHaveAttribute("data-selected", "true");
    expect(selected.className).toContain("data-[selected=true]:bg-amber-400");
  });
});

