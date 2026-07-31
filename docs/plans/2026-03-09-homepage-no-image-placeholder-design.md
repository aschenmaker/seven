# Homepage No-Image Placeholder Design

## Problem

When a post has no `image` front matter, the homepage card leaves an empty `h-60` container, creating awkward whitespace.

## Solution

Display a **gradient background + category SVG icon** placeholder that maintains the same layout rhythm as cards with images.

## Gradient Colors

Generate a deterministic gradient per post using a title-based hash mapped to 6 predefined gradient pairs. Each pair has light/dark mode variants. Direction: `135deg`.

| Index | Light Mode               | Dark Mode                |
|-------|--------------------------|--------------------------|
| 0     | #667eea → #764ba2 (blue-purple) | #4a5568 → #553c6e |
| 1     | #f093fb → #f5576c (pink)        | #9b5a6a → #9b4050 |
| 2     | #4facfe → #00f2fe (sky blue)     | #3a7ab5 → #0aacb5 |
| 3     | #43e97b → #38f9d7 (green)        | #2d9e56 → #28b09a |
| 4     | #fa709a → #fee140 (orange-pink)  | #b0506e → #b09a30 |
| 5     | #a18cd1 → #fbc2eb (lavender)     | #7a6a9e → #b08ea8 |

## Category Icons

Built-in SVG icon mapping (case-insensitive keyword match on category name):

- `go` / `golang` → Go logo
- `code` / `programming` / `tutorial` → code brackets `</>`
- `document` / `docs` / `文档` → document icon
- `life` / `生活` → leaf icon
- `tech` / `技术` → chip icon
- **Fallback** → generic article/bookmark icon

Icon style: `w-16 h-16`, `text-white/60`.

## Files Changed

| File | Change |
|------|--------|
| `layouts/index.html` | Add else branch for no-image posts |
| `layouts/partials/li_page.html` | Add else branch for no-image posts |
| `layouts/partials/placeholder-gradient.html` | New: gradient color generation logic |
| `layouts/partials/icons/category-icon.html` | New: category → icon mapping |
| `layouts/partials/icons/categories/*.html` | New: 6-7 inline SVG partials |

## Template Logic

```
{{ with resources.Get $post.Params.image }}
  <!-- existing image logic unchanged -->
{{ else }}
  {{ partial "placeholder-gradient.html" (dict "title" $post.Title "category" $category "page" $post) }}
{{ end }}
```

The placeholder partial renders a `div` with computed gradient `style` attribute and centers the category icon inside it.
