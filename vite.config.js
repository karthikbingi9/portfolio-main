import tailwind from "@tailwindcss/vite";
export default {
  plugins: [tailwind()],
  server: { proxy: { "/api": "http://127.0.0.1:3000", "/health": "http://127.0.0.1:3000" } },
  build: { rolldownOptions: { input: ["index.html", "resume/index.html"] } },
};
