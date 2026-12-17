import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const signUpEmail = vi.hoisted(() => vi.fn());
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));

vi.mock("sonner", () => ({ toast }));
vi.mock("better-auth/client", () => ({
  createAuthClient: () => ({ signIn: { social: vi.fn() }, signUp: { email: signUpEmail } }),
}));

import { SignUpForm } from "./signup-form";

async function submit() {
  await userEvent.type(screen.getByPlaceholderText("username"), "nathan");
  await userEvent.type(screen.getByPlaceholderText("email@example.com"), "n@example.com");
  await userEvent.type(screen.getByPlaceholderText("***"), "password123");
  await userEvent.click(screen.getByRole("button", { name: "Sign up" }));
}

describe("SignUpForm", () => {
  beforeEach(() => {
    signUpEmail.mockReset();
    toast.success.mockReset();
    toast.error.mockReset();
  });

  it("creates the account and tells the user to check their email", async () => {
    signUpEmail.mockResolvedValue({ data: {}, error: null });
    render(<SignUpForm />);
    await submit();

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith(expect.stringContaining("verify")));
    expect(signUpEmail).toHaveBeenCalledWith({ email: "n@example.com", password: "password123", name: "nathan" });
  });

  it("shows the error message when sign up fails", async () => {
    signUpEmail.mockResolvedValue({ data: null, error: { message: "Too many requests. Please try again later." } });
    render(<SignUpForm />);
    await submit();

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Too many requests. Please try again later."));
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("falls back to a generic message when the error has none", async () => {
    signUpEmail.mockResolvedValue({ data: null, error: { message: "" } });
    render(<SignUpForm />);
    await submit();

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("An error occurred during sign up."));
  });

  it("rejects a too-short password before calling the server", async () => {
    render(<SignUpForm />);
    await userEvent.type(screen.getByPlaceholderText("username"), "nathan");
    await userEvent.type(screen.getByPlaceholderText("email@example.com"), "n@example.com");
    await userEvent.type(screen.getByPlaceholderText("***"), "short");
    await userEvent.click(screen.getByRole("button", { name: "Sign up" }));

    expect(await screen.findByText("Password must be at least 8 characters")).toBeInTheDocument();
    expect(signUpEmail).not.toHaveBeenCalled();
  });
});
