import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createPoll } from "../src/lib/api";
import { NewPoll } from "../src/pages/NewPoll";

vi.mock("../src/lib/api", () => ({
  createPoll: vi.fn(),
}));

const mockedCreatePoll = vi.mocked(createPoll);

function renderNewPoll() {
  return render(
    <MemoryRouter>
      <NewPoll />
    </MemoryRouter>,
  );
}

describe("NewPoll", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-05-18T12:00:00Z"));
    window.localStorage.clear();
    mockedCreatePoll.mockResolvedValue({ slug: "demo", response_id: "resp-demo" });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("moves directly from forum date selection to slots and creates a month-based title", async () => {
    const user = userEvent.setup();
    renderNewPoll();

    await user.type(screen.getByPlaceholderText("Your name"), "Zack");
    await user.keyboard("{Enter}");
    await user.click(screen.getByRole("button", { name: /Reschedule a forum date/i }));

    expect(screen.queryByRole("button", { name: "Continue" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Wednesday, June 17, 2026" }));

    expect(screen.getByRole("heading", { name: "Slots to offer", level: 1 })).toBeInTheDocument();
    expect(screen.queryByText("Forum date changing")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "2026-06-17 8 AM Not selected" }));
    await user.click(screen.getByRole("button", { name: "Create poll" }));

    await waitFor(() => expect(mockedCreatePoll).toHaveBeenCalled());
    expect(mockedCreatePoll).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Reschedule June Forum",
      }),
    );
  });
});
