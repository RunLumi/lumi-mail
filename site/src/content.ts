// Facts shown on the page, in llms.txt and in structured data, kept in one place so
// they cannot drift apart. Claims follow docs/MVP_SCOPE.md and Cloudflare's price pages.

export const name = "Lumimail";
export const origin = "https://runlumi.app";
export const canonical = `${origin}/lumi-mail/`;
export const repo = "https://github.com/RunLumi/lumi-mail";
export const docs = {
	selfHosting: `${repo}/blob/main/docs/SELF_HOSTING.md`,
	architecture: `${repo}/blob/main/docs/ARCHITECTURE.md`,
	features: `${repo}/blob/main/docs/MVP_SCOPE.md`,
	featureList: `${repo}#what-it-actually-does`,
	license: `${repo}/blob/main/LICENSE`,
	contributing: `${repo}/blob/main/CONTRIBUTING.md`,
	security: `${repo}/blob/main/SECURITY.md`,
	emailPricing: "https://developers.cloudflare.com/email-service/platform/pricing/",
	workersPricing: "https://developers.cloudflare.com/workers/platform/pricing/",
};

export const pricesChecked = "2 January 2027";

export const title = "Lumimail: self-hosted email on Cloudflare Workers";
export const description =
	"Lumimail is open-source webmail for your own domains. It runs on Cloudflare Workers and keeps mail in your D1 database and R2 bucket. MIT licence.";

// The interface languages (src/i18n/messages), each under its own name.
export const languages = [
	{ code: "en", name: "English" },
	{ code: "ar", name: "العربية" },
	{ code: "bn", name: "বাংলা" },
	{ code: "es", name: "Español" },
	{ code: "fr", name: "Français" },
	{ code: "hi", name: "हिन्दी" },
	{ code: "ja", name: "日本語" },
	{ code: "pt", name: "Português" },
	{ code: "ru", name: "Русский" },
	{ code: "vi", name: "Tiếng Việt" },
	{ code: "zh", name: "中文" },
];

export const faq = [
	{
		question: "Is Lumimail ready for production?",
		answer: "Not yet for a general launch: it is not production-ready. Controlled use works.",
	},
	{
		question: "Can Lumimail send to any address?",
		answer: "Yes, on Workers Paid or through Resend. Cloudflare sets new accounts a daily limit.",
	},
	{
		question: "Does Lumimail work with Apple Mail?",
		answer: "Only through the IMAP and SMTP bridge, which is still in progress.",
	},
	{
		question: "Where does Lumimail keep mail?",
		answer: "In your Cloudflare account, in a D1 database and an R2 bucket.",
	},
	{
		question: "Does Lumimail replace Google Workspace?",
		answer: "For email only. There is no calendar, documents or file drive.",
	},
];

export const costs = [
	{ figure: "$5", text: "a month is the minimum for Cloudflare's Workers Paid plan." },
	{ figure: "3,000", text: "outbound emails a month are included in that plan." },
	{ figure: "$0.35", text: "buys each further 1,000 outbound emails." },
];

// Cloudflare's own description of the service; recheck it together with the prices.
export const sendingNote = "Cloudflare Email Sending is a beta for transactional mail, with a daily limit for new accounts.";

// One worked month from the same prices: 3,000 emails are in the plan, 2,000 more cost $0.70.
export const exampleMonth = [
	{ label: "Workers Paid plan, 3,000 emails included", value: "$5.00" },
	{ label: "2,000 more at $0.35 per 1,000", value: "$0.70" },
	{ label: "Total before other usage", value: "$5.70" },
];

export const costRows = [
	{ label: "Lumimail licence", value: "Free, MIT" },
	{ label: "Extra mailboxes or users", value: "No fee from Lumimail" },
	{ label: "Inbound email", value: "Unlimited on Cloudflare" },
	{ label: "Resend, if you choose it", value: "Billed by Resend" },
];

export const steps = [
	{ title: "Cloudflare domain", text: "Put your domain on Cloudflare and create an API token for routing and sending." },
	{ title: "Lumimail Worker", text: "Fill in wrangler.jsonc, then run npm run deploy. It applies the database migrations too." },
	{ title: "Cloudflare Email Routing", text: "Turn it on and point inbound mail at the Worker." },
];
