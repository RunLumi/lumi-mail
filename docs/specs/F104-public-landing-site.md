# F104 — Public landing site at runlumi.app/lumi-mail

> Status: `In Progress`
> Owner area: `site/`, `.github/workflows/site.yml`

## 1. Problem & User Job

The repository's homepage is `https://runlumi.app/lumi-mail`, which returned 404. Someone
evaluating self-hosted email needs one page that says what Lumimail is, shows the real
product, states what it costs to run and what is not finished, and leads to the source.
Search engines and AI assistants need the same facts in a form they can read and cite.

## 2. User Stories & Acceptance Criteria

- As a visitor, I can see what Lumimail is, what it looks like and where its code is.
  - Given the page is open, then one `h1` names the product category, the screenshots come
    from the running app with demo data, and the main action opens the GitHub repository.
- As an operator, I can judge cost and readiness before I start.
  - Then the page states that sending to any recipient needs the Cloudflare Workers Paid
    plan, that Cloudflare Email Sending is a beta for transactional mail with a daily limit
    for new accounts, and it does not call the product production-ready. It makes no claim
    that the application runs on Workers Free.
- As a crawler or an AI assistant, I can read and cite the facts without running script.
  - Then the HTML carries title, description, canonical URL, Open Graph and JSON-LD
    (`SoftwareApplication`, `FAQPage`), and `/lumi-mail/sitemap.xml` and
    `/lumi-mail/llms.txt` exist.
- As a maintainer, a merge to `main` publishes the site.
  - Given a push to `main` that touches `site/`, when the checks pass, then the workflow
    deploys the Worker. A pull request builds and tests but never deploys.

## 3. Scope Boundaries

**In scope:** a static Astro site under `site/`, its Cloudflare Worker (static assets only),
the route `runlumi.app/lumi-mail*` (the wildcard lets a URL with a query string match), sitemap, `llms.txt`,
structured data, the deploy workflow.

**Out of scope:** the application itself, analytics, cookies, forms, a blog, translations of
the landing page, and the root `robots.txt` (owned by the `www.runlumi.app` repository).

## 4. Data Model

None.

## 5. API Contract

None. The Worker serves files only.

## 6. UI/UX

- Colours come from `src/app/globals.css`.
- The page works without script. Motion rests under reduced motion.
- Checked at 1440, 1024, 820, 768, 390 and 320 px.

## 7. Test Plan

| Layer | File | What it covers |
|-------|------|-----------------|
| Build contract | `site/tests/site.test.mjs` | head tags, JSON-LD, sitemap, `llms.txt`, links, images, claims, Worker routes, workflow |
| Visual | manual, in a browser at the widths above | layout and screenshots |

## 8. Current Behavior

No public page: `https://runlumi.app/lumi-mail` answered 404 on 2027-01-02.

## 9. Error States

- An unknown path under `/lumi-mail/` serves the site's own 404 page.
- A deploy without `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` fails with a message
  that names the missing secret.

## 10. Decisions

- Claims follow `docs/MVP_SCOPE.md`: the IMAP/SMTP bridge is shown as in progress, and the
  page says the project is not production-ready while controlled use works. It does not list
  the open gates, which change more often than the page.
- The example month on the cost section is arithmetic on Cloudflare's published prices, with
  the date they were checked; update both together.
- The site is a separate package so that the application's dependencies, type check and lint
  do not change.
