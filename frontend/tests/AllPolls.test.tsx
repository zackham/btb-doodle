import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { usePolls } from "../src/hooks/usePoll";
import { AllPolls } from "../src/pages/AllPolls";

vi.mock("../src/hooks/usePoll", () => ({
  usePolls: vi.fn(),
}));

const mockedUsePolls = vi.mocked(usePolls);

describe("AllPolls", () => {
  it("lists polls with links into each poll", () => {
    mockedUsePolls.mockReturnValue({
      isLoading: false,
      isError: false,
      data: [
        {
          slug: "june-forum",
          title: "Reschedule June Forum",
          created_by_name: "Zack",
          created_at: "2026-05-18T18:00:00Z",
          response_count: 4,
          slot_count: 8,
        },
      ],
    } as ReturnType<typeof usePolls>);

    render(
      <MemoryRouter>
        <AllPolls />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "All polls" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Reschedule June Forum/ })).toHaveAttribute(
      "href",
      "/p/june-forum/results",
    );
    expect(screen.getByRole("link", { name: /Select availability/ })).toHaveAttribute(
      "href",
      "/p/june-forum",
    );
    expect(screen.getByRole("link", { name: "Results" })).toHaveAttribute(
      "href",
      "/p/june-forum/results",
    );
    expect(screen.getByText("4 responses")).toBeInTheDocument();
  });
});
