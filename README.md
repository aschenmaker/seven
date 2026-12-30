<p align="center">
  <a href="https://hugoseven.netlify.app/" target="_blank">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://hugoseven.netlify.app/images/logo-footer.svg">
      <source media="(prefers-color-scheme: light)" srcset="https://hugoseven.netlify.app/images/logo.svg">
      <img alt="Hugo theme Seven" src="https://hugoseven.netlify.app/images/logo.svg" width="350" height="70" style="max-width: 100%;">
    </picture>
  </a>
</p>

<p align="center">
  A clean and beautiful Hugo theme, which built using Tailwind CSS.
</p>

---

English | [中文](./README_zh-CN.md)

<img alt="Hugo theme Seven" src="https://hugoseven.netlify.app/images/screenshot.webp" width="600">

## Examples

→ [Example Website](https://hugoseven.netlify.app/en)

## Prerequisites

Before starting to use this Hugo theme, please ensure the following requirements are met:

1. [Go](https://go.dev/dl/) is installed
2. Ensure `Hugo >= v0.128.0`

## Quick Start

### 1. Clone this repository

```sh
git clone https://github.com/mrhelloboy/seven.git
```

### 2. Navigate to the exampleSite directory

```sh
cd exampleSite
```

### 3. Run the following commands

```sh
cd hugo-theme-seven-demo

hugo mod npm pack

npm install

hugo server
```

## Starting from Scratch

### 1. Install Go and Hugo

### 2. Create a Site

```sh
hugo new site [sitename]

cd [sitename]

rm -rf themes
```

### 3. Initialize Hugo Modules

```sh
hugo mod init github.com/[username]/[sitename]
```

### 4. Import the Theme Module

Configure the theme in hugo.toml

```toml
[module]
[[module.imports]]
   path = 'github.com/mrhelloboy/seven'
```

> Because the theme requires additional configuration parameters, it's recommended to use the configuration file provided in exampleSite first, and then modify it as needed.
>
> For more information on Hugo Modules and their usage, please refer to [Hugo Modules](https://gohugo.io/hugo-modules/)

### 5. Install Dependencies and Start

```sh
hugo mod npm pack

npm install

hugo server
```

## Hosting standalone pages (Artifacts)

Create [`content/artifacts/_index.md`](./exampleSite/content/artifacts/_index.md) in your site and add a [menu entry](./exampleSite/config/_default/menus.en.toml) with `pageRef = "artifacts"`. The example site already includes the gallery at `/artifacts/`.

Drop exported static pages into `static/artifacts/`. At build time, the gallery automatically picks up both of these layouts.

| File in your site | Standalone URL |
| --- | --- |
| [`static/artifacts/orbit.html`](./exampleSite/static/artifacts/orbit.html) | `/artifacts/orbit.html` |
| [`static/artifacts/palette/index.html`](./exampleSite/static/artifacts/palette/) | `/artifacts/palette/` |

Each project opens in a new tab with its own HTML, styles and scripts. Keep supporting files together and use relative paths like `./palette.js`. Place each `index.html` inside its own project folder so that `/artifacts/` stays available for the gallery.

Entries default to the file or folder name. To customize them, use the filename (including its extension) or folder name as a key in `_index.md`. Place optional 16∶9 covers alongside it. Translate the gallery in `_index.en.md` or another language variant while sharing the same projects.

```yaml
---
title: Artifacts
outputs: [HTML]
artifacts:
  orbit.html:
    title: Orbit
    image: orbit.webp
  palette:
    title: Palette Press
    description: Click a swatch to copy its hex code.
---
```

If the local list stays unchanged after adding or removing a project, restart `hugo server`. Files in `static/` are public and run on the same origin as the blog. Only publish trusted projects and assets.

## Updating Theme Module

```bash
hugo mod clean

hugo mod get

hugo mod tidy
```

## Updating package.json

> First delete `package-lock.json` and `package.json`.

```bash
hugo mod npm pack

npm install
```

## Deployment

Please refer to the [Hugo Deployment Documentation](https://gohugo.io/hosting-and-deployment/)

SEO, structured data, and generative-engine discovery configuration is documented in [docs/seo-geo.md](./docs/seo-geo.md).

See the [analytics guide (Chinese)](./docs/analytics.md) for Waline page views and GoatCounter click and reading events.

### Example of deploying to `Netlify`:

1. Create a `netlify.toml` file in your site with the following content:

   ```toml
   [build.environment]
   HUGO_VERSION = "0.128.0"

   [build]
   publish = "public"
   command = "hugo --gc --minify"

   [context.deploy-preview]
   command = "hugo --minify -D -F -b $DEPLOY_PRIME_URL"

   [context.branch-deploy]
   command = "hugo --minify --gc -b $DEPLOY_PRIME_URL"
   ```

2. Register and log in to Netlify

3. Import your GitHub project, and Netlify will automatically build it based on the `netlify.toml` file.

## Maintainers

[@mrhelloboy](https://github.com/mrhelloboy)

## License

[MIT © mrhelloboy.](./LICENSE)
