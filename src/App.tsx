import * as React from "react";
import { HashRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { AppRouter } from "./AppRouter";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useUiStore } from "@/stores";
import { useLanguageStore } from "@/stores/languageStore";

export default function App() {
  const theme = useUiStore((state) => state.theme);
  const currentLanguage = useLanguageStore((state) => state.currentLanguage);

  React.useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
      root.setAttribute("data-theme", "light");
    }
  }, [theme]);

  React.useEffect(() => {
    const root = document.documentElement;
    root.lang = currentLanguage || "en";
    root.setAttribute("data-lang", currentLanguage || "en");
  }, [currentLanguage]);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <HashRouter>
          <AppRouter />
        </HashRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
