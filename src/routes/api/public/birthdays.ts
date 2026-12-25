import { createFileRoute } from "@tanstack/react-router";

import { YearlyInput, Yearly } from "@/lib/api-schemas/personal";
import { apiHandlers, apiPost } from "@/lib/api-route";
import { createBirthday } from "@/lib/personal-api.server";

export const Route = createFileRoute("/api/public/birthdays")({
  server: {
    handlers: apiHandlers(
      apiPost({ name: "createBirthday", input: YearlyInput, output: Yearly, handler: ({ input, supabase, userId }) => createBirthday(supabase, userId, input) }),
    ),
  },
});
