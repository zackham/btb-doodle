import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ResultsMatrix } from "../src/components/ResultsMatrix";
import { pollFixture } from "./testData";

describe("ResultsMatrix", () => {
  it("colors cells and shows score sidebar values", () => {
    render(
      <MemoryRouter>
        <ResultsMatrix data={pollFixture()} />
      </MemoryRouter>,
    );

    expect(screen.getByTitle("Zack: Yes").className).toContain("bg-green-600");
    expect(screen.getByTitle("Maya: No").className).toContain("bg-neutral-200");
    expect(screen.getAllByText(/1 yes \/ 0 maybe \/ 1 no/).length).toBeGreaterThan(0);
  });

  it("sort toggle switches chronological to score order", () => {
    const data = pollFixture();
    data.responses[0].votes = { "slot-b": "yes" };
    data.responses[1].votes = { "slot-b": "yes" };

    render(
      <MemoryRouter>
        <ResultsMatrix data={data} />
      </MemoryRouter>,
    );

    const bodyRowsBefore = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(bodyRowsBefore[0]).toHaveTextContent("Mon, Jun 1");

    fireEvent.click(screen.getByRole("button", { name: "Score" }));

    const bodyRowsAfter = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(bodyRowsAfter[0]).toHaveTextContent("Tue, Jun 2");
  });
});

