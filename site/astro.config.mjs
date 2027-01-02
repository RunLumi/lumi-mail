import { defineConfig } from "astro/config";

// Served from https://runlumi.app/lumi-mail/ by a Worker that claims only the
// /lumi-mail paths, so every URL, canonical and sitemap entry is built from this base.
export default defineConfig({
	site: "https://runlumi.app",
	base: "/lumi-mail",
	output: "static",
	// Build into dist/lumi-mail so the Worker's asset root mirrors the URL path.
	outDir: "./dist/lumi-mail",
	trailingSlash: "always",
	build: { format: "directory" },
	devToolbar: { enabled: false },
});
