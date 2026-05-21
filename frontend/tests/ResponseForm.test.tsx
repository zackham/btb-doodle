import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ResponseForm } from "../src/components/ResponseForm";
import { pollFixture } from "./testData";

describe("ResponseForm", () => {
  it("keeps selected choices visible while submitting", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const data = pollFixture();
    const props = {
      data,
      resetKey: "new-demo",
      title: "Select your availability",
      initialName: "Eli",
      initialVotes: {},
      submitLabel: "Submit response",
      onSubmit,
    };
    const { rerender } = render(<ResponseForm {...props} />);

    await user.click(within(screen.getByRole("group", { name: "slot-a" })).getByRole("button", { name: "Yes" }));
    expect(
      within(screen.getByRole("group", { name: "slot-a" })).getByRole("button", { name: "Yes" }),
    ).toHaveAttribute("aria-pressed", "true");

    rerender(<ResponseForm {...props} initialVotes={{}} isSubmitting />);

    expect(
      within(screen.getByRole("group", { name: "slot-a" })).getByRole("button", { name: "Yes" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      within(screen.getByRole("group", { name: "slot-a" })).getByRole("button", { name: "No" }),
    ).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Saving..." })).toBeDisabled();
  });
});
