import { ApiError, streamApiPost } from "@/lib/api";
import { useCallback, useRef, useState } from "react";

export type StreamStatus = "idle" | "streaming" | "done" | "error";

interface StreamState {
  text: string;
  status: StreamStatus;
  error: string | null;
}

export function useTaxAdviceStream() {
  const [state, setState] = useState<StreamState>({
    text: "",
    status: "idle",
    error: null,
  });
  const controllerRef = useRef<AbortController | null>(null);

  const start = useCallback(async (formData: unknown) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setState({ text: "", status: "streaming", error: null });

    try {
      for await (const chunk of streamApiPost("/tax/advice", formData, controller.signal)) {
        if (controller.signal.aborted) return;
        setState((prev) => ({ ...prev, text: prev.text + chunk }));
      }
      if (!controller.signal.aborted) {
        setState((prev) => ({ ...prev, status: "done" }));
      }
    } catch (e) {
      if (controller.signal.aborted) return;
      const message =
        e instanceof ApiError
          ? `Error ${e.status}`
          : e instanceof Error
            ? e.message
            : "Unknown error";
      setState((prev) => ({ ...prev, status: "error", error: message }));
    }
  }, []);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    setState((prev) => ({ ...prev, status: "idle" }));
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    setState({ text: "", status: "idle", error: null });
  }, []);

  return { ...state, start, cancel, reset };
}
