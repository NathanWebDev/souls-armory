import { beforeEach, describe, expect, it, vi } from "vitest";

import { checkProfileUpdate } from "./profile-hook";

describe("checkProfileUpdate", () => {
  beforeEach(() => {
    vi.stubEnv("S3_STORAGE_S3_BUCKET_NAME", "souls-bucket");
    vi.stubEnv("S3_STORAGE_AWS_REGION", "us-east-1");
    vi.stubEnv("S3_PUBLIC_URL_BASE", "");
  });

  it("passes the update data through for e-mail verification", async () => {
    const update = { emailVerified: true };
    await expect(checkProfileUpdate(update, { path: "/verify-email" })).resolves.toEqual({ data: update });
  });

  it("passes the update data through when there is no request context", async () => {
    const update = { image: "https://lh3.googleusercontent.com/a/photo" };
    await expect(checkProfileUpdate(update)).resolves.toEqual({ data: update });
  });

  it("lets a valid profile edit through unchanged", async () => {
    const update = { description: "Hunter" };
    await expect(checkProfileUpdate(update, { path: "/update-user" })).resolves.toEqual({ data: update });
  });

  it("rejects an oversized description on a profile edit", async () => {
    await expect(
      checkProfileUpdate({ description: "x".repeat(501) }, { path: "/update-user" })
    ).rejects.toThrow("Description must be 500 characters or fewer");
  });

  it("rejects a picture from outside the bucket on a profile edit", async () => {
    await expect(
      checkProfileUpdate({ image: "https://evil.example/pixel.png" }, { path: "/update-user" })
    ).rejects.toThrow("Profile picture must be uploaded through Souls Armory.");
  });

  it("accepts a picture from the signed-in user's own folder on a profile edit", async () => {
    const update = { image: "https://souls-bucket.s3.us-east-1.amazonaws.com/avatars/user-1/avatar?v=1" };
    const context = { path: "/update-user", context: { session: { user: { id: "user-1" } } } };

    await expect(checkProfileUpdate(update, context)).resolves.toEqual({ data: update });
  });

  it("rejects a picture from another user's folder on a profile edit", async () => {
    const update = { image: "https://souls-bucket.s3.us-east-1.amazonaws.com/avatars/user-2/avatar" };
    const context = { path: "/update-user", context: { session: { user: { id: "user-1" } } } };

    await expect(checkProfileUpdate(update, context)).rejects.toThrow("Profile picture must be uploaded through Souls Armory.");
  });

  it("lets a normal e-mail sign-up through", async () => {
    const signUp = { name: "nathan", email: "n@example.com", image: null, description: "Hunter" };

    await expect(checkProfileUpdate(signUp, { path: "/sign-up/email" })).resolves.toEqual({ data: signUp });
  });

  it("rejects a picture on e-mail sign-up", async () => {
    await expect(
      checkProfileUpdate({ name: "nathan", image: "https://evil.example/pixel.png" }, { path: "/sign-up/email" })
    ).rejects.toThrow("Profile picture must be uploaded through Souls Armory.");
  });

  it("rejects an oversized description or name on e-mail sign-up", async () => {
    await expect(
      checkProfileUpdate({ name: "nathan", description: "x".repeat(501) }, { path: "/sign-up/email" })
    ).rejects.toThrow("Description must be 500 characters or fewer");
    await expect(
      checkProfileUpdate({ name: "x".repeat(31) }, { path: "/sign-up/email" })
    ).rejects.toThrow("Username must be at less than 30 characters");
  });

  it("keeps the provider's picture and name on a Google or Discord sign-up", async () => {
    const social = { name: "x".repeat(60), image: "https://lh3.googleusercontent.com/a/photo" };

    await expect(checkProfileUpdate(social, { path: "/callback/google" })).resolves.toEqual({ data: social });
  });
});
