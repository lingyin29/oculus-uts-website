import { defineConfig } from "vite";
// Lucide ships a React Server Components boundary. This SPA is entirely client-rendered.
export default defineConfig({
  plugins: [
    {
      name: "lucide-client-entry",
      enforce: "pre",
      apply: "build",
      transform(code, id) {
        if (
          id.includes("/lucide-react/dist/esm/") &&
          code.includes('"use client"')
        )
          return code.replace('"use client";', "");
      },
    },
  ],
});
