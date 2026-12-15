import { formatDate, formatPrice, formatTime } from "../utils/format";

describe("formatPrice", () => {
  it("shows Free for a zero price", () => {
    expect(formatPrice("0.00")).toBe("Free");
  });

  it("shows the amount in shillings with commas", () => {
    expect(formatPrice("1500.00")).toBe("KES 1,500");
  });
});

describe("formatDate and formatTime", () => {
  it("returns readable text that includes the year", () => {
    expect(formatDate("2026-12-20T19:00:00")).toContain("2026");
  });

  it("returns a time string", () => {
    expect(formatTime("2026-12-20T19:00:00")).toMatch(/\d/);
  });
});