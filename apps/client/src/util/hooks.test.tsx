import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useDisplayProfile } from "./hooks";

describe("hooks", () => {
  it("toggles profile display state", () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useDisplayProfile(false, callback));

    act(() => {
      result.current.onClick({ preventDefault: vi.fn() } as never);
    });

    expect(result.current.showProfile).toBe(true);
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
