import { describe, expect, it } from "vitest";
import config from "../astro.config.mjs";

describe("astro config", () => {
  it("keeps the whitespace between inline elements", () => {
    expect(config.compressHTML).toBe(false);
  });

  it("ships without the dev toolbar", () => {
    expect(config.devToolbar?.enabled).toBe(false);
  });
});
