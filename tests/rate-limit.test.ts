import { beforeEach, describe, expect, it } from "vitest";

import { __resetRateLimit, rateLimit } from "@/lib/security/rate-limit";

describe("rateLimit", () => {
  beforeEach(() => __resetRateLimit());

  it("bloqueia após o limite dentro da janela", () => {
    const opts = { limit: 3, windowMs: 60_000 };
    expect(rateLimit("k", opts).ok).toBe(true);
    expect(rateLimit("k", opts).ok).toBe(true);
    expect(rateLimit("k", opts).ok).toBe(true);
    expect(rateLimit("k", opts).ok).toBe(false);
    expect(rateLimit("outra", opts).ok).toBe(true);
  });
});
