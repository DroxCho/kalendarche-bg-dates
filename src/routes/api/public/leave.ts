import { createFileRoute } from "@tanstack/react-router";

import { LeaveInput, Leave } from "@/lib/api-schemas/personal";
import { apiHandlers, apiPost } from "@/lib/api-route";
import { createLeave } from "@/lib/personal-api.server";

export const Route = createFileRoute("/api/public/leave")({
  server: {
    handlers: apiHandlers(
      apiPost({ name: "createLeave", input: LeaveInput, output: Leave, handler: ({ input, supabase, userId }) => createLeave(supabase, userId, input) }),
    ),
  },
});
