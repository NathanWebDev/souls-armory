import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import AuthErrorPage from "./page";

async function show(error?: string | string[]) {
  render(await AuthErrorPage({ searchParams: Promise.resolve({ error }) }));
}

describe("AuthErrorPage", () => {
  it("explains an account that could not be linked", async () => {
    await show("account_not_linked");

    expect(screen.getByText("This email is already registered")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to log in" })).toHaveAttribute("href", "/user/login");
  });

  it("explains a cancelled sign in, whatever the letter case", async () => {
    await show("ACCESS_DENIED");

    expect(screen.getByText("Sign in cancelled")).toBeInTheDocument();
  });

  it("shows a generic message for an unknown or missing code and never echoes it", async () => {
    await show("<script>alert(1)</script>");

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.queryByText(/script/)).not.toBeInTheDocument();
  });

  it("is not fooled by object property names", async () => {
    await show("constructor");

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("uses the first code when the parameter is repeated", async () => {
    await show(["access_denied", "account_not_linked"]);

    expect(screen.getByText("Sign in cancelled")).toBeInTheDocument();
  });
});
