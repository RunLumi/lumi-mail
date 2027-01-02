// Contract for the built landing site (docs/specs/F104-public-landing-site.md).
// Run `npm run build` first: these tests read what will actually be served.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const origin = "https://runlumi.app";
const base = "/lumi-mail/";
const canonical = origin + base;

const read = (path) => readFileSync(join(dist, path), "utf8");
const page = () => read("lumi-mail/index.html");

// A URL path on the live site maps to the same path inside dist.
const builtFile = (urlPath) => {
	const clean = urlPath.split("#")[0].split("?")[0];
	return join(dist, clean.endsWith("/") ? clean + "index.html" : clean);
};

const attr = (html, selector, name) => {
	const tag = html.match(new RegExp(`<${selector}[^>]*>`))?.[0] ?? "";
	return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
};
const meta = (html, key) =>
	attr(html, `meta[^>]*(?:name|property)="${key}"`, "content");

const pngSize = (file) => {
	const bytes = readFileSync(file);
	return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
};

const jsonLd = (html) =>
	[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
		.flatMap((match) => {
			const data = JSON.parse(match[1]);
			return data["@graph"] ?? [data];
		});

const visibleText = (html) =>
	html
		.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/&#39;|&rsquo;|&#x27;/g, "’")
		.replace(/&amp;/g, "&")
		.replace(/\s+/g, " ");

test("the page has one h1 that names the product category", () => {
	const headings = page().match(/<h1[\s\S]*?<\/h1>/g) ?? [];
	assert.equal(headings.length, 1);
	assert.match(visibleText(headings[0]), /self-hosted email/i);
});

test("the head carries title, description, canonical and share tags", () => {
	const html = page();
	const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
	assert.match(title, /Lumimail/);
	assert.ok(title.length <= 65, `title is ${title.length} characters`);

	const description = meta(html, "description") ?? "";
	assert.ok(description.length >= 70 && description.length <= 160, `description is ${description.length}`);

	assert.equal(attr(html, 'link[^>]*rel="canonical"', "href"), canonical);
	assert.equal(meta(html, "og:url"), canonical);
	assert.equal(meta(html, "twitter:card"), "summary_large_image");
	assert.ok(meta(html, "og:title"));
	assert.ok(meta(html, "og:description"));

	const image = meta(html, "og:image") ?? "";
	assert.ok(image.startsWith(canonical), "og:image is an absolute URL on the site");
	assert.deepEqual(pngSize(builtFile(image.slice(origin.length))), [1200, 630]);
});

test("structured data describes the software and its questions as shown", () => {
	const html = page();
	const nodes = jsonLd(html);
	const app = nodes.find((node) => node["@type"] === "SoftwareApplication");
	assert.equal(app.name, "Lumimail");
	assert.match(app.license, /MIT|LICENSE/);

	const faq = nodes.find((node) => node["@type"] === "FAQPage");
	assert.ok(faq.mainEntity.length >= 5);
	const text = visibleText(html);
	for (const entry of faq.mainEntity) {
		assert.ok(text.includes(entry.name), `question not on the page: ${entry.name}`);
		assert.ok(text.includes(entry.acceptedAnswer.text), `answer not on the page: ${entry.name}`);
	}
});

test("the sitemap lists only pages and images that were built", () => {
	const xml = read("lumi-mail/sitemap.xml");
	assert.match(xml, /^<\?xml/);
	const locations = [...xml.matchAll(/<(?:image:)?loc>([^<]+)<\/(?:image:)?loc>/g)].map((m) => m[1]);
	assert.ok(locations.includes(canonical));
	assert.ok(locations.length >= 2, "the page and at least one image");
	for (const url of locations) {
		assert.ok(url.startsWith(canonical), url);
		assert.ok(existsSync(builtFile(url.slice(origin.length))), `not built: ${url}`);
	}
	assert.match(xml, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
});

test("llms.txt gives AI readers the facts and their sources", () => {
	const text = read("lumi-mail/llms.txt");
	for (const fact of [canonical, "https://github.com/RunLumi/lumi-mail", "MIT", "Cloudflare", "Workers Paid", "IMAP"]) {
		assert.ok(text.includes(fact), `missing: ${fact}`);
	}
});

test("nothing claims the product is production-ready", () => {
	for (const file of ["lumi-mail/index.html", "lumi-mail/llms.txt"]) {
		const text = visibleText(read(file));
		for (const match of text.matchAll(/production[- ]ready/gi)) {
			const before = text.slice(Math.max(0, match.index - 40), match.index);
			assert.match(before, /\bnot\b/i, `unqualified claim in ${file}: ${before}${match[0]}`);
		}
	}
});

test("every internal link, asset and anchor resolves", () => {
	const html = page();
	const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
	const links = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
	for (const link of links) {
		if (link.startsWith("#")) {
			assert.ok(ids.has(link.slice(1)), `no element with id ${link}`);
		} else if (link.startsWith("/")) {
			assert.ok(link.startsWith(base), `leaves the site's base path: ${link}`);
			assert.ok(existsSync(builtFile(link)), `not built: ${link}`);
		} else {
			assert.match(link, /^(https:|mailto:|data:)/, link);
		}
	}
});

test("every picture has alt text and dimensions", () => {
	const images = page().match(/<img[^>]*>/g) ?? [];
	assert.ok(images.length >= 2, "the product is shown");
	for (const image of images) {
		assert.match(image, /\salt="[^"]*"/, image);
		assert.match(image, /\swidth="\d+"/, image);
		assert.match(image, /\sheight="\d+"/, image);
	}
});

test("the site has its own 404 page", () => {
	assert.ok(existsSync(join(dist, "404.html")));
});

test("sending is stated with the limits Cloudflare puts on it", () => {
	for (const file of ["lumi-mail/index.html", "lumi-mail/llms.txt"]) {
		const text = visibleText(read(file));
		assert.match(text, /beta/i, `${file} does not say Email Sending is a beta`);
		assert.match(text, /transactional/i, `${file} does not say what the beta is for`);
		assert.match(text, /daily limit/i, `${file} does not mention the daily limit`);
		assert.doesNotMatch(text, /Free reaches/i, `${file} suggests it runs on Workers Free`);
	}
});

test("the Worker claims only the /lumi-mail paths and serves files", () => {
	const source = readFileSync(join(root, "wrangler.jsonc"), "utf8");
	const config = JSON.parse(source.replace(/^\s*\/\/.*$/gm, ""));
	assert.deepEqual(
		config.routes.map((route) => route.pattern),
		// One trailing wildcard: a route without it does not match a URL with a query string.
		["runlumi.app/lumi-mail*"],
	);
	assert.ok(config.routes.every((route) => route.zone_name === "runlumi.app"));
	assert.equal(config.workers_dev, false);
	assert.equal(config.main, undefined);
	assert.equal(config.assets.directory, "./dist");
});

test("the workflow deploys only from main and names a missing secret", () => {
	const workflow = readFileSync(join(root, "..", ".github", "workflows", "site.yml"), "utf8");
	assert.match(workflow, /if: github\.ref == 'refs\/heads\/main' && github\.event_name != 'pull_request'/);
	assert.match(workflow, /Missing CLOUDFLARE_API_TOKEN/);
	assert.match(workflow, /Missing CLOUDFLARE_ACCOUNT_ID/);
});

test("the workflow runs a Node version that Astro accepts", () => {
	const workflow = readFileSync(join(root, "..", ".github", "workflows", "site.yml"), "utf8");
	const astro = JSON.parse(readFileSync(join(root, "node_modules", "astro", "package.json"), "utf8"));
	const parts = (version) => version.split(".").map(Number);
	const atLeast = (version, minimum) => {
		const [a, b] = [parts(version), parts(minimum)];
		const differs = a.findIndex((part, i) => part !== b[i]);
		return differs === -1 || a[differs] > b[differs];
	};
	const minimum = astro.engines.node.match(/[\d.]+/)[0];
	const pinned = [...workflow.matchAll(/node-version: ([\d.]+)/g)].map((m) => m[1]);
	assert.ok(pinned.length >= 2, "both jobs pin a version");
	for (const version of pinned) assert.ok(atLeast(version, minimum), `${version} is below ${minimum}`);
});

test("the smoke test waits for this build, not the previous one", () => {
	const workflow = readFileSync(join(root, "..", ".github", "workflows", "site.yml"), "utf8");
	assert.ok(meta(page(), "build"), "the page names its build");
	assert.match(workflow, /grep -q "name=\\"build\\" content=\\"\$GITHUB_SHA\\""/);
});
