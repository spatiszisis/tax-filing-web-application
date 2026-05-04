import { AuthProvider } from "@/features/auth/AuthContext";
import { tokens } from "@/lib/tokens";
import { LoginPage } from "@/routes/LoginPage";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/advice" element={<div>Advice page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    tokens.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    tokens.clear();
  });

  it("logs in successfully and redirects to advice", async () => {
    const fetchMock = vi
      .fn()
      // Login
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "a", refresh_token: "r" }), { status: 200 }),
      )
      // /me after login
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "1",
            email: "user@example.com",
            created_at: new Date().toISOString(),
          }),
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    renderLogin();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/email/i), "user@example.com");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => {
      expect(screen.getByText("Advice page")).toBeInTheDocument();
    });
    expect(tokens.getAccess()).toBe("a");
  });

  it("shows credentials error on 401", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ detail: "Invalid credentials" }), { status: 401 }),
        ),
    );

    renderLogin();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/email/i), "user@example.com");
    await user.type(screen.getByLabelText(/password/i), "wrongpassword");
    await user.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => {
      expect(screen.getByText(/email or password is incorrect/i)).toBeInTheDocument();
    });
  });
});
