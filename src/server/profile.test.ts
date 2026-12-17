import { beforeEach, describe, expect, it, vi } from "vitest";

const getSession = vi.fn();
const createPresignedPost = vi.fn();
const awsCredentialsProvider = vi.hoisted(() => vi.fn(() => "role-credentials"));
const s3Config = vi.hoisted(() => vi.fn());

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: (...args: unknown[]) => getSession(...args) } },
}));
vi.mock("@aws-sdk/client-s3", () => ({
  S3Client: class {
    constructor(config: unknown) {
      s3Config(config);
    }
  },
}));
vi.mock("@vercel/functions/oidc", () => ({ awsCredentialsProvider }));
vi.mock("@aws-sdk/s3-presigned-post", () => ({
  createPresignedPost: (...args: unknown[]) => createPresignedPost(...args),
}));

import { getAvatarUpload } from "./profile";

describe("getAvatarUpload", () => {
  beforeEach(() => {
    getSession.mockReset();
    createPresignedPost.mockReset();
    awsCredentialsProvider.mockClear();
    s3Config.mockClear();
    getSession.mockResolvedValue({ user: { id: "user-1" } });
    createPresignedPost.mockResolvedValue({ url: "https://bucket.example", fields: { key: "k" } });
    vi.stubEnv("S3_STORAGE_S3_BUCKET_NAME", "souls-bucket");
    vi.stubEnv("S3_STORAGE_AWS_REGION", "us-east-1");
    vi.stubEnv("S3_STORAGE_AWS_ROLE_ARN", "arn:aws:iam::123456789012:role/souls");
    vi.stubEnv("S3_PUBLIC_URL_BASE", "");
  });

  it("rejects a signed-out user", async () => {
    getSession.mockResolvedValue(null);
    const result = await getAvatarUpload("image/png");
    expect(result.success).toBe(false);
    expect(createPresignedPost).not.toHaveBeenCalled();
  });

  it("rejects a file type that is not allowed", async () => {
    const result = await getAvatarUpload("image/gif");
    expect(result).toMatchObject({ success: false, message: expect.stringContaining("PNG") });
    expect(createPresignedPost).not.toHaveBeenCalled();
  });

  it("reports that uploads are not configured when the bucket is missing", async () => {
    vi.stubEnv("S3_STORAGE_S3_BUCKET_NAME", "");
    const result = await getAvatarUpload("image/png");
    expect(result).toMatchObject({ success: false, message: expect.stringContaining("not configured") });
  });

  it("signs an upload to the user's own fixed key with a size limit", async () => {
    const result = await getAvatarUpload("image/webp");

    expect(result.success).toBe(true)
    const options = createPresignedPost.mock.calls[0][1];
    expect(options.Key).toBe("avatars/user-1/avatar");
    expect(options.Conditions).toContainEqual(["content-length-range", 1, 2 * 1024 * 1024]);
    expect(options.Conditions).toContainEqual(["eq", "$Content-Type", "image/webp"]);
  });

  it("builds the public URL from the bucket, or from S3_PUBLIC_URL_BASE when set", async () => {
    const plain = await getAvatarUpload("image/png");
    expect(plain).toMatchObject({
      publicUrl: expect.stringMatching(/^https:\/\/souls-bucket\.s3\.us-east-1\.amazonaws\.com\/avatars\/user-1\/avatar\?v=\d+$/),
    });

    vi.stubEnv("S3_PUBLIC_URL_BASE", "https://cdn.example.com");
    const cdn = await getAvatarUpload("image/png");
    expect(cdn).toMatchObject({ publicUrl: expect.stringMatching(/^https:\/\/cdn\.example\.com\/avatars\/user-1\/avatar\?v=\d+$/) });
  });

  it("returns the error message when signing fails", async () => {
    createPresignedPost.mockRejectedValue(new Error("no credentials"));
    const result = await getAvatarUpload("image/png");
    expect(result).toEqual({ success: false, message: "no credentials" });
  });

  it("signs with the Vercel role when one is configured", async () => {
    vi.resetModules();
    const { getAvatarUpload: fresh } = await import("./profile");
    await fresh("image/png");

    expect(awsCredentialsProvider).toHaveBeenCalledWith({ roleArn: "arn:aws:iam::123456789012:role/souls" });
    expect(s3Config).toHaveBeenCalledWith({ region: "us-east-1", credentials: "role-credentials" });
  });

  it("falls back to the default AWS credentials when no role is configured", async () => {
    vi.stubEnv("S3_STORAGE_AWS_ROLE_ARN", "");
    vi.resetModules();
    const { getAvatarUpload: fresh } = await import("./profile");
    await fresh("image/png");

    expect(awsCredentialsProvider).not.toHaveBeenCalled();
    expect(s3Config).toHaveBeenCalledWith({ region: "us-east-1", credentials: undefined });
  });
});
