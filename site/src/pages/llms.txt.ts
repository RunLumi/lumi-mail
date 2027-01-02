import type { APIRoute } from "astro";
import { canonical, costRows, costs, description, docs, faq, name, pricesChecked, repo, sendingNote, steps } from "../content";

// A plain-text summary for AI assistants, built from the same facts as the page.
export const GET: APIRoute = () => {
	const text = [
		`# ${name}`,
		"",
		`> ${description}`,
		"",
		`Web page: ${canonical}`,
		`Source code (MIT): ${repo}`,
		"",
		"## What it is",
		"",
		"- Webmail for your own domains that you deploy to your own Cloudflare account.",
		"- Runs on Cloudflare Workers with D1, R2 and Queues. Inbound mail uses Cloudflare Email Routing; outbound uses Cloudflare Email Sending or Resend.",
		"- Rich compose with attachments, conversations, search, labels, filters, vacation replies and contacts.",
		"- Shared mailboxes with read, send and manage rights; aliases, groups, catch-all and verified forwarding.",
		"- API keys, webhooks and an MCP integration. Interface in 11 languages, including right-to-left Arabic.",
		"- A separately hosted IMAP and SMTP bridge for desktop mail clients is in progress.",
		"",
		"## Running cost",
		"",
		...costs.map((cost) => `- ${cost.figure} ${cost.text}`),
		...costRows.map((row) => `- ${row.label}: ${row.value}.`),
		`- Sending to any recipient with Cloudflare needs the Workers Paid plan. ${sendingNote}`,
		`- Prices checked ${pricesChecked}: ${docs.emailPricing} and ${docs.workersPricing}`,
		"",
		"## Setup",
		"",
		...steps.map((step, index) => `${index + 1}. ${step.title}. ${step.text}`),
		`Guide: ${docs.selfHosting}`,
		"",
		"## Questions",
		"",
		...faq.flatMap((item) => [`### ${item.question}`, "", item.answer, ""]),
		"## More",
		"",
		`- Feature status: ${docs.features}`,
		`- Architecture: ${docs.architecture}`,
		`- Security policy: ${docs.security}`,
		"",
	].join("\n");
	return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
