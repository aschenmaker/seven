---
title: "Important configuration instructions"
date: 2024-04-25
draft: false
weight: 3
categories: ["Documents"]
tags:
  [
    "parameter",
    "logo",
    "favicon",
    "comment",
    "search",
    "background",
    "society link",
    "analytics",
    "page view",
    "Waline",
    "Twikoo",
    "Algolia",
    "goatcounter",
  ]
layout: "docs"
emoji: ":star_struck:"
url: "docs/configuation"
image: "/images/docs/configuation.webp"
description: "Explain some important configuration parameters for configuring the theme."
---

Here is a list of important parameters that need to be configured during the process of configuring the theme.

If you find some problems during the process, please feel free to raise an issue on [Github](https://github.com/mrhelloboy/seven/issues) or communicate with me further.

## Website Icons Favicon

The theme recommends using **svg** as favicon, but of course traditional formats are also supported.

The configuration parameters are as follows:

```toml
[app]
  noFavicon = false  # Whether to disable the favicon
  svgFavicon = "/favicon.svg"  # Configure the path to the svg favicon
  iconColor = "#ffffff"  # Configure the color of the Safari mask icon
  themeColor = "#ffffff"  # Configure the Android browser theme color
```

When storing favicon related resources, it is required to be in the `static` directory:

```bash
.
├── android-chrome-192x192.png
├── android-chrome-512x512.png
├── apple-touch-icon.png
├── browserconfig.xml
├── favicon-16x16.png
├── favicon-32x32.png
├── favicon.ico
├── favicon.svg
├── safari-pinned-tab.svg
└── site.webmanifest
```

The associated favicon icon can be generated using the Favicon generator. Recommended [RealFaviconGenerator](https://realfavicongenerator.net/)

## Website logo

Use an image, a name, or both. Store the image in `static`. The theme caps the logo height at 56 px. Set `img_dark` if you need a separate image for dark mode.

```toml
[logo]
  img = "/images/seven-sail.svg"
  text = "Seven"
  customLogoHeight = "29"
  customLogoWidth = "29"
```

## Home page

Below the navigation, the home page shows recent thoughts, posts and the author profile, in that order.

Enable Thoughts in `[thought]` and set `showRecentThoughts = true` in `[home]`. The home page lists the three most recent thoughts in full, newest first. The date appears to the left of each entry on desktop and above it on mobile. Click the text to open the thought or select **All thoughts** to browse older entries.

The home page and the Thoughts timeline display photos above the text. Single photos and galleries use the same frame size. Click a photo to enlarge it. Galleries show arrows, a counter and position dots. You can click the arrows, use the left and right arrow keys, or swipe on a touchscreen, even in the enlarged view. When you close the preview, the gallery stays on the last photo you viewed.

Add Markdown images to the body or set the display order with the `images` list. Both pages show the listed photos first, followed by any additional photos from the body. Without a list, `image` or `featuredImage` can supply the first photo.

The home page shows the five newest posts of the types listed in `showContentTypes`. Each entry includes a summary, date, categories, tags and a thumbnail when available. The theme looks for a matching SVG in `assets/images/previews/`, then tries the post’s `image` or `featuredImage`. The `showThumbnail` setting in `[articleMeta]` controls thumbnails on the blog page separately. To show a cover above an individual post, set `showCover: true` in its front matter.

```toml
[home]
  showRecentThoughts = true
  showContentTypes = ["posts"]
  showProfile = true
  greeting = "Hi, I’m"
  name = "Seven"
  tagline = "Welcome to Seven’s blog."
  intro = "I write about Go, Hugo, and running a home server. I also share reading notes and stories from life away from the keyboard."
  photos = [
    { src = "images/docs/quick-start.webp", alt = "Palm trees and a white building under blue skies" },
    { src = "images/docs/installation.webp", alt = "Cacti in the sun" }
  ]
```

The left side of the profile shows a greeting, the author’s name, a tagline and a short introduction. The RSS icon and social icons enabled in `[follow]` appear below the introduction. On the right, a single photo stays still. If you add multiple images to `photos`, they appear in a stack that shows one photo at a time. Click the stack to see the next photo.

Store photos in `assets` or `static`. If you omit `photos`, you can set `showSeascape = true` to display the interactive seascape. To localize the profile and photos, use `[params.home]` in each `languages.*.toml` file.

## Website Background

The example site uses a solid background.

To customize the background image, you can configure the following parameters:

```toml
[backgroundImage]
   enable = true
   light = ""
   dark = ""
```

You need to store the background image in the `static` directory.

If you don't want to use a background image, you can configure it as `enable = false`. After disabling the background image, the background color defaults to white in light mode and dark gray in dark mode.

## Follow Links

The theme defaultly supports email, Github, WeChat, and X (originally Twitter). Additionally, the theme supports a pop-up QR code feature, which only requires configuring the `QRCodeUrl` parameter in the settings.

```toml {hl_lines=["11-13"],linenostart=1}
[follow]
  [follow.email]
    enable = false
    url = ""
  [follow.github]
    enable = true
    url = "Your github link"
  [follow.x]
    enable = true
    url = "Your x link"
  [follow.wechat]
    enable = true
    QRCodeUrl = "Your img of wechat qrcode"
```

If you wish to add other links, you can achieve this by overriding the `hook_follow_me.html` template. For detailed instructions, please refer to [Customizing Social Links](docs/society-link).

## Comments

Currently, the theme supports only three types of comment systems: [Waline](https://waline.js.org/), [Twikoo](https://twikoo.js.org/), and [Disqus](https://disqus.com/).

This theme defaults to using Waline as the comment system, and it's also recommended. It's powerful, and it's been customized to match the design style of the theme, making it more aesthetically pleasing.

Here's how to configure Waline or Twikoo:

```toml
[comment]
  enable = false
  enableCounts = false  # Note: only works if waline or twikoo is enabled.
  [comment.waline]
    enable = false
    serverURL = ""
    lang = "en"
    reaction = true
    search = true
  [comment.twikoo]
    enable = false
    envID = ""
    path = ""
    lang = "en"
    region = ""
```

When enabling the Waline or Twikoo comment systems, you need to set `comment.enable` to `true`.

When using Waline, the `serverURL` parameter is required, while other parameters are optional. When using Twikoo, the `envID` parameter is required, while others are optional. For specific configuration details, please refer to the official documentation.

**Note: Waline allows anonymous comments by default, but the theme has disabled this feature, requiring users to log in before commenting.**

The `comment.enableCounts` parameter is used to display the comment count in the article.

When configuring the Disqus comment system, you only need to set the `shortname` parameter. For detailed instructions, please refer to the official documentation.

```toml
[services]
  [services.disqus]
    shortname = ""
```

When enabling the Disqus comment system, you need to set `comment.enable` to `false`.

## Search

This theme only supports using [Algolia](https://www.algolia.com/) as the search system. If you want to enable the search functionality, you need to set `search.enable` to `true`.

Here are the parameters required for configuring Algolia.

```toml
type = ["posts", "docs", "thought"]
vars = ["title", "description", "content", "permalink"]
params = []

app_id = ""
api_key = ""
index = ""
snippet_attr = ""
highlight_attr = ""
```

To enable Algolia search functionality, you need to provide the `app_id`, `api_key`, and `index` parameters. These credentials can be obtained by registering and applying on the Algolia official website.

The `snippet_attr` and `highlight_attr` parameters are used to configure the attributes displayed in the search results.

For example, in the given sample, `snippet_attr` is configured as `description`, indicating that the article descriptions will be displayed in the search results, while `highlight_attr` is configured as `title`, indicating that the article titles will also be displayed in the search results.

![snippet attr and highlight attr](result-snippet-highlight.en.png "Figure 1: snippet attr and highlight attr")

In the search results, the attributes configured in `snippet_attr` and `highlight_attr` must match the attributes configured in the `vars` parameter.

The values configured in the `vars` and `params` parameters indicate which data from the articles is uploaded to the Algolia search system. The default configuration includes `content` so that body text is searchable. For compatibility with older configurations, the template always writes the `content` field for `thought` pages, preventing thought search from being limited to titles.

The `type` parameter indicates the content type uploaded to the Algolia search system. For example, if you create a `posts` directory under the `content` directory, the value configured for the `type` parameter would be `posts`. The default `thought` entry adds thoughts to the search index.

For instructions on how to upload articles to the Algolia search system, please refer to the article [Uploading Data to Algolia](docs/search).

## Website Analytics

The theme utilizes `goatcounter` as the site's analytics system. Here are the configuration parameters required:

```toml
[analytics]
  [analytics.goatcounter]
    enable = false
    code = ""
```

To enable GoatCounter analytics, you only need to set `enable` to `true` and configure the `code` parameter. The value of the `code` parameter should be configured according to the instructions provided by [GoatCounter](https://www.goatcounter.com/).

## Article Read Count Statistics

Waline counts article and thought views independently of comments. Set `analytics.pageView.serverURL` or reuse `comment.waline.serverURL`. Opening a detail page in production adds one view. Lists and development previews only fetch counts. Sites without `[analytics.pageView]` can continue using `articleMeta.enablePageView`.

```toml
[analytics.pageView]
  enable = true
  provider = "waline"
  showInList = true
  showInArticle = true
  showInThought = true

[analytics.click]
  enable = true
  trackPost = true
  trackSearchResult = true
  trackExternalLink = true

[analytics.reading]
  enable = true
  minDuration = 30
  minProgress = 50
  finishProgress = 90
```

With GoatCounter enabled in production, `analytics.click` tracks post clicks from the homepage, lists, archives and search results, plus outbound links in the body. These reading settings count a read after 30 seconds of visible time and 50% progress. Reaching 90% counts as a finish independently of the timer. Each milestone fires once per page load.

Set `disableAnalytics: true` in front matter to opt a page out of analytics. Use `disableComment: true` to turn off comments only.

## Article Code Block Highlighting

The code block highlighting feature provided by Hugo does not adequately address the issue of code block highlighting in dark mode. Therefore, this theme provides its own code block highlighting functionality. It's enabled by default, but if you need to disable it, you can set `enableHighlight` to `false`.

## Disabling Comments for a Article

To disable comments for a specific article, you need to configure the `disableComment` parameter in the Front Matter of that article and set it to `true`.

```yaml
---
title: "Quick Start"
date: 2024-04-25
params:
  disableComment: true
url: "docs/quick-start"
---
```

## Disabling Article Table of Contents

To disable the table of contents for a specific article, you need to configure the `disableToc` parameter in the Front Matter of that article and set it to `true`.

Seven generates a table of contents when a post has headings within the configured levels. It appears alongside the article on wide screens and folds up below the title on smaller screens.
