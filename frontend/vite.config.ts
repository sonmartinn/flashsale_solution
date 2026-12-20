import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Recharts chỉ được import ở trang E2 (lazy), nên Vite dev phát hiện muộn và có thể phục vụ bản prebundle cũ (504).
  // Prebundle sẵn từ lúc khởi động để trang E2 luôn mở được khi demo.
  optimizeDeps: { include: ["recharts"] },
  server: {
    port: 5173,
    strictPort: true,
    proxy: { "/api": { target: "http://localhost:5000" } },
  },
});
