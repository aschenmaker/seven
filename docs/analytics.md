# 阅读量、点击与阅读进度

Seven 使用 Waline 显示阅读量，使用 GoatCounter 分析访问和事件。两项服务可单独开启。主题不保存统计数据，静态站点无需增加后端。

## 在现有博客启用

将博客引用的 Seven 更新到包含此功能的版本。在 `config/_default/params.toml` 中保留原有的 `[comment.waline]` 和 `[analytics.goatcounter]`，合并以下三个配置块。已有同名表时直接修改其中的键。使用单文件 `hugo.toml` 时，将表名写成 `[params.analytics.pageView]` 等形式。

```toml
[analytics.pageView]
  enable = true
  provider = "waline"
  # serverURL = "https://waline.example.org"  # 默认复用 comment.waline.serverURL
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

完整配置见 [示例站](../exampleSite/config/_default/params.toml)。点击和阅读事件需要 `analytics.goatcounter.enable = true` 和有效的 `code`。两组事件默认关闭，分别通过各自的 `enable` 开启。重新构建并部署站点后生效。

## 阅读量

- 生产环境中，打开文章或说说详情页会将对应路径的 Waline 阅读量增加一次。关闭评论或设置 `disableComment: true` 不影响阅读量。也可以只配置 `analytics.pageView.serverURL`。
- `showInArticle` 控制文章底部的阅读量，`showInThought` 控制说说详情页。隐藏数字仍会计数，关闭 `analytics.pageView.enable` 才会停用 Waline 阅读量。
- `showInList` 控制首页、文章列表、分类和标签下的文章、归档及说说时间线。列表按批次只读查询，包括滚动加载的新内容。开发环境下的详情页也只查询。
- 未设置 `[analytics.pageView]` 时沿用 `articleMeta.enablePageView` 和已选的 Waline 或 Twikoo，默认不查询列表。显式配置的新功能目前支持 Waline。
- 设置页面 front matter 的 `disableAnalytics: true` 可停用该页的主题统计。指向该页的卡片和归档链接也会跳过统计。使用 Algolia 时请重新上传生成的 `index.ndjson`，让搜索结果同步这个标记。评论功能继续受原有评论配置控制。

## 在 GoatCounter 中分析事件

GoatCounter 只在生产构建中加载。各点击开关在 `analytics.click.enable` 开启后默认生效。鼠标左键、中键和键盘触发的链接点击按次记录。

| 事件示例 | 记录条件 |
| --- | --- |
| `post-open\|home\|/posts/example/` | 从首页文章卡片进入 |
| `post-open\|list\|/posts/example/` | 从列表或分类、标签页进入 |
| `post-open\|archive\|/posts/example/` | 从归档进入 |
| `post-open\|search\|/posts/example/` | 点击 Algolia 搜索结果 |
| `external-link\|/posts/example/\|example.org/docs/` | 点击正文中不同源的 HTTP 或 HTTPS 链接 |
| `read-50\|/posts/example/` | 文章在前台累计达到 30 秒，且正文最大阅读进度达到 50% |
| `read-90\|/posts/example/` | 正文进度达到 90%，没有停留时长要求 |

进度沿用文章顶部的进度条，正文末行进入视口即达到 100%。短文可能打开时就满足完读条件。切换到后台会暂停计时和进度记录。每个阅读阈值在同一次打开中只上报一次。修改百分比后，事件名使用实际阈值，例如 `read-60`。建议使用两个不同的百分比，设置相同值时只上报带时长要求的一次事件。

事件名仅使用路径，外链目标保留主机和路径，不包含查询参数、片段或搜索词。不同语言的 URL 分别统计。估算完读率时，在 GoatCounter 中用同一时段、同一路径的完读事件数除以该页访问数，保持去重口径一致。Waline 按打开次数累加，和 GoatCounter 的会话统计可能不同。

## 本地验证

安装锁定依赖后，在仓库根目录用 Node.js 22.12+ 运行 `node --test tests/*.test.js`。测试模拟浏览器时钟和统计请求，不向真实服务写入数据。
