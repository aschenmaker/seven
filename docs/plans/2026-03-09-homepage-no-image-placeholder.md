# Homepage No-Image Placeholder Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** When a post has no cover image, display a gradient background with a category SVG icon instead of empty whitespace.

**Architecture:** A reusable `placeholder-gradient.html` partial computes a deterministic gradient from the post title and renders a centered category icon. Category icons live in individual partial files with a dispatcher partial for mapping. Both `layouts/index.html` (homepage) and `layouts/partials/li_page.html` (list pages) call the same placeholder partial.

**Tech Stack:** Hugo templates, Tailwind CSS, inline SVG icons

**Design doc:** `docs/plans/2026-03-09-homepage-no-image-placeholder-design.md`

**Existing reference:** `layouts/partials/random_feature_img.html` — current random-color fallback (uses `shuffle`, no icons, no dark mode). Our new partial replaces this approach with deterministic gradients + icons.

---

### Task 1: Create category icon SVG partials

**Files:**
- Create: `layouts/partials/icons/categories/go.html`
- Create: `layouts/partials/icons/categories/code.html`
- Create: `layouts/partials/icons/categories/document.html`
- Create: `layouts/partials/icons/categories/life.html`
- Create: `layouts/partials/icons/categories/tech.html`
- Create: `layouts/partials/icons/categories/default.html`

**Step 1: Create the icons directory**

```bash
mkdir -p layouts/partials/icons/categories
```

**Step 2: Create each SVG icon partial**

Each file contains a single `<svg>` element. No wrapper div — the parent partial handles sizing/color.

`layouts/partials/icons/categories/go.html` — Go gopher-inspired icon:
```html
{{/* Go language icon */}}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="16 18 22 12 16 6"></polyline>
  <polyline points="8 6 2 12 8 18"></polyline>
  <line x1="12" y1="2" x2="12" y2="22"></line>
</svg>
```

`layouts/partials/icons/categories/code.html` — code brackets `</>`:
```html
{{/* Code/programming icon */}}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="16 18 22 12 16 6"></polyline>
  <polyline points="8 6 2 12 8 18"></polyline>
</svg>
```

`layouts/partials/icons/categories/document.html` — document/file icon:
```html
{{/* Document icon */}}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
  <polyline points="14 2 14 8 20 8"></polyline>
  <line x1="16" y1="13" x2="8" y2="13"></line>
  <line x1="16" y1="17" x2="8" y2="17"></line>
  <polyline points="10 9 9 9 8 9"></polyline>
</svg>
```

`layouts/partials/icons/categories/life.html` — leaf icon:
```html
{{/* Life/nature icon */}}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M11 20A7 7 0 0 1 9.8 6.9C15.5 4.9 17 3.5 19 2c1 2 2 4.5 2 8 0 5.5-4.5 10-10 10Z"></path>
  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
</svg>
```

`layouts/partials/icons/categories/tech.html` — chip/CPU icon:
```html
{{/* Tech/technology icon */}}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
  <rect x="9" y="9" width="6" height="6"></rect>
  <line x1="9" y1="1" x2="9" y2="4"></line>
  <line x1="15" y1="1" x2="15" y2="4"></line>
  <line x1="9" y1="20" x2="9" y2="23"></line>
  <line x1="15" y1="20" x2="15" y2="23"></line>
  <line x1="20" y1="9" x2="23" y2="9"></line>
  <line x1="20" y1="14" x2="23" y2="14"></line>
  <line x1="1" y1="9" x2="4" y2="9"></line>
  <line x1="1" y1="14" x2="4" y2="14"></line>
</svg>
```

`layouts/partials/icons/categories/default.html` — generic bookmark/article icon:
```html
{{/* Default/fallback article icon */}}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
</svg>
```

**Step 3: Commit**

```bash
git add layouts/partials/icons/categories/
git commit -m "feat: add category SVG icon partials for no-image placeholders"
```

---

### Task 2: Create the category-icon dispatcher partial

**Files:**
- Create: `layouts/partials/icons/category-icon.html`

This partial receives a category string and renders the matching icon SVG.

**Step 1: Create the dispatcher partial**

`layouts/partials/icons/category-icon.html`:

```html
{{/*
  Category icon dispatcher.
  Input: dict with "category" (string)
  Output: renders the matching SVG icon partial
*/}}
{{ $category := .category | default "" | lower }}
{{ $icon := "default" }}

{{/* Go */}}
{{ if or (in $category "go") (in $category "golang") }}
  {{ $icon = "go" }}

{{/* Code/Programming */}}
{{ else if or (in $category "code") (or (in $category "programming") (in $category "tutorial")) }}
  {{ $icon = "code" }}

{{/* Document */}}
{{ else if or (in $category "document") (or (in $category "docs") (or (in $category "文档") (in $category "doc"))) }}
  {{ $icon = "document" }}

{{/* Life */}}
{{ else if or (in $category "life") (in $category "生活") }}
  {{ $icon = "life" }}

{{/* Tech */}}
{{ else if or (in $category "tech") (or (in $category "技术") (in $category "technology")) }}
  {{ $icon = "tech" }}

{{ end }}

<div class="h-16 w-16 text-white/60">
  {{ partial (printf "icons/categories/%s.html" $icon) . }}
</div>
```

**Step 2: Commit**

```bash
git add layouts/partials/icons/category-icon.html
git commit -m "feat: add category icon dispatcher partial"
```

---

### Task 3: Create the placeholder-gradient partial

**Files:**
- Create: `layouts/partials/placeholder-gradient.html`

This partial computes a deterministic gradient from the post title and renders the placeholder with centered icon.

**Step 1: Create the partial**

`layouts/partials/placeholder-gradient.html`:

```html
{{/*
  Gradient placeholder for posts without a cover image.
  Input: dict with "title" (string), "category" (string)
  Renders: a gradient div with centered category icon, same height as parent.

  Gradient is deterministic per title using string length + character codes as hash.
*/}}

{{/* --- Light mode gradients --- */}}
{{ $lightGradients := slice
  (slice "#667eea" "#764ba2")
  (slice "#f093fb" "#f5576c")
  (slice "#4facfe" "#00f2fe")
  (slice "#43e97b" "#38f9d7")
  (slice "#fa709a" "#fee140")
  (slice "#a18cd1" "#fbc2eb")
}}

{{/* --- Dark mode gradients --- */}}
{{ $darkGradients := slice
  (slice "#4a5568" "#553c6e")
  (slice "#9b5a6a" "#9b4050")
  (slice "#3a7ab5" "#0aacb5")
  (slice "#2d9e56" "#28b09a")
  (slice "#b0506e" "#b09a30")
  (slice "#7a6a9e" "#b08ea8")
}}

{{/* --- Compute deterministic index from title --- */}}
{{ $title := .title | default "untitled" }}
{{ $hash := len $title }}
{{/* Add some variation: multiply by a prime and use character count of md5 digits */}}
{{ $hash = add $hash (len ($title | md5)) }}
{{ $idx := mod $hash (len $lightGradients) }}

{{ $lightPair := index $lightGradients $idx }}
{{ $darkPair := index $darkGradients $idx }}

{{ $lightFrom := index $lightPair 0 }}
{{ $lightTo := index $lightPair 1 }}
{{ $darkFrom := index $darkPair 0 }}
{{ $darkTo := index $darkPair 1 }}

{{/* --- Render --- */}}
<div
  class="flex h-full w-full items-center justify-center rounded-md transition-colors duration-300"
  style="background: linear-gradient(135deg, {{ $lightFrom }}, {{ $lightTo }});"
  x-bind:style="$store.darkMode.on
    ? 'background: linear-gradient(135deg, {{ $darkFrom }}, {{ $darkTo }})'
    : 'background: linear-gradient(135deg, {{ $lightFrom }}, {{ $lightTo }})'">
  {{ partial "icons/category-icon.html" (dict "category" .category) }}
</div>
```

**Note:** The dark mode reactivity uses Alpine.js `$store.darkMode.on` which is already used throughout the theme (see `baseof.html`). Verify the exact store property name before implementing — check `layouts/_default/baseof.html` for the Alpine store definition.

**Step 2: Commit**

```bash
git add layouts/partials/placeholder-gradient.html
git commit -m "feat: add gradient placeholder partial with deterministic colors"
```

---

### Task 4: Integrate placeholder into homepage (`layouts/index.html`)

**Files:**
- Modify: `layouts/index.html:76-103`

**Step 1: Modify the image section**

In `layouts/index.html`, replace lines 76-103. The outer `div.h-60` stays. Inside, change the `{{ with }}` to `{{ if }}` / `{{ else }}`:

Current code (lines 76-103):
```html
              <div
                class="h-60 w-full"
                x-intersect.threshold.70="isLoaded = true;">
                {{ with resources.Get $post.Params.image }}
                  ...image loading skeleton + img tag...
                {{ end }}
              </div>
```

New code:
```html
              <div
                class="h-60 w-full"
                x-intersect.threshold.70="isLoaded = true;">
                {{ $img := resources.Get $post.Params.image }}
                {{ if $img }}
                  <div
                    x-show="!isLoaded"
                    x-cloak
                    class="flex h-full w-full animate-pulse items-center justify-center rounded-md bg-gray-300 dark:bg-gray-700">
                    <svg
                      class="h-10 w-10 text-gray-200 dark:text-gray-600"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="currentColor"
                      viewBox="0 0 20 18">
                      <path
                        d="M18 0H2a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2Zm-5.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm4.376 10.481A1 1 0 0 1 16 15H4a1 1 0 0 1-.895-1.447l3.5-7A1 1 0 0 1 7.468 6a.965.965 0 0 1 .9.5l2.775 4.757 1.546-1.887a1 1 0 0 1 1.618.1l2.541 4a1 1 0 0 1 .028 1.011Z" />
                    </svg>
                  </div>
                  <img
                    x-show="isLoaded"
                    x-cloak
                    :src="'{{ $img.Permalink }}'"
                    :alt="'{{ $post.Title }}'"
                    loading="lazy"
                    decoding="async"
                    class="h-full w-full animate-slideTop rounded-md shadow-[0_5px_15px_rgba(0,0,0,0.35)]" />
                {{ else }}
                  {{ partial "placeholder-gradient.html" (dict "title" $post.Title "category" (index $post.Params.categories 0 | default "")) }}
                {{ end }}
              </div>
```

**Key changes:**
- `{{ with resources.Get ... }}` → `{{ $img := resources.Get ... }}` + `{{ if $img }}`
- Inside `if` block: replace `.Permalink` with `$img.Permalink`
- Add `{{ else }}` branch calling the placeholder partial
- Category is extracted from `$post.Params.categories` (first element)

**Step 2: Verify with `hugo server`**

Run: `cd exampleSite && hugo server`

Expected: Homepage renders without errors. Posts with images show images as before. Posts without images show a gradient + icon placeholder.

**Step 3: Commit**

```bash
git add layouts/index.html
git commit -m "feat: show gradient placeholder on homepage for posts without cover image"
```

---

### Task 5: Integrate placeholder into list page (`layouts/partials/li_page.html`)

**Files:**
- Modify: `layouts/partials/li_page.html:10-25`

**Step 1: Modify the image section**

Current code (lines 10-25):
```html
    <div class="h-64 w-full md:h-48">
      {{ with resources.Get .Params.image }}
        <div
          x-show="!isLoaded"
          x-cloak
          class="h-full w-full bg-transparent"></div>
        <img
          x-show="isLoaded"
          x-cloak
          :src="'{{ .Permalink }}'"
          :alt="'{{ .Title }}'"
          loading="lazy"
          decoding="async"
          class="h-full w-full object-cover" />
      {{ end }}
    </div>
```

New code:
```html
    <div class="h-64 w-full md:h-48">
      {{ $img := resources.Get .Params.image }}
      {{ if $img }}
        <div
          x-show="!isLoaded"
          x-cloak
          class="h-full w-full bg-transparent"></div>
        <img
          x-show="isLoaded"
          x-cloak
          :src="'{{ $img.Permalink }}'"
          :alt="'{{ .Title }}'"
          loading="lazy"
          decoding="async"
          class="h-full w-full object-cover" />
      {{ else }}
        {{ partial "placeholder-gradient.html" (dict "title" .Title "category" (index .Params.categories 0 | default "")) }}
      {{ end }}
    </div>
```

**Step 2: Verify with `hugo server`**

Expected: List/archive pages render without errors. Cards without images show gradient placeholders.

**Step 3: Commit**

```bash
git add layouts/partials/li_page.html
git commit -m "feat: show gradient placeholder on list pages for posts without cover image"
```

---

### Task 6: Verify dark mode and visual review

**Step 1: Check Alpine.js dark mode store name**

Read `layouts/_default/baseof.html` and find the exact `Alpine.store('darkMode', ...)` definition. Verify the boolean property name (likely `.on` or `.dark`). Update `placeholder-gradient.html` if the property name differs.

**Step 2: Manual visual test**

Open `http://localhost:1313` and verify:
1. Homepage cards with images: unchanged behavior
2. Homepage cards without images: gradient + icon renders correctly
3. Toggle dark mode: gradient colors switch to muted dark variants
4. List/archive pages: same behavior as homepage
5. Each post has a consistent gradient color (reload page — same color)
6. Category icons match: Go tutorial → go icon, 文档 → document icon, unknown → default icon

**Step 3: Fix any issues found, then final commit**

```bash
git add -A
git commit -m "fix: polish gradient placeholder dark mode and icon alignment"
```
