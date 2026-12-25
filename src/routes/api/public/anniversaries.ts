import { createFileRoute } from "@tanstack/react-router";

import { YearlyInput, Yearly } from "@/lib/api-schemas/personal";
import { apiHandlers, apiPost } from "@/lib/api-route";
import { createAnniversary } from "@/lib/personal-api.server";

export const Route = createFileRoute("/api/public/anniversaries")({
  server: {
    handlers: apiHandlers(
      apiPost({ name: "createAnniversary", input: YearlyInput, output: Yearly, handler: ({ input, supabase, userId }) => createAnniversary(supabase, userId, input) }),
    ),
  },
});
