import { QueryClient } from "@tanstack/react-query";

/**
 * Shared TanStack Query client.
 *
 * - 5-minute stale time avoids refetching data that is unlikely to change.
 * - 10-minute garbage collection window keeps data alive while navigating.
 * - Retry logic: 1 retry on failure (not on 4xx).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: (failureCount, error) => {
        // Do not retry on client errors
        if (error instanceof Error && "status" in error) {
          const status = (error as unknown as { status: number }).status;
          if (status >= 400 && status < 500) return false;
        }
        return failureCount < 1;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
