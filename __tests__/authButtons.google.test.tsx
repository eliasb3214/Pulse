// @vitest-environment happy-dom
// this uses happy-dom vitest enviroment to allow ui testing
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// mock the signin next auth function
vi.mock("next-auth/react", () => {
  return {
    signIn: vi.fn(),
  };
});

import { signIn } from "next-auth/react";
import { GoogleSignInButton } from "../app/components/authButtons";

// test if the signin button calls signin with google
describe("GoogleSignInButton", () => {
  it('calls signIn("google") when clicked', async () => {
    const user = userEvent.setup();

    render(<GoogleSignInButton />);

    // performs a click on the button with this text (case insensitive)
    await user.click(
      screen.getByRole("button", { name: /continue with google/i })
    );

    expect(signIn).toHaveBeenCalledWith("google");
  });
});