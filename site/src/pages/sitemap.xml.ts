import type { APIRoute } from "astro";
import { canonical } from "../content";

// Crawlers find this through robots.txt at the domain root, which the www.runlumi.app repository owns.
const images = ["inbox", "conversation", "access"].map((name) => `${canonical}screens/${name}.webp`);

export const GET: APIRoute = () => {
	const lastmod = new Date().toISOString().slice(0, 10);
	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
		"  <url>",
		`    <loc>${canonical}</loc>`,
		`    <lastmod>${lastmod}</lastmod>`,
		...images.map((image) => `    <image:image><image:loc>${image}</image:loc></image:image>`),
		"  </url>",
		"</urlset>",
		"",
	].join("\n");
	return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
