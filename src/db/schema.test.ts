import { describe, expect, it } from "vitest";
import { getTableConfig } from "drizzle-orm/pg-core";

import { rateLimit, schema } from "./schema";

describe("schema", () => {
  it("exposes the rateLimit table to the auth adapter", () => {
    expect(schema.rateLimit).toBe(rateLimit);
  });

  it("keeps the rate limit key unique", () => {
    const { columns } = getTableConfig(rateLimit);

    expect(columns.find((column) => column.name === "key")?.isUnique).toBe(true);
  });
});
