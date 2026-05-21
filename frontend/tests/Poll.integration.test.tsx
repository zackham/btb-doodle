import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Poll } from "../src/pages/Poll";
import { pollFixture } from "./testData";

const mutateCreate = vi.fn();
const mutateUpdate = vi.fn();
const refetch = vi.fn();

vi.mock("../src/hooks/usePoll", () => ({
  usePoll: vi.fn(() => ({
    isLoading: false,
    isError: false,
    data: pollFixture(),
    refetch,
  })),
  useCreateResponse: vi.fn(() => ({
    isPending: false,
    mutateAsync: mutateCreate,
  })),
  useUpdateResponse: vi.fn(() => ({
    isPending: false,
    mutateAsync: mutateUpdate,
  })),
}));

function renderPoll() {
  const queryClient = new QueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/p/demo"]}>
        <Routes>
          <Route path="/p/:slug" element={<Poll view="entry" />} />
          <Route path="/p/:slug/respond" element={<Poll view="respond" />} />
          <Route path="/p/:slug/results" element={<Poll view="results" />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("Poll integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mutateCreate.mockResolvedValue({ response_id: "resp-new" });
    mutateUpdate.mockResolvedValue({ response_id: "resp-existing" });
    refetch.mockResolvedValue(undefined);
  });

  it("walks respond to submit to results and exposes edit-anyone links", async () => {
    const user = userEvent.setup();
    renderPoll();

    expect(screen.getByRole("heading", { name: "June Forum Date" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Your name"), "Eli");
    await user.click(screen.getByRole("button", { name: "Select availability" }));

    expect(screen.getByText("Select your availability")).toBeInTheDocument();
    expect(screen.getByLabelText("Your name")).toHaveValue("Eli");
    await user.click(screen.getAllByRole("button", { name: "Yes" })[0]);
    await user.click(screen.getByRole("button", { name: "Submit response" }));

    await waitFor(() => expect(mutateCreate).toHaveBeenCalled());
    expect(window.localStorage.getItem("doodle.identity.demo")).toContain("resp-new");
    await waitFor(() => expect(screen.getByText("Full matrix")).toBeInTheDocument());
    expect(screen.getByRole("dialog", { name: "Thanks, Eli." })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "View results" }));
    expect(screen.queryByRole("dialog", { name: "Thanks, Eli." })).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Edit responses"));
    const mayaLinks = screen.getAllByRole("link", { name: /Maya/ });
    expect(mayaLinks.some((link) => link.getAttribute("href") === "/p/demo/edit/resp-maya")).toBe(true);
  });

  it("starts a new response when the entry name differs from the saved identity", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      "doodle.identity.demo",
      JSON.stringify({ response_id: "resp-zack", name: "Zack" }),
    );
    renderPoll();

    const entryName = screen.getByLabelText("Your name");
    expect(entryName).toHaveValue("Zack");
    await user.clear(entryName);
    await user.type(entryName, "Eli");
    await user.click(screen.getByRole("button", { name: "Select availability" }));

    expect(window.localStorage.getItem("doodle.identity.demo")).toBeNull();
    expect(screen.getByText("Select your availability")).toBeInTheDocument();
    expect(screen.queryByText("Update your availability")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Your name")).toHaveValue("Eli");

    await user.click(screen.getByRole("button", { name: "Submit response" }));

    await waitFor(() =>
      expect(mutateCreate).toHaveBeenCalledWith({
        name: "Eli",
        votes: [],
      }),
    );
    expect(mutateUpdate).not.toHaveBeenCalled();
    expect(window.localStorage.getItem("doodle.identity.demo")).toContain("resp-new");
  });
});
