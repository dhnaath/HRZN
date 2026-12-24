import { describe, expect, it } from "vitest";
import { getAreaForPath, resolveAccess } from "../routeAccess";
import type { Session } from "../session";

const consultant: Session = {
  userId: "u-konsultan",
  name: "Konsultan",
  email: "k@dna.id",
  role: "konsultan",
  workspaceId: "ws-main",
};

const partner: Session = {
  userId: "u-mitra",
  name: "Mitra",
  email: "m@dna.id",
  role: "mitra",
  workspaceId: "ws-main",
  projectIds: ["p1"],
};

const client: Session = {
  userId: "u-klien",
  name: "Klien",
  email: "c@dna.id",
  role: "klien",
  workspaceId: "ws-main",
  clientId: "c1",
};

describe("core/routeAccess — getAreaForPath()", () => {
  it("classifies /partner and /partner/* as partner area", () => {
    expect(getAreaForPath("/partner")).toBe("partner");
    expect(getAreaForPath("/partner/")).toBe("partner");
    expect(getAreaForPath("/partner/proyek/p1?tab=tasks#top")).toBe("partner");
  });

  it("classifies /portal and /portal/* as portal area", () => {
    expect(getAreaForPath("/portal")).toBe("portal");
    expect(getAreaForPath("/portal/pesan")).toBe("portal");
    expect(getAreaForPath("/portal/dokumen?filter=new")).toBe("portal");
  });

  it("does not misclassify lookalike prefixes such as /portalx or /partnerx", () => {
    expect(getAreaForPath("/portalx")).toBe("hub");
    expect(getAreaForPath("/partnerx")).toBe("hub");
    expect(getAreaForPath("/")).toBe("hub");
    expect(getAreaForPath("/proyek")).toBe("hub");
    expect(getAreaForPath("")).toBe("hub");
  });
});

describe("core/routeAccess — resolveAccess()", () => {
  it("fails closed to /akses-ditolak when session is missing or invalid", () => {
    expect(resolveAccess(null, "/")).toEqual({
      allow: false,
      redirectTo: "/akses-ditolak",
    });
    expect(resolveAccess(undefined, "/portal")).toEqual({
      allow: false,
      redirectTo: "/akses-ditolak",
    });
    expect(resolveAccess({ ...consultant, userId: "" }, "/")).toEqual({
      allow: false,
      redirectTo: "/akses-ditolak",
    });
    expect(resolveAccess({ ...consultant, workspaceId: "   " }, "/")).toEqual({
      allow: false,
      redirectTo: "/akses-ditolak",
    });
  });

  it("allows konsultan into hub routes and redirects away from /partner and /portal", () => {
    expect(resolveAccess(consultant, "/")).toEqual({ allow: true });
    expect(resolveAccess(consultant, "/klien")).toEqual({ allow: true });
    expect(resolveAccess(consultant, "/partner")).toEqual({
      allow: false,
      redirectTo: "/",
    });
    expect(resolveAccess(consultant, "/portal/pesan")).toEqual({
      allow: false,
      redirectTo: "/",
    });
  });

  it("allows mitra only into /partner* and redirects all other routes to /partner", () => {
    expect(resolveAccess(partner, "/partner")).toEqual({ allow: true });
    expect(resolveAccess(partner, "/partner/tasks")).toEqual({ allow: true });
    expect(resolveAccess(partner, "/")).toEqual({
      allow: false,
      redirectTo: "/partner",
    });
    expect(resolveAccess(partner, "/portal")).toEqual({
      allow: false,
      redirectTo: "/partner",
    });
  });

  it("allows klien only into /portal* and redirects all other routes to /portal", () => {
    expect(resolveAccess(client, "/portal")).toEqual({ allow: true });
    expect(resolveAccess(client, "/portal/pesan")).toEqual({ allow: true });
    expect(resolveAccess(client, "/")).toEqual({
      allow: false,
      redirectTo: "/portal",
    });
    expect(resolveAccess(client, "/partner")).toEqual({
      allow: false,
      redirectTo: "/portal",
    });
  });
});
