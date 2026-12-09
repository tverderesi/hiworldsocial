import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GraphQLError } from "graphql";
import { Link } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "../../../test/test-utils";
import { RESET_PASSWORD } from "../complete-service";
import { CompletePasswordResetPage } from "../index";

const route = "/reset-password?token=fixture-only";
const variables = { token: "fixture-only", password: "Fixture123!", confirmPassword: "Fixture123!" };
const request = { query: RESET_PASSWORD, variables };
const completed = {
  data: {
    resetPassword: { success: true, message: "Fixture reset completed.", __typename: "PasswordResetResponse" },
  },
};

async function fillPasswords() {
  const user = userEvent.setup();
  await user.type(screen.getByPlaceholderText("New Password"), variables.password);
  await user.type(screen.getByPlaceholderText("Confirm Password"), variables.confirmPassword);
  return user;
}

describe("ResetPassword page", () => {
  it("shows the missing-link error locally, without submitting a mutation", async () => {
    const result = vi.fn(() => completed);
    renderWithProviders(<CompletePasswordResetPage />, {
      route: "/reset-password",
      mocks: [{ request: { ...request, variables: { ...variables, token: "" } }, result }],
    });
    const user = await fillPasswords();
    await user.click(screen.getByRole("button", { name: "Reset Password" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Reset link is invalid or expired.");
    expect(result).not.toHaveBeenCalled();
  });

  it("allows one active completion, shows success, and links back to login", async () => {
    const result = vi.fn(() => completed);
    renderWithProviders(<CompletePasswordResetPage />, { route, mocks: [{ request, result, delay: 80 }] });
    await fillPasswords();
    const form = screen.getByRole("button", { name: "Reset Password" }).closest("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(form).toHaveAttribute("aria-busy", "true");

    expect(await screen.findByText("Fixture reset completed.")).toBeInTheDocument();
    expect(screen.getByText("Password updated")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to login" })).toHaveAttribute("href", "/login");
    expect(form).toHaveAttribute("aria-busy", "false");
    expect(result).toHaveBeenCalledTimes(1);
  });

  it("keeps typed inputs on server validation errors, filters unrelated details, and can retry", async () => {
    renderWithProviders(<CompletePasswordResetPage />, {
      route,
      mocks: [
        {
          request,
          result: { errors: [
            new GraphQLError("Input rejected.", {
              extensions: { errors: { confirmPassword: "Fixture confirmation rejected.", unrelated: "Do not display." } },
            }),
          ] },
        },
        { request, result: completed },
      ],
    });
    const user = await fillPasswords();
    const button = screen.getByRole("button", { name: "Reset Password" });
    await user.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent("Fixture confirmation rejected.");
    expect(screen.queryByText("Do not display.")).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText("Confirm Password")).toHaveValue(variables.confirmPassword);
    await user.click(button);
    expect(await screen.findByText("Fixture reset completed.")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("clears form inputs and feedback when navigating to a different reset link", async () => {
    renderWithProviders(
      <><Link to="/reset-password?token=next-fixture">Another link</Link><CompletePasswordResetPage /></>,
      { route, mocks: [{ request, result: completed }] },
    );
    const user = await fillPasswords();
    await user.click(screen.getByRole("button", { name: "Reset Password" }));
    expect(await screen.findByText("Fixture reset completed.")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Another link" }));
    expect(screen.getByPlaceholderText("New Password")).toHaveValue("");
    expect(screen.getByPlaceholderText("Confirm Password")).toHaveValue("");
    expect(screen.queryByText("Fixture reset completed.")).not.toBeInTheDocument();
  });

  it.each([
    { success: false, message: "Unconfirmed reply." },
    { success: true, message: " " },
  ])("never shows invalid response data as a success (%o)", async (response) => {
    renderWithProviders(<CompletePasswordResetPage />, {
      route,
      mocks: [{ request, result: { data: {
        resetPassword: { ...response, __typename: "PasswordResetResponse" },
      } } }],
    });
    const user = await fillPasswords();
    await user.click(screen.getByRole("button", { name: "Reset Password" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not reset your password. Please try again.");
    expect(screen.queryByText("Password updated")).not.toBeInTheDocument();
  });
});
