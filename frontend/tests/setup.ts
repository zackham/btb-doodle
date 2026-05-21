import "@testing-library/jest-dom/vitest";
import React from "react";
import { vi } from "vitest";

vi.mock("react-confetti", () => ({
  default: () => React.createElement("div", { "data-testid": "confetti" }),
}));
