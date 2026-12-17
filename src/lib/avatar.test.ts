import { beforeEach, describe, expect, it, vi } from "vitest";

import { validateProfileUpdate } from "./avatar";

describe("validateProfileUpdate", () => {
  beforeEach(() => {
    vi.stubEnv("S3_STORAGE_S3_BUCKET_NAME", "souls-bucket");
    vi.stubEnv("S3_STORAGE_AWS_REGION", "us-east-1");
    vi.stubEnv("S3_PUBLIC_URL_BASE", "");
  });

  it("allows updates that touch neither field", () => {
    expect(validateProfileUpdate({})).toBeNull();
  });

  it("allows a description of 500 characters and rejects 501", () => {
    expect(validateProfileUpdate({ description: "x".repeat(500) })).toBeNull();
    expect(validateProfileUpdate({ description: "x".repeat(501) })).toBe(
      "Description must be 500 characters or fewer"
    );
  });

  it("allows a picture from the bucket's avatars folder", () => {
    const image = "https://souls-bucket.s3.us-east-1.amazonaws.com/avatars/user-1/avatar?v=1";
    expect(validateProfileUpdate({ image }, "user-1")).toBeNull();
  });

  it("rejects a picture from another user's folder, including a longer id with the same start", () => {
    expect(
      validateProfileUpdate({ image: "https://souls-bucket.s3.us-east-1.amazonaws.com/avatars/user-2/avatar" }, "user-1")
    ).toMatch(/uploaded through/);
    expect(
      validateProfileUpdate({ image: "https://souls-bucket.s3.us-east-1.amazonaws.com/avatars/user-10/avatar" }, "user-1")
    ).toMatch(/uploaded through/);
  });

  it("rejects any picture when there is no user id", () => {
    expect(
      validateProfileUpdate({ image: "https://souls-bucket.s3.us-east-1.amazonaws.com/avatars/user-1/avatar" })
    ).toMatch(/uploaded through/);
  });

  it("ignores a missing or null picture", () => {
    expect(validateProfileUpdate({ image: null })).toBeNull();
    expect(validateProfileUpdate({ image: undefined })).toBeNull();
  });

  it("allows a name of 2 to 30 characters and rejects 1 or 31", () => {
    expect(validateProfileUpdate({ name: "ab" })).toBeNull();
    expect(validateProfileUpdate({ name: "x".repeat(30) })).toBeNull();
    expect(validateProfileUpdate({ name: "a" })).toBe("Username must be at least 2 characters");
    expect(validateProfileUpdate({ name: "x".repeat(31) })).toBe("Username must be at less than 30 characters");
  });

  it("allows removing the picture", () => {
    expect(validateProfileUpdate({ image: "" })).toBeNull();
  });

  it("rejects a picture from anywhere else", () => {
    expect(validateProfileUpdate({ image: "https://evil.example/pixel.png" })).toMatch(/uploaded through/);
    expect(
      validateProfileUpdate({ image: "https://souls-bucket.s3.us-east-1.amazonaws.com/other/file.png" })
    ).toMatch(/uploaded through/);
  });

  it("uses S3_PUBLIC_URL_BASE when it is set", () => {
    vi.stubEnv("S3_PUBLIC_URL_BASE", "https://cdn.example.com");
    expect(validateProfileUpdate({ image: "https://cdn.example.com/avatars/u/avatar?v=1" }, "u")).toBeNull();
    expect(
      validateProfileUpdate({ image: "https://souls-bucket.s3.us-east-1.amazonaws.com/avatars/u/avatar" }, "u")
    ).toMatch(/uploaded through/);
  });
});
