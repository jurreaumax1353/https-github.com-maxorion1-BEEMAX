import { useCallback, useRef, useState, type Dispatch, type SetStateAction } from "react";

/** Reload recovery for non-credential drafts. Storage is limited to the current browser tab. */
export function useTabDraft<T>(scope: string, name: string, initial: T, valid: (value: unknown) => value is T): [T, Dispatch<SetStateAction<T>>, boolean] {
  const storageKey = `max-draft-v1:${encodeURIComponent(scope)}:${encodeURIComponent(name)}`;
  const [loaded] = useState(() => {
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored !== null) { const parsed: unknown = JSON.parse(stored); if (valid(parsed)) return { value: parsed, failed: false }; }
      return { value: initial, failed: false };
    } catch { return { value: initial, failed: true }; }
  });
  const [value, setValue] = useState<T>(loaded.value);
  const [failed, setFailed] = useState(loaded.failed);
  const current = useRef(value);
  const setDraft = useCallback<Dispatch<SetStateAction<T>>>((update) => {
    const next = typeof update === "function" ? (update as (previous: T) => T)(current.current) : update;
    current.current = next;
    try { sessionStorage.setItem(storageKey, JSON.stringify(next)); setFailed(false); }
    catch { setFailed(true); }
    setValue(next);
  }, [storageKey]);
  return [value, setDraft, failed];
}

export const isString = (value: unknown): value is string => typeof value === "string";
export const isBoolean = (value: unknown): value is boolean => typeof value === "boolean";
export const isStringMap = (value: unknown): value is Record<string, string> => !!value && typeof value === "object" && !Array.isArray(value) && Object.values(value).every(isString);
