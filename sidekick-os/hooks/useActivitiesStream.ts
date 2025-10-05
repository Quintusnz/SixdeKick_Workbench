import { useEffect } from "react";
import { useRunsStore } from "@/store/runs";

export function useActivitiesStream(runId?: string) {
  useEffect(() => {
    const url = runId ? `/api/activities/stream?runId=${runId}` : "/api/activities/stream";
    const source = new EventSource(url);

    source.addEventListener("message", (event) => {
      try {
        const payload = JSON.parse((event as MessageEvent).data);
        if (payload && typeof payload === "object") {
          useRunsStore.getState().applyEvent(payload);
        }
      } catch (error) {
        console.error("Failed to parse activity event", error);
      }
    });

    return () => {
      source.close();
    };
  }, [runId]);
}
