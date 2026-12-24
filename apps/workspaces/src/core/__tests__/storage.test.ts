import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  ADOPTED_TARGETS,
  DEFAULT_LANGUAGE,
  DEFAULT_WORKSPACE_ID,
  MIGRATION_FLAG_KEY,
  RECONCILE_FLAG_KEY,
  UNIFIED_LANGUAGE_KEY,
  buildStorageKey,
  getItem,
  getUnifiedLanguage,
  keys,
  migrateLegacyKeys,
  readWorkspaceOrLegacy,
  reconcileBulkSnapshots,
  removeItem,
  resolveLegacyKeyTarget,
  setItem,
} from "../storage";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

let memoryStorage: Storage;
const originalWindow = globalThis.window;

beforeEach(() => {
  memoryStorage = createMemoryStorage();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: { localStorage: memoryStorage },
  });
});

afterEach(() => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: originalWindow,
  });
});

describe("core/storage — workspace namespacing & isolation", () => {
  it("builds workspace-prefixed keys idempotently and rejects empty segments", () => {
    expect(buildStorageKey("notes.data_v1")).toBe("ws-main:notes.data_v1");
    expect(buildStorageKey("ws-main:notes.data_v1", "ws-main")).toBe("ws-main:notes.data_v1");
    expect(buildStorageKey("clients", "ws-beta")).toBe("ws-beta:clients");
    expect(() => buildStorageKey("   ")).toThrow();
    expect(() => buildStorageKey("clients", "   ")).toThrow();
  });

  it("isolates read/write/remove/keys strictly across workspaces", () => {
    expect(setItem("tasks", [{ id: "t1" }], "ws-main")).toBe(true);
    expect(setItem("tasks", [{ id: "t2" }], "ws-alpha")).toBe(true);
    expect(setItem("notes", { title: "Alpha Note" }, "ws-alpha")).toBe(true);

    expect(getItem("tasks", "ws-main")).toEqual([{ id: "t1" }]);
    expect(getItem("tasks", "ws-alpha")).toEqual([{ id: "t2" }]);
    expect(getItem("notes", "ws-main")).toBeNull();

    expect(keys("ws-main")).toEqual(["tasks"]);
    expect(keys("ws-alpha")).toEqual(["notes", "tasks"]);

    expect(removeItem("tasks", "ws-main")).toBe(true);
    expect(getItem("tasks", "ws-main")).toBeNull();
    expect(getItem("tasks", "ws-alpha")).toEqual([{ id: "t2" }]);
  });

  it("falls back to legacyKey ONLY for DEFAULT_WORKSPACE_ID without leaking to other workspaces", () => {
    memoryStorage.setItem("credit_data", JSON.stringify([{ id: "cc-1" }]));

    expect(
      readWorkspaceOrLegacy("finance.credit_data", {
        workspaceId: DEFAULT_WORKSPACE_ID,
        legacyKey: "credit_data",
      }),
    ).toEqual({ foundIn: "legacy", value: [{ id: "cc-1" }] });

    // Other workspaces must never see legacy ws-main keys
    expect(
      readWorkspaceOrLegacy("finance.credit_data", {
        workspaceId: "ws-tenant-2",
        legacyKey: "credit_data",
      }),
    ).toEqual({ foundIn: "none", value: null });

    // Once written to workspace namespace, workspace key takes precedence
    setItem("finance.credit_data", [{ id: "cc-new" }], DEFAULT_WORKSPACE_ID);
    expect(
      readWorkspaceOrLegacy("finance.credit_data", {
        workspaceId: DEFAULT_WORKSPACE_ID,
        legacyKey: "credit_data",
      }),
    ).toEqual({ foundIn: "workspace", value: [{ id: "cc-new" }] });
  });
});

describe("core/storage — language resolution & legacy key mapping", () => {
  it("resolves unified language with priority: workspace prefs.lang > aio_lang > appLanguage > id", () => {
    expect(getUnifiedLanguage()).toBe(DEFAULT_LANGUAGE);

    memoryStorage.setItem("appLanguage", "en");
    expect(getUnifiedLanguage()).toBe("en");

    memoryStorage.setItem("aio_lang", "id");
    expect(getUnifiedLanguage()).toBe("id");

    setItem(UNIFIED_LANGUAGE_KEY, "en", DEFAULT_WORKSPACE_ID);
    expect(getUnifiedLanguage()).toBe("en");
  });

  it("maps static, special colon-containing, and dynamic legacy keys while ignoring workspace keys", () => {
    expect(resolveLegacyKeyTarget("credit_data")).toBe("finance.credit_data");
    expect(resolveLegacyKeyTarget("credit-dashboard:row-configs:v1")).toBe(
      "finance.credit_row_configs_v1",
    );
    expect(resolveLegacyKeyTarget("worksheet_swot")).toBe("tools.worksheet.swot");
    expect(resolveLegacyKeyTarget("ws-main:finance.credit_data")).toBeNull();
  });
});

describe("core/storage — migrateLegacyKeys & reconcileBulkSnapshots safety", () => {
  it("migrates legacy keys idempotently without ever deleting legacy originals", () => {
    memoryStorage.setItem("aio_lang", "en");
    memoryStorage.setItem("aio_notes_data_v1", JSON.stringify([{ id: "n1" }]));
    memoryStorage.setItem("ecosystem-goal-manager-storage", JSON.stringify({ state: { goals: [] } }));

    const first = migrateLegacyKeys(DEFAULT_WORKSPACE_ID);
    expect(first.migrated).toBe(true);
    expect(first.reason).toBe("completed");
    expect(first.copiedCount).toBe(3);

    // Legacy originals remain intact
    expect(memoryStorage.getItem("aio_notes_data_v1")).not.toBeNull();
    expect(memoryStorage.getItem("aio_lang")).toBe("en");

    // Workspace copies exist and flag is set
    expect(getItem("notes.data_v1")).toEqual([{ id: "n1" }]);
    expect(getItem(UNIFIED_LANGUAGE_KEY)).toBe("en");
    expect(memoryStorage.getItem(`ws-main:${MIGRATION_FLAG_KEY}`)).toBe("true");

    // Second run is a safe no-op
    const second = migrateLegacyKeys(DEFAULT_WORKSPACE_ID);
    expect(second.migrated).toBe(false);
    expect(second.reason).toBe("already_migrated");
  });

  it("reconciles stale non-adopted bulk snapshots while preserving ADOPTED_TARGETS, flags, prefs.lang, and legacy keys", () => {
    const adoptedKey = ADOPTED_TARGETS[0];
    memoryStorage.setItem("aio_notes_data_v1", JSON.stringify([{ id: "fresh-legacy" }]));
    memoryStorage.setItem(`ws-main:notes.data_v1`, JSON.stringify([{ id: "stale-copy" }]));
    memoryStorage.setItem(`ws-main:${adoptedKey}`, JSON.stringify({ state: { kept: true } }));
    memoryStorage.setItem(`ws-main:${UNIFIED_LANGUAGE_KEY}`, JSON.stringify("en"));
    memoryStorage.setItem(`ws-main:custom.unmapped_key`, JSON.stringify({ custom: true }));

    const summary = reconcileBulkSnapshots(DEFAULT_WORKSPACE_ID);
    expect(summary.removedCount).toBe(1);
    expect(summary.removedKeys).toEqual(["ws-main:notes.data_v1"]);

    // Preserved keys
    expect(memoryStorage.getItem("aio_notes_data_v1")).not.toBeNull();
    expect(memoryStorage.getItem(`ws-main:${adoptedKey}`)).not.toBeNull();
    expect(memoryStorage.getItem(`ws-main:${UNIFIED_LANGUAGE_KEY}`)).not.toBeNull();
    expect(memoryStorage.getItem(`ws-main:custom.unmapped_key`)).not.toBeNull();
    expect(memoryStorage.getItem(`ws-main:${RECONCILE_FLAG_KEY}`)).toBe("true");

    // Idempotent second call removes nothing
    const secondSummary = reconcileBulkSnapshots(DEFAULT_WORKSPACE_ID);
    expect(secondSummary.removedCount).toBe(0);
    expect(secondSummary.removedKeys).toEqual([]);
  });
});
