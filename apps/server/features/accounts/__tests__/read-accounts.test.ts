import { describe, expect, it, vi } from "vitest";
import { makeAccountReads } from "../application/read-accounts";

const actor = {
  id: "stable-account", username: "current-name", email: "owner@example.test",
  createdAt: "2026-01-01", profilePicture: "ade", preferredLanguage: "es",
  token: "must-never-leak",
};

function fixture() {
  const owner = { ...actor, token: undefined };
  const io = {
    publicByUsername: vi.fn().mockResolvedValue(actor),
    publicById: vi.fn().mockResolvedValue(actor),
    allPublic: vi.fn().mockResolvedValue([actor]),
    ownById: vi.fn().mockResolvedValue(owner),
  };
  return { reads: makeAccountReads(io), io, owner };
}

describe("account read boundary", () => {
  it("withholds private fields for anonymous and mismatched stable ID viewers", async () => {
    const { reads } = fixture();
    for (const profile of [
      await reads.byUsername("historical-name", null),
      await reads.byId(actor.id, "another-id"),
      ...(await reads.all(null)),
    ]) {
      expect(profile).toMatchObject({ id: actor.id, email: null, preferredLanguage: null });
      expect(profile).not.toHaveProperty("token");
    }
  });

  it("allows the stable owner to see private fields, without adding a token", async () => {
    const { reads } = fixture();
    const own = await reads.byId(actor.id, actor.id);
    expect(own).toMatchObject({ email: actor.email, preferredLanguage: "es" });
    expect(own).not.toHaveProperty("token");
  });

  it("does not query a private account until a viewer is verified", async () => {
    const { reads, io, owner } = fixture();
    await expect(reads.current(null)).resolves.toBeNull();
    expect(io.ownById).not.toHaveBeenCalled();
    await expect(reads.current(actor.id)).resolves.toEqual(owner);
    expect(io.ownById).toHaveBeenCalledExactlyOnceWith(actor.id);
  });
});
