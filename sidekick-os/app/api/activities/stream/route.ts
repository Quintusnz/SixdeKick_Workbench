import { NextRequest } from "next/server";
import type { ActivityEvent } from "@/models/activity";
import { subscribeToActivities } from "@/server/events/activities-stream";

export function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const runId = searchParams.get("runId");

  let unsubscribe: (() => void) | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      const sendEvent = (event: ActivityEvent) => {
        if (runId && event.runId !== runId) {
          return;
        }

        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      unsubscribe = subscribeToActivities(sendEvent);
      controller.enqueue(encoder.encode("event: ping\ndata: ready\n\n"));
    },
    cancel() {
      unsubscribe?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
