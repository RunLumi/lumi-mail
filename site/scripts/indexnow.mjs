// Tells IndexNow engines (Bing, Yandex, Seznam, Naver; not Google) that the page
// changed, after a deploy. The key is public by design: it only shows that the
// sender controls the site, and it is served at /lumi-mail/<key>.txt.
//
//   npm run build && npm run indexnow -- --dry-run   # print what would be sent
//   npm run indexnow                                 # send after a deploy is live
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const canonical = "https://runlumi.app/lumi-mail/";

const keyFile = readdirSync(`${root}public`).find((file) => /^[0-9a-f]{32}\.txt$/.test(file));
if (!keyFile) throw new Error("No IndexNow key file in public/");
const key = keyFile.replace(".txt", "");

const sitemap = readFileSync(`${root}dist/lumi-mail/sitemap.xml`, "utf8");
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
	.map((match) => match[1])
	.filter((url) => url.startsWith(canonical));

const body = { host: "runlumi.app", key, keyLocation: canonical + keyFile, urlList };
if (process.argv.includes("--dry-run")) {
	console.log(JSON.stringify(body, null, 2));
	process.exit(0);
}

const response = await fetch("https://api.indexnow.org/indexnow", {
	method: "POST",
	headers: { "content-type": "application/json; charset=utf-8" },
	body: JSON.stringify(body),
});
// 200 and 202 both mean accepted.
if (response.status !== 200 && response.status !== 202) {
	throw new Error(`IndexNow answered ${response.status}: ${await response.text()}`);
}
console.log(`IndexNow accepted ${urlList.length} URL(s) (HTTP ${response.status}).`);
