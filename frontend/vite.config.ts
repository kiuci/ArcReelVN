import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: { "@": path.resolve(__dirname, "src") },
        extensions: [".mjs", ".mts", ".ts", ".tsx", ".js", ".jsx", ".json"],
    },
    server: {
        host: "0.0.0.0",
        port: 5173,
        proxy: {
            "/api": {
                target: "http://127.0.0.1:1241",
                changeOrigin: true,
            },
        },
    },
    build: {
        outDir: "dist",
        emptyOutDir: true,
        chunkSizeWarningLimit: 800,
        rollupOptions: {
            output: {
                manualChunks(id: string) {
                    if (id.includes("node_modules")) {
                        if (id.includes("react")) return "vendor-react";
                        if (id.includes("framer-motion")) return "vendor-motion";
                        if (id.includes("lucide-react") || id.includes("@lobehub/icons")) return "vendor-icons";
                        if (id.includes("@dnd-kit")) return "vendor-dnd";
                        if (id.includes("streamdown")) return "vendor-markdown";
                        return "vendor";
                    }
                },
            },
        },
    },
});
