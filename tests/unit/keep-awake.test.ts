import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";

// Supabase pauses a free project after about a week of low activity, and every page then returns 500.
describe("keep-awake schedule", () => {
  it("sends a daily-or-better GET to a page that queries the database on every request", () => {
    const { schedules } = JSON.parse(readFileSync("vercel.json", "utf8"));
    const job = schedules["keep-database-awake"];
    // Path schedules default to POST, which a page route does not serve.
    expect(job.requestMethod).toBe("GET");
    // Day-of-month, month and day-of-week stay open, so it runs every day.
    expect(job.schedule).toMatch(/^\d+ \S+ \* \* \*$/);

    const page = `app/(app)${job.path}/page.tsx`;
    expect(existsSync(page)).toBe(true);
    const source = readFileSync(page, "utf8");
    expect(source).toContain('dynamic = "force-dynamic"');
    expect(source).toMatch(/await[\s\S]*getOverview\(\)/);
  });
});
