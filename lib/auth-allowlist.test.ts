import { describe, expect, it } from "vitest";
import { isAllowedAuthPath } from "./auth-allowlist";

describe("isAllowedAuthPath", () => {
  it("lets through the endpoints the app calls", () => {
    expect(isAllowedAuthPath("GET", "/api/auth/get-session")).toBe(true);
    expect(isAllowedAuthPath("POST", "/api/auth/sign-up/email")).toBe(true);
    expect(isAllowedAuthPath("POST", "/api/auth/sign-in/email")).toBe(true);
    expect(isAllowedAuthPath("POST", "/api/auth/sign-out")).toBe(true);
    expect(isAllowedAuthPath("POST", "/api/auth/sign-out/")).toBe(true);
  });

  it("blocks account-changing endpoints the app never calls", () => {
    expect(isAllowedAuthPath("POST", "/api/auth/update-user")).toBe(false);
    expect(isAllowedAuthPath("POST", "/api/auth/change-email")).toBe(false);
    expect(isAllowedAuthPath("POST", "/api/auth/delete-user")).toBe(false);
    expect(isAllowedAuthPath("GET", "/api/auth/list-sessions")).toBe(false);
  });

  it("matches the method as well as the path", () => {
    expect(isAllowedAuthPath("GET", "/api/auth/sign-in/email")).toBe(false);
    expect(isAllowedAuthPath("POST", "/api/auth/get-session")).toBe(false);
    expect(isAllowedAuthPath("DELETE", "/api/auth/sign-out")).toBe(false);
  });

  it("never matches by prefix", () => {
    expect(isAllowedAuthPath("POST", "/api/auth/sign-in/email/extra")).toBe(false);
    expect(isAllowedAuthPath("POST", "/api/auth/sign-in")).toBe(false);
    expect(isAllowedAuthPath("POST", "/api/authsign-out")).toBe(false);
    expect(isAllowedAuthPath("POST", "/other/sign-out")).toBe(false);
  });
});
