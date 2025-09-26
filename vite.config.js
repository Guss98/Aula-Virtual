import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    https: false,               // podés dejarlo en http
    port: 5173,
    proxy: {
      "/api": {
        target: "https://api.aureweb.com",
        changeOrigin: true,
        secure: true,           // true si el cert del API es válido
        cookieDomainRewrite: "localhost", // reescribe Domain de las cookies
        configure: (proxy) => {
          proxy.on("proxyRes", (proxyRes) => {
            const cookies = proxyRes.headers["set-cookie"];
            if (cookies) {
              proxyRes.headers["set-cookie"] = cookies.map((c) => {
                // Domain -> localhost y forzamos SameSite=None para dev
                let v = c.replace(/; *Domain=[^;]*/i, "; Domain=localhost");
                if (!/; *SameSite=/i.test(v)) v += "; SameSite=None";
                return v;
              });
            }
          });
        },
      },
    },
  },
});
