import { describe, expect, it, vi } from "vitest";

// tests if authConfig includes a google provider
describe("authConfig", () => {
  it("registers the Google provider", async () => {
    // reset module cache to apply new env values when importing
    vi.resetModules();
    process.env.NEXTAUTH_SECRET = "test-secret";
    process.env.GOOGLE_CLIENT_ID = "test-client-id";
    process.env.GOOGLE_CLIENT_SECRET = "test-client-secret";

    const { authConfig } = await import("../lib/auth");

    const providers = authConfig.providers ?? [];
    const google = providers.find((p) => (p as { id?: string }).id === "google");

    expect(google).toBeTruthy();
    expect(authConfig.pages?.signIn).toBe("/signin");
  });
});