---
title: "重要配置说明"
date: 2024-04-25
draft: false
weight: 3
categories: ["文档"]
tags:
  [
    "参数",
    "logo",
    "favicon",
    "评论",
    "搜索",
    "背景",
    "社交链接",
    "分析",
    "阅读量",
    "Waline",
    "Twikoo",
    "Algolia",
    "goatcounter",
  ]
layout: "docs"
emoji: ":star_struck:"
url: "docs/configuation"
image: "/images/docs/configuation.webp"
description: "对配置主题的一些重要配置参数进行说明"
---

下面列出了在配置主题过程中需要配置的重要参数。

如果在使用过程中，发现了一些问题，欢迎在 [Github](https://github.com/hugo-sid/hugo-theme-dream) 上提 issue，或者跟我进一步交流。

## 网站图标 Favicon

主题是建议使用 **svg** 作为 favicon 的，当然也支持传统的格式。

参数如下：

```toml
[app]
  noFavicon = false  # 是否禁用 favicon
  svgFavicon = "/favicon.svg"  # 配置 svg favicon 路径
  iconColor = "#ffffff"  # 配置 Safari mask icon 的颜色
  themeColor = "#ffffff"  # 配置 Android browser theme 颜色
```

存放 favicon 相关资源时，要求在 `static` 目录下：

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

可以使用 Favicon 生成器生成相关的 favicon 图标。 推荐使用 [RealFaviconGenerator](https://realfavicongenerator.net/)

## 网站 Logo

可以用图片、文字，或将两者并排显示。图片放在 `static` 目录，最大显示高度为 56px。深色模式下需要另一张图片时，再设置 `img_dark`。

```toml
[logo]
  img = "/images/seven-sail.svg"
  text = "Seven"
  customLogoHeight = "29"
  customLogoWidth = "29"
```

## 首页布局

导航下方依次显示最近的说说、文章和作者介绍。

在 `[thought]` 中启用说说，并在 `[home]` 中设置 `showRecentThoughts = true`。首页按时间从新到旧列出最近三条说说，显示完整正文。日期在桌面端位于内容左侧，在手机上位于内容上方。点击正文可查看详情，点击“全部说说”可浏览更早的内容。

首页和说说列表页都在正文上方展示配图，单图和多图尺寸一致。点击图片可放大查看原图。多图说说会显示左右箭头、页码和圆点。放大前后都可以点击箭头、按键盘左右方向键或在触屏上滑动切换图片。关闭预览后，页面会保留刚才查看的那张图。

可以在正文里插入 Markdown 图片，也可以用 `images` 列表指定顺序。两个页面都会先展示列表中的图片，再追加正文中未重复的图片。未设置列表时，`image` 或 `featuredImage` 可作为首图。

首页从 `showContentTypes` 指定的内容类型中选取最新五篇文章，展示摘要、日期、分类、标签和缩略图。主题优先使用 `assets/images/previews/` 中与文章同名的 SVG，其次使用文章的 `image` 或 `featuredImage`。博客列表页的缩略图由 `[articleMeta]` 下的 `showThumbnail` 单独控制。要在文章详情页显示文首封面，可在 Front Matter 中设置 `showCover: true`。

```toml
[home]
  showRecentThoughts = true
  showContentTypes = ["posts"]
  showProfile = true
  greeting = "Hi, I’m"
  name = "Seven"
  tagline = "欢迎来到 Seven 的博客。"
  intro = "我在这里写 Go 和 Hugo，分享搭建家庭服务器的经验，也记录最近读过的书和工作之外的生活。"
  photos = [
    { src = "images/docs/quick-start.webp", alt = "蓝天下的棕榈和白色楼房" },
    { src = "images/docs/installation.webp", alt = "阳光下的仙人掌" }
  ]
```

作者区左侧显示问候语、姓名、欢迎语和简介。简介下方是 RSS 图标和在 `[follow]` 中启用的社交图标。右侧展示 `photos` 中的照片。单张照片静态显示，多张照片叠放在一起，每次展示一张，点击即可切换到下一张。

照片可放在 `assets` 或 `static` 目录。未配置照片时，可设置 `showSeascape = true` 显示可切换日夜的海景。多语言站点可在各自的 `languages.*.toml` 文件中通过 `[params.home]` 配置作者介绍和照片。

## 网站背景

示例站使用纯色背景。

如果需要自定义背景图片，可以配置如下参数：

```toml
[backgroundImage]
   enable = true
   light = ""
   dark = ""
```

需要存放背景图片在 `static` 目录。

如果不想使用背景图片，可以配置为 `enable = false`。关闭背景图片后，背景色默认为白色、夜间模式下是深灰色。

## 关注链接

主题默认只支持邮箱、Github、微信 和 X（原 twitter）。并且主题支持弹出二维码方式，只需要在配置中配置 `QRCodeUrl` 参数。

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

如果想添加其他链接，可以通过重写 `hook_follow_me.html` 模板来实现。详细请阅读[自定义社交链接](docs/society-link)。

## 评论

目前主题支持只支持三种评论系统：[Waline](https://waline.js.org/)、[Twikoo](https://twikoo.js.org/)、[Disqus](https://disqus.com/)。

本主题默认使用 Waline 作为评论系统，也推荐使用 Waline。其功能强大，而且根据主题设计风格进行了定制，更加地美观。

Waline 或者 Kwikoo 的配置如下：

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

启用 Waline 或者 Twikoo 评论系统时，需要将 `comment.enable` 设置为 `true`。

当 Waline 启用时，参数 `serverURL` 是必填的，其他参数可选。当 Twikoo 启用时，参数 `envID` 是必填的，其他参数可选，具体如何配置，请参考官方文档。

**注意：Waline 本身允许匿名评论，但主题已经禁止掉，要求登录才可以评论。**

其中 `comment.enableCounts` 参数用于在文章中显示评论数量。

配置 Disqus 评论系统时，仅需要配置 `shortname` 参数，具体如何配置，请参考官网文档。

```toml
[services]
  [services.disqus]
    shortname = ""
```

当启用 Disqus 评论系统时，需要将 `comment.enable` 设置为 `false`。

## 搜索

本主题仅支持使用 [Algolia](https://www.algolia.com/) 作为搜索系统。如果需要启用搜索功能，需要将 `search.enable` 设置为 `true`。

配置 Alogolia 时，需要用到的参数。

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

只有配置了 `app_id`、`api_key`、`index` 参数才能正常使用 Algolia 搜索，需要到官网上进行申请注册。

而 `snippet_attr` 和 `highlight_attr` 参数用于配置搜索结果中显示的属性。

比如示例中，`snippet_attr` 配置为 `description`，表示在搜索结果中显示文章的描述，`highlight_attr` 配置为 `title`，表示在搜索结果中同时显示文章的标题。

![snippet attr and highlight attr](result-snippet-highlight.png "图1: snippet attr and highlight attr")

搜索结果中，`snippet_attr` 和 `highlight_attr` 配置的属性，必须与 `vars` 参数配置的属性一致。

而 `vars` 和 `params` 参数配置的值表示文章中哪些数据上传到 Algolia 搜索系统上。默认配置包含 `content`，以便搜索正文内容。为了兼容旧配置，模板始终会为 `thought` 类型写入 `content` 字段，避免说说只能按标题搜索。

而 `type` 参数表示上传到 Algolia 搜索系统的内容类型，比如你在 `content` 目录下创建了 `posts` 目录，那么 `type` 参数配置的值就是 `posts`。默认配置中的 `thought` 用于将说说加入搜索索引。

而如何将文章上传到 Algolia 搜索系统上，请参考 [上传数据到 Algolia](docs/search) 文章。

## 网站统计

主题使用了 `goatcounter` 作为站点的统计系统。需要用到的配置参数如下：

```toml
[analytics]
  [analytics.goatcounter]
    enable = false
    code = ""
```

仅需要将 `enable` 设置为 `true`，并配置 `code` 参数，就可以启用 goatcounter 统计。code 参数的值是如何配置请参考 [goatcounter](https://www.goatcounter.com/)。

## 文章阅读统计

Waline 可以独立于评论统计文章和说说的阅读量。设置 `analytics.pageView.serverURL` 或复用 `comment.waline.serverURL`。生产环境中，详情页每次打开计数一次。列表和开发预览只查询。未配置 `[analytics.pageView]` 时，旧版 `articleMeta.enablePageView` 继续生效。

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

在生产环境启用 GoatCounter 后，`analytics.click` 可区分首页、列表、归档、搜索结果和正文外链点击。上例中的 `analytics.reading` 在页面可见时间累计达到 30 秒且正文进度达到 50% 时记录有效阅读，进度达到 90% 时单独记录完读。每个阈值每次打开只记一次。

在页面的 Front Matter 设置 `disableAnalytics: true` 可关闭该页统计。仅关闭评论请使用 `disableComment: true`。

## 文章代码块高亮

Hugo提供的代码块高亮功能，无法满足在夜间模式下，代码块高亮显示的问题。所以本主题提供了自己一套代码块高亮功能。默认是开启的，如果需要关闭，可以将 `enableHighlight` 设置为 `false`。

## 关闭某文章的评论

如果需要关闭某篇文章的评论，需要在该文章的 Front Matter 中配置 `disableComment` 参数，设置为 `true` 即可。

```yaml
---
title: "快速体验 Seven 主题"
date: 2024-04-25
params:
  disableComment: true
url: "docs/quick-start"
---
```

## 关闭文章目录

如果需要禁用某篇文章的目录，需要在该文章的 Front Matter 中配置 `disableToc` 参数，并设置为 `true`。

文章包含目录范围内的标题时，Seven 会自动显示目录。宽屏上目录位于正文侧边，窄屏上可在标题下展开。
