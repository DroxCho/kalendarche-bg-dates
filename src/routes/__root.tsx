import { lazy, Suspense, useEffect } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import {
  ClientOnly,
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  type ErrorComponentProps,
  useRouter,
} from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CustomEventsProvider } from "@/hooks/CustomEventsProvider";
import NotFound from "@/pages/NotFound";
import { reportLovableError } from "@/lib/lovable-error-reporting";
// ported from main.tsx
import i18n from "@/i18n";
import { I18nextProvider } from "react-i18next";
import appCss from "../styles.css?url";


const ChatBot = lazy(() => import("@/components/ChatBot"));

const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap";

const TITLE = "Българският Календар";
const DESCRIPTION = "Български календар с празници, именни дни и постни дни";
const OG_IMAGE = "https://lovable.dev/opengraph-image-p98pqg.png";

// Suppress dark mode flash (ported from index.html)
const THEME_BOOTSTRAP = `(function() {
  try {
    const theme = localStorage.getItem('theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', theme === 'dark');
  } catch (e) {}
})();`;

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0, viewport-fit=cover" },
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "author", content: "Lovable" },
      { name: "theme-color", content: "#8b1538" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: FONTS_URL },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico" },
    ],
    scripts: [{ children: THEME_BOOTSTRAP }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: RootErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bg" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const pageFallback = (
  <div className="min-h-screen grid place-items-center text-muted-foreground" role="status">
    <div className="flex items-center gap-2">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      Зареждане...
    </div>
  </div>
);

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    // Passing the instance here keeps the translation setup in the published bundle:
    // package.json marks modules as side-effect free, so an unused import is dropped.
    <I18nextProvider i18n={i18n}>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <TooltipProvider>
          <CustomEventsProvider>
            <Toaster />
            <Sonner />
            {/* The calendar depends on the visitor's clock, language and saved settings,
                so pages render in the browser, as they did before the upgrade. */}
            <ClientOnly fallback={null}>
              <Suspense fallback={null}>
                <ChatBot />
              </Suspense>
            </ClientOnly>
            <ClientOnly fallback={pageFallback}>
              <Suspense fallback={pageFallback}>
                <Outlet />
              </Suspense>
            </ClientOnly>
          </CustomEventsProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
    </I18nextProvider>
  );
}

function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="mb-2 text-2xl font-semibold">This page didn't load</h1>
        <p className="mb-6 text-muted-foreground">
          Something went wrong on our end. You can try again or go back to the calendar.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </button>
          <a
            href="/"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-secondary"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}
