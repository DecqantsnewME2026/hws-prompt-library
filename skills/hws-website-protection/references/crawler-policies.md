# Crawler policies

Read from the vendors' own pages on 2026-12-08. Tokens change: recheck before editing a production `robots.txt`. `robots.txt` is voluntary.

| token | vendor | purpose per vendor | robots.txt |
|---|---|---|---|
| GPTBot | OpenAI | model training | disallow signals no training |
| OAI-SearchBot | OpenAI | ChatGPT search | blocking removes the site from ChatGPT search answers |
| ChatGPT-User | OpenAI | user-initiated | rules may not apply |
| OAI-AdsBot | OpenAI | checks ad landing pages, not training | not stated |
| ClaudeBot | Anthropic | model training | honored |
| Claude-SearchBot | Anthropic | search | honored; blocking may reduce visibility |
| Claude-User | Anthropic | user-initiated | blocking may reduce visibility |
| Google-Extended | Google | control token, no separate crawler | the page read did not say what it affects, nor its effect on Search |
| Googlebot | Google | Google Search | never block on a public site |
| PerplexityBot | Perplexity | search, not model training | not stated explicitly |
| Perplexity-User | Perplexity | user-initiated | generally ignores robots.txt |

Rechecked 2026-12-18 against the OpenAI, Anthropic, Perplexity and Cloudflare AI Crawl Control pages: the OpenAI, Anthropic and Perplexity rows above still match. Search policy for the owner lives in `hws-search-intelligence/references/crawlers-and-llms.md`.

Sources: developers.openai.com/api/docs/bots · support.claude.com article 8896518 · developers.google.com/search/docs/crawling-indexing/google-common-crawlers · docs.perplexity.ai/guides/bots

Other crawlers (for example CCBot) were not checked here.

## Recommended default
Block training crawlers, keep search (classic and AI) so people can find the site: `examples/robots.txt`. The owner decides. Never ship it to a preview that must stay `noindex`, and keep the sitemap line.

## Content signals
`Content-signal: search=yes, ai-train=no` under `User-agent: *`. Names: `search`, `ai-input`, `ai-train`; values `yes` or `no`; an absent signal says nothing. A preference, not enforcement. Read from developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/ (contentsignals.org returned only its title). Some validators may report the line as unknown.

## Cloudflare AI Crawl Control
Per developers.cloudflare.com/ai-crawl-control/: monitors and allows or blocks AI crawlers per crawler, on all plans; free plan metrics cover 24 hours; detection by user agent (Bot Management detection is Enterprise); pay per crawl is private beta. Needs a domain proxied through Cloudflare, so it does not cover a bare `*.pages.dev` address. Enabling it is the owner's click in their account.
