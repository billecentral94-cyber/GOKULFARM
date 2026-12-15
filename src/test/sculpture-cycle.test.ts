import { describe, expect, it } from "vitest";

import { CYCLE_MS, cycleAt } from "@/components/site/sculpture/cycle";

describe("grape to logo cycle", () => {
  it("shows the grapes for exactly 2 seconds", () => {
    expect(cycleAt(0)).toEqual({ state: "grapes", morph: 0 });
    expect(cycleAt(1999)).toEqual({ state: "grapes", morph: 0 });
    expect(cycleAt(2000).state).toBe("transforming");
  });

  it("transforms in about a second, then shows the logo for exactly 2 seconds", () => {
    const logoStart = 2000 + 1100;
    expect(cycleAt(logoStart - 1).state).toBe("transforming");
    expect(cycleAt(logoStart)).toEqual({ state: "brand", morph: 1 });
    expect(cycleAt(logoStart + 1999)).toEqual({ state: "brand", morph: 1 });
    expect(cycleAt(logoStart + 2000).state).toBe("returning");
  });

  it("moves smoothly between the two states and repeats", () => {
    expect(cycleAt(2000 + 550).morph).toBeCloseTo(0.5);
    expect(cycleAt(5100 + 550).morph).toBeCloseTo(0.5);
    expect(CYCLE_MS).toBe(6200);
    expect(cycleAt(CYCLE_MS + 10)).toEqual({ state: "grapes", morph: 0 });
  });
});
