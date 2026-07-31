# SEO and GEO configuration

Seven renders search metadata and structured data from one shared data model. This keeps the HTML title, canonical URL, Open Graph tags, X cards, and JSON-LD consistent.

## What the theme generates

- Self-referencing canonical URLs, including distinct URLs for paginator pages
- `hreflang` and `x-default` links for translated pages
- RSS discovery links and crawlable paginator links
- `robots` and `googlebot` directives with large image and snippet previews enabled
- Open Graph and X card metadata with absolute image URLs
- One linked Schema.org `@graph` containing the publisher, website, web page, breadcrumbs, author, and article or collection
- `BlogPosting`, `TechArticle`, or `SocialMediaPosting` types based on the content section
- `robots.txt`, sitemap discovery, RSS, and an optional `/llms.txt` content index
- Server-rendered article semantics and a no-JavaScript fallback for the Thought timeline

`llms.txt` is a discovery aid for generative systems, not a ranking directive or a guarantee that a model will quote the site. Clear canonical content, stable URLs, source quality, and consistent authorship remain more important.

## Required Hugo configuration

Add the following to the site configuration. If the site already declares `outputs.home`, merge these values instead of replacing other required formats.

```toml
enableRobotsTXT = true

[outputFormats]
  [outputFormats.LLMS]
    mediaType = "text/plain"
    baseName = "llms"
    isPlainText = true
    notAlternative = true

[outputs]
  home = ["HTML", "RSS", "LLMS"]
```

The theme also ships `layouts/robots.txt`. Use `params.seo.robots.disallow` only for paths that must not be crawled; do not use `robots.txt` to remove an already indexed URL. Use `noindex` on that page instead.

## Site identity

Configure real, public identity URLs. Do not leave placeholder domains or social handles in production.

```toml
[seo]
  social_image = "/images/social-share.png"
  social_image_width = 1200
  social_image_height = 630
  twitter_site = "@site_handle"
  twitter_creator = "@author_handle"
  schema_article_body_limit = 10000
  llms_description = "A concise description of the site's scope and preferred primary sources."
  llms_recent_limit = 50

  [seo.publisher]
    type = "Organization" # Or "Person" for a personal site
    name = "Example Publisher"
    url = "https://example.com"
    logo = "https://example.com/images/logo-512.png"
    sameAs = ["https://github.com/example"]

  [seo.author]
    name = "Author Name"
    url = "https://example.com/about/"
    sameAs = ["https://github.com/example"]

  [seo.robots]
    disallow = []
    additional_sitemaps = []
```

Only set `seo.search_url` when the site has a crawlable search results URL that accepts `{search_term_string}`. The Algolia overlay included with Seven does not provide such a page, so the theme does not emit a misleading `SearchAction` by default.

## Content front matter

Descriptions should state the page's answer or scope directly. Use specific authors, dates, topics, cited primary sources, and named entities where available.

```yaml
---
title: "A precise page title"
description: "A self-contained summary suitable for a search result or generated answer."
date: 2026-08-01T09:00:00+08:00
lastmod: 2026-08-01T12:00:00+08:00
author: "Author Name"
authorURL: "https://example.com/about/"
image: "/images/article-cover.webp"
imageAlt: "Specific description of the article cover"
tags: ["Hugo", "SEO", "structured data"]
mentions: ["Google Search", "Schema.org"]
citations:
  - "https://developers.google.com/search/docs"
canonicalURL: "https://example.com/canonical-path/"
schemaType: "TechArticle"
---
```

Page controls:

- `noindex: true` emits `noindex,follow`.
- `robots` overrides the full robots directive for exceptional cases.
- `canonicalURL` or `canonical` overrides the generated canonical URL.
- `schemaType` overrides the automatic article type.
- `seoPagination: false` disables Hugo pagination metadata for a custom section layout.

## Content guidance for generative engines

- Put the direct answer near the start, then support it with evidence and detail.
- Use one descriptive `h1` and meaningful `h2`/`h3` headings; avoid heading text that only makes sense visually.
- Identify the author or publisher using stable profile URLs and `sameAs` references.
- Cite original sources with normal links and the optional `citations` front matter.
- Use explicit dates and update `lastmod` only when the substantive content changes.
- Keep important claims in server-rendered HTML. Do not require interaction to reveal the only copy of the content.
- Maintain RSS, sitemap, internal links, and `llms.txt` as discovery surfaces, but treat the canonical HTML page as the source of truth.

## Validation

Build the example site and inspect the generated files:

```bash
cd exampleSite
hugo --gc --minify
```

Check `/robots.txt`, `/sitemap.xml`, `/index.xml`, `/llms.txt`, a regular article, a translated article, a taxonomy page, and `/page/2/`. Validate JSON-LD with Google's Rich Results Test and Schema.org Validator, then monitor canonical selection, indexing, and structured-data reports in Google Search Console.
