import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useIdentity } from "../src/hooks/useIdentity";

describe("useIdentity", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("round-trips localStorage", () => {
    const { result } = renderHook(() => useIdentity("abc"));

    act(() => result.current.setIdentity({ response_id: "resp-1", name: "Zack" }));

    expect(result.current.identity).toEqual({ response_id: "resp-1", name: "Zack" });
    expect(JSON.parse(window.localStorage.getItem("doodle.identity.abc") ?? "{}")).toEqual({
      response_id: "resp-1",
      name: "Zack",
    });
  });

  it("clears identity and keeps slugs independent", () => {
    window.localStorage.setItem("doodle.identity.abc", JSON.stringify({ response_id: "one", name: "A" }));
    window.localStorage.setItem("doodle.identity.xyz", JSON.stringify({ response_id: "two", name: "B" }));

    const { result, rerender } = renderHook(({ slug }) => useIdentity(slug), {
      initialProps: { slug: "abc" },
    });

    expect(result.current.identity?.response_id).toBe("one");
    act(() => result.current.clearIdentity());
    expect(result.current.identity).toBeNull();

    rerender({ slug: "xyz" });
    expect(result.current.identity?.response_id).toBe("two");
  });
});

