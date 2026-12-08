import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { RequestPasswordResetPage } from "../index";
import { REQUEST_PASSWORD_RESET } from "../service";
import { renderWithProviders } from "../../../test/test-utils";

describe("ForgotPassword page", () => {
  it("shows the generic confirmation message after requesting a reset", async () => {
    const user = userEvent.setup();

    renderWithProviders(<RequestPasswordResetPage />, {
      route: "/forgot-password",
      mocks: [
        {
          request: {
            query: REQUEST_PASSWORD_RESET,
            variables: {
              email: "alice@example.com",
            },
          },
          result: {
            data: {
              requestPasswordReset: {
                success: true,
                message:
                  "If an account exists for that email, a password reset link has been sent.",
                __typename: "PasswordResetResponse",
              },
            },
          },
        },
      ],
    });

    await user.type(screen.getByPlaceholderText("E-mail"), "alice@example.com");
    await user.click(screen.getByRole("button", { name: "Send Reset Link" }));

    await waitFor(() => {
      expect(screen.getByText("Check your email")).toBeInTheDocument();
    });

    expect(
      screen.getByText(
        "If an account exists for that email, a password reset link has been sent."
      )
    ).toBeInTheDocument();
  });
  it("keeps one request in flight and preserves the entered value", async () => {
    const user = userEvent.setup();
    const result = vi.fn(() => ({
      data: {
        requestPasswordReset: {
          success: true,
          message: "Generic confirmation.",
          __typename: "PasswordResetResponse",
        },
      },
    }));
    const request = {
      query: REQUEST_PASSWORD_RESET,
      variables: { email: "fixture@example.test" },
    };

    renderWithProviders(<RequestPasswordResetPage />, {
      route: "/forgot-password",
      mocks: [{ request, result, delay: 80 }],
    });

    const email = screen.getByPlaceholderText("E-mail");
    await user.type(email, "fixture@example.test");
    const form = screen.getByRole("button", { name: "Send Reset Link" }).closest("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(form).toHaveAttribute("aria-busy", "true");
    expect(await screen.findByText("Generic confirmation.")).toBeInTheDocument();
    expect(form).toHaveAttribute("aria-busy", "false");
    expect(result).toHaveBeenCalledTimes(1);
    expect(email).toHaveValue("fixture@example.test");
  });

  it("does not show invalid reset data as success and can retry", async () => {
    const user = userEvent.setup();
    const request = {
      query: REQUEST_PASSWORD_RESET,
      variables: { email: "fixture@example.test" },
    };
    renderWithProviders(<RequestPasswordResetPage />, {
      route: "/forgot-password",
      mocks: [
        { request, result: { data: { requestPasswordReset: {
          success: false, message: "Do not display this.", __typename: "PasswordResetResponse",
        } } } },
        { request, result: { data: { requestPasswordReset: {
          success: true, message: "Generic confirmation.", __typename: "PasswordResetResponse",
        } } } },
      ],
    });

    const email = screen.getByPlaceholderText("E-mail");
    await user.type(email, "fixture@example.test");
    const submit = screen.getByRole("button", { name: "Send Reset Link" });
    await user.click(submit);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not request a password reset. Please try again."
    );
    expect(screen.queryByText("Do not display this.")).not.toBeInTheDocument();
    expect(screen.queryByText("Check your email")).not.toBeInTheDocument();
    expect(email).toHaveValue("fixture@example.test");
    await user.click(submit);
    expect(await screen.findByText("Generic confirmation.")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

});
