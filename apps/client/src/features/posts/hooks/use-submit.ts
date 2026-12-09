import { useRef, useState } from "react";

export function useSubmit() {
  const active = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function run(action: () => Promise<void>) {
    if (active.current) return;
    active.current = true;
    setLoading(true);
    setError(null);
    try {
      await action();
    } catch (failure: unknown) {
      setError(failure);
    } finally {
      active.current = false;
      setLoading(false);
    }
  }

  return { loading, error, run };
}
