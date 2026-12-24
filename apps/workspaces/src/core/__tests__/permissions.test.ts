import { describe, expect, it } from "vitest";
import {
  COLLABORATION_ROLE_MAP,
  MATRIX,
  can,
  hasRoleCapability,
  scopeFor,
  type Action,
  type Resource,
} from "../permissions";
import type { Session } from "../session";

const consultantSession: Session = {
  userId: "consultant-1",
  name: "Dhia Najmi",
  email: "consultant@dna.id",
  role: "konsultan",
  workspaceId: "ws-main",
};

const partnerSession: Session = {
  userId: "partner-1",
  name: "Raka Pratama",
  email: "raka@dna.id",
  role: "mitra",
  workspaceId: "ws-main",
  projectIds: ["p1", "p2"],
};

const clientSession: Session = {
  userId: "client-1",
  name: "Budi Santoso",
  email: "budi@client.id",
  role: "klien",
  workspaceId: "ws-main",
  clientId: "c1",
};

const ALL_RESOURCES: Resource[] = [
  "client",
  "project",
  "task",
  "deliverable",
  "document",
  "note",
  "approval",
  "meeting",
  "finance",
  "settings",
  "collaboration",
  "personal_tools",
];

const ALL_ACTIONS: Action[] = ["read", "write", "delete", "share", "approve"];

describe("core/permissions — MATRIX & hasRoleCapability", () => {
  it("grants konsultan every action on every resource", () => {
    for (const resource of ALL_RESOURCES) {
      for (const action of ALL_ACTIONS) {
        expect(hasRoleCapability("konsultan", action, resource)).toBe(true);
      }
    }
  });

  it("restricts mitra to read on project and read/write on task & deliverable", () => {
    expect(MATRIX.mitra.project).toEqual(["read"]);
    expect(MATRIX.mitra.task).toEqual(["read", "write"]);
    expect(MATRIX.mitra.deliverable).toEqual(["read", "write"]);

    expect(hasRoleCapability("mitra", "write", "project")).toBe(false);
    expect(hasRoleCapability("mitra", "delete", "task")).toBe(false);
    expect(hasRoleCapability("mitra", "approve", "deliverable")).toBe(false);
    expect(hasRoleCapability("mitra", "read", "finance")).toBe(false);
    expect(hasRoleCapability("mitra", "read", "settings")).toBe(false);
    expect(hasRoleCapability("mitra", "read", "personal_tools")).toBe(false);
  });

  it("restricts klien to read on project/document and read/approve on deliverable", () => {
    expect(MATRIX.klien.project).toEqual(["read"]);
    expect(MATRIX.klien.document).toEqual(["read"]);
    expect(MATRIX.klien.deliverable).toEqual(["read", "approve"]);

    expect(hasRoleCapability("klien", "write", "deliverable")).toBe(false);
    expect(hasRoleCapability("klien", "delete", "document")).toBe(false);
    expect(hasRoleCapability("klien", "read", "task")).toBe(false);
    expect(hasRoleCapability("klien", "read", "finance")).toBe(false);
  });

  it("maps SaaS roles to collaboration roles consistently", () => {
    expect(COLLABORATION_ROLE_MAP.konsultan.primaryCollaborationRoleId).toBe("role-admin");
    expect(COLLABORATION_ROLE_MAP.mitra.primaryCollaborationRoleId).toBe("role-editor");
    expect(COLLABORATION_ROLE_MAP.klien.primaryCollaborationRoleId).toBe("role-viewer");
  });
});

describe("core/permissions — can() fail-closed & tenant isolation", () => {
  it("denies null, undefined, or incomplete sessions (fail-closed)", () => {
    expect(can(null, "read", "project")).toBe(false);
    expect(can(undefined, "read", "project")).toBe(false);
    expect(can({ ...consultantSession, userId: "   " }, "read", "project")).toBe(false);
    expect(can({ ...consultantSession, workspaceId: "" }, "read", "project")).toBe(false);
  });

  it("enforces strict workspaceId match whenever target.workspaceId is provided", () => {
    expect(
      can(consultantSession, "read", "project", { workspaceId: "ws-main" }),
    ).toBe(true);
    expect(
      can(consultantSession, "read", "project", { workspaceId: "ws-other" }),
    ).toBe(false);
    expect(
      can(consultantSession, "read", "project", { workspaceId: "" }),
    ).toBe(false);
    expect(
      can(consultantSession, "read", "project", { workspaceId: null }),
    ).toBe(false);
  });

  it("scopes mitra permissions strictly to assigned projectIds", () => {
    // Assigned project: read project, read/write task & deliverable
    expect(
      can(partnerSession, "read", "project", { id: "p1", workspaceId: "ws-main" }),
    ).toBe(true);
    expect(
      can(partnerSession, "write", "task", { projectId: "p2", workspaceId: "ws-main" }),
    ).toBe(true);
    expect(
      can(partnerSession, "write", "deliverable", { projectId: "p1", workspaceId: "ws-main" }),
    ).toBe(true);

    // Unassigned project or missing target
    expect(
      can(partnerSession, "read", "project", { id: "p999", workspaceId: "ws-main" }),
    ).toBe(false);
    expect(
      can(partnerSession, "write", "task", { projectId: "p999", workspaceId: "ws-main" }),
    ).toBe(false);
    expect(can(partnerSession, "read", "project")).toBe(false);

    // Empty projectIds on mitra session fails closed
    expect(
      can({ ...partnerSession, projectIds: [] }, "read", "project", {
        id: "p1",
        workspaceId: "ws-main",
      }),
    ).toBe(false);
  });

  it("scopes klien permissions strictly to matching clientId", () => {
    expect(
      can(clientSession, "read", "project", { clientId: "c1", workspaceId: "ws-main" }),
    ).toBe(true);
    expect(
      can(clientSession, "approve", "deliverable", { clientId: "c1", workspaceId: "ws-main" }),
    ).toBe(true);
    expect(
      can(clientSession, "read", "document", { clientId: "c1", workspaceId: "ws-main" }),
    ).toBe(true);

    // Cross-client access denied
    expect(
      can(clientSession, "read", "project", { clientId: "c2", workspaceId: "ws-main" }),
    ).toBe(false);
    expect(
      can(clientSession, "approve", "deliverable", { clientId: "c2", workspaceId: "ws-main" }),
    ).toBe(false);

    // Missing clientId on session fails closed
    expect(
      can({ ...clientSession, clientId: undefined }, "read", "project", {
        clientId: "c1",
        workspaceId: "ws-main",
      }),
    ).toBe(false);
  });
});

describe("core/permissions — scopeFor()", () => {
  const sampleItems = [
    { id: "p1", project_id: "p1", client_id: "c1", workspaceId: "ws-main" },
    { id: "p2", projectId: "p2", clientId: "c2", workspaceId: "ws-main" },
    { id: "p3", project_id: "p3", client_id: "c1", workspaceId: "ws-main" },
    { id: "p4", project_id: "p1", client_id: "c1", workspaceId: "ws-other" },
  ];

  it("returns denied scope when session is invalid or lacks read capability", () => {
    const nullScope = scopeFor(null, "project");
    expect(nullScope.allowed).toBe(false);
    expect(sampleItems.filter(nullScope.filter)).toEqual([]);

    const partnerFinance = scopeFor(partnerSession, "finance");
    expect(partnerFinance.allowed).toBe(false);
    expect(sampleItems.filter(partnerFinance.filter)).toEqual([]);

    const clientTasks = scopeFor(clientSession, "task");
    expect(clientTasks.allowed).toBe(false);
    expect(sampleItems.filter(clientTasks.filter)).toEqual([]);
  });

  it("allows konsultan all items in active workspace while blocking cross-workspace records", () => {
    const scope = scopeFor(consultantSession, "project");
    expect(scope.allowed).toBe(true);
    expect(sampleItems.filter(scope.filter).map((x) => x.id)).toEqual(["p1", "p2", "p3"]);
  });

  it("filters mitra items by assigned projectIds (camelCase & snake_case) and workspaceId", () => {
    const scope = scopeFor(partnerSession, "task");
    expect(scope.allowed).toBe(true);
    expect(sampleItems.filter(scope.filter).map((x) => x.id)).toEqual(["p1", "p2"]);
  });

  it("filters klien items by clientId (camelCase & snake_case) and workspaceId", () => {
    const scope = scopeFor(clientSession, "deliverable");
    expect(scope.allowed).toBe(true);
    expect(sampleItems.filter(scope.filter).map((x) => x.id)).toEqual(["p1", "p3"]);
  });
});
