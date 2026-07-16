import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_");
  return {
    plugins: [react()],
    server: {
      proxy: {
        "/api": {
          // Use IPv4 explicitly. On some Windows/Node combinations `localhost`
          // resolves to ::1 while Express is only reachable through IPv4, which
          // makes Vite answer API requests with 502 Bad Gateway.
          target: env.VITE_API_PROXY_TARGET || "http://127.0.0.1:5000",
          changeOrigin: true,
        },
      },
    },
  };
});
