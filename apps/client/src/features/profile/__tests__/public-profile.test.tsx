import { MockedProvider, type MockedResponse } from "@apollo/client/testing/react";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import "../../../i18n";
import { ProfileDialog } from "../components/profile-dialog";
import { GET_USER_BY_ID_QUERY } from "../id-service";
import { GET_USER_QUERY } from "../username-service";

const profile = {
  __typename: "User",
  id: "fixture-account",
  username: "Current name",
  createdAt: "2026-01-01",
  profilePicture: "ade",
};

function open(props: { ownerId?: string; username?: string }, mocks: MockedResponse[]) {
  render(<MockedProvider mocks={mocks}>
    <MemoryRouter>
      <ProfileDialog {...props} setProfileState={() => {}} />
    </MemoryRouter>
  </MockedProvider>);
}

describe("public profile read boundary", () => {
  it("uses the canonical owner ID instead of the historical display name", async () => {
    const byName = vi.fn().mockReturnValue({ data: { getUser: { ...profile, username: "Wrong account" } } });
    open({ ownerId: profile.id, username: "Historic name" }, [
      { request: { query: GET_USER_BY_ID_QUERY, variables: { id: profile.id } }, result: { data: { getUserById: profile } } },
      { request: { query: GET_USER_QUERY, variables: { username: "Historic name" } }, result: byName },
    ]);

    const dialog = await screen.findByRole("dialog", { name: profile.username });
    expect(within(dialog).queryByText("Edit Profile")).not.toBeInTheDocument();
    expect(byName).not.toHaveBeenCalled();
  });

  it("does not substitute another account if the canonical lookup returns null", async () => {
    const byName = vi.fn().mockReturnValue({ data: { getUser: profile } });
    open({ ownerId: profile.id, username: "Historic name" }, [
      { request: { query: GET_USER_BY_ID_QUERY, variables: { id: profile.id } }, result: { data: { getUserById: null } } },
      { request: { query: GET_USER_QUERY, variables: { username: "Historic name" } }, result: byName },
    ]);

    expect(await screen.findByText("Profile not found.")).toBeInTheDocument();
    expect(byName).not.toHaveBeenCalled();
  });

  it("opens an unresolvable dialog without issuing an invalid query", () => {
    open({}, []);
    expect(screen.getByRole("dialog", { name: "Profile" })).toBeInTheDocument();
    expect(screen.getByText("Profile not found.")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
