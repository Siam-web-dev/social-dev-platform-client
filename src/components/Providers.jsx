"use client";

import { Toaster } from "react-hot-toast";
import { ThemeProvider, useTheme } from "./ThemeProvider";

function ThemedToaster() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Toaster
      position="top-right"
      gutter={10}
      toastOptions={{
        duration: 4000,
        style: {
          background: isDark ? "#15221B" : "#FFFFFF",
          color: isDark ? "#ECF3EE" : "#132219",
          border: `1px solid ${isDark ? "#25382D" : "#DCE3DE"}`,
          borderRadius: "10px",
          fontSize: "0.9rem",
          boxShadow: "0 8px 24px rgba(19, 34, 25, 0.12)",
        },
        success: {
          iconTheme: {
            primary: isDark ? "#40916C" : "#1B4332",
            secondary: "#FFFFFF",
          },
        },
        error: {
          iconTheme: {
            primary: "#DC2626",
            secondary: "#FFFFFF",
          },
        },
      }}
    />
  );
}

export function Providers({ children }) {
  return (
    <ThemeProvider>
      {children}
      <ThemedToaster />
    </ThemeProvider>
  );
}
