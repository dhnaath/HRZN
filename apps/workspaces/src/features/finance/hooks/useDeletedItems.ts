import { useState } from "react";

import { getRaw, setRaw } from "@/core/rawStorage";
export function useDeletedItems(key: string) {
  const [deletedIds, setDeletedIds] = useState<string[]>(() => {
    try {
      if (typeof window !== "undefined") {
        const item = typeof window !== "undefined" ? getRaw(key) : null;
        return item ? JSON.parse(item) : [];
      }
      return [];
    } catch {
      return [];
    }
  });

  const markDeleted = (id: string | number) => {
    const stringId = String(id);
    if (!deletedIds.includes(stringId)) {
      const newIds = [...deletedIds, stringId];
      setDeletedIds(newIds);
      setRaw(key, JSON.stringify(newIds));
    }
  };

  return { deletedIds, markDeleted };
}
