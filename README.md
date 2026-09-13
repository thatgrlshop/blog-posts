## Meditazione Timer A.C.D.

Static web app for guided multi-phase meditation, in [`meditazione-timer-acd/`](meditazione-timer-acd/).
See that folder's README for details and the GitHub Pages URL.

---

# Wix Blog widget for the branded app (iOS fix)

The native Wix Blog widget doesn't render inside the branded app's iOS webview
(it works fine on Android). This repo hosts a small custom HTML/JS widget that
talks directly to your blog's data and can be embedded via the app's
**HTML iframe / Custom Code** element — which you've confirmed already works
on iOS with other widgets.

It has two parts:

1. **`wix-velo/http-functions.js`** — a tiny backend snippet you paste into
   your Wix site's Velo code. It reads your published blog posts and
   categories (title, image, excerpt, like count, view count, link) and
   serves them as public JSON, with no API key involved anywhere. This is the
   only safe way to do this: Wix's Blog REST API requires a secret key, and a
   secret can never be put inside a public GitHub-hosted page — anyone could
   read it from the page source. This backend snippet avoids that entirely
   because it runs on your own site and only ever exposes data that is
   already public on your blog.
2. **`index.html`** — the widget itself, hosted on GitHub Pages, embedded in
   the app via its URL (with query parameters to configure each instance).

## 1. Add the backend snippet to your Wix site

1. Open your site in the Wix Editor → turn on **Dev Mode**.
2. Go to **Backend & Public → Backend**. If `http-functions.js` doesn't exist
   yet, click **+ → Expose site API** to create it.
3. Replace its contents with [`wix-velo/http-functions.js`](wix-velo/http-functions.js)
   from this repo.
4. **Publish** the site.
5. Test it in a browser: `https://www.thatgrlshop.com/_functions/blogPosts?limit=3`
   should return JSON with a `posts` array. `https://www.thatgrlshop.com/_functions/blogCategories`
   should return your categories with their ids.

Keep a note of the category ids you get back — you'll need them in step 3.

## 2. Turn on GitHub Pages for this repo

Settings → Pages → Source: **Deploy from a branch** → pick the branch this
was merged into (e.g. `main`) and folder `/ (root)` → Save. GitHub gives you a
URL like:

```
https://thatgrlshop.github.io/blog-posts/index.html
```

(Every push to that branch redeploys it automatically after a minute or two.)

## 3. Embed the widget in the app

In the branded app editor, add an **HTML iframe / Custom Code** element and
set its URL to `index.html` with query parameters. The same file powers all
three widget types you described:

### A. Generic post feed with "See All Posts"
Matches the main blog feed — newest posts first, loads more on tap.
```
https://thatgrlshop.github.io/blog-posts/index.html?view=list&limit=6&title=From%20the%20Blog
```

### B. Editorial carousel, swipeable, per category
Large image cards, swipe with a finger (native scroll, no drag library).
```
https://thatgrlshop.github.io/blog-posts/index.html?view=carousel&size=lg&category=<CATEGORY_ID>&limit=8&title=Wellness
```

### C. Compact card carousel, per category
Smaller square-thumbnail cards, same swipe behavior — matches the second
carousel style on your blog page.
```
https://thatgrlshop.github.io/blog-posts/index.html?view=carousel&size=sm&category=<CATEGORY_ID>&limit=10
```

Replace `<CATEGORY_ID>` with an id from `blogCategories` (step 1). Add one
HTML element per category/section on the corresponding app screen, each with
its own URL.

### Query parameters reference
| Param | Values | Default | Meaning |
|---|---|---|---|
| `view` | `list`, `carousel` | `list` | Feed vs. swipeable carousel |
| `size` | `lg`, `sm` | `lg` | Carousel card size only |
| `category` | a category id | (none = all posts) | Filter to one category |
| `limit` | number | 6 (list) / 10 (carousel) | Posts per page / in the carousel |
| `title` | text | (none) | Optional heading shown above the widget |
| `tabs` | `1` | off | List view only: adds category filter pills |
| `accent` | hex, no `#` | `a9707c` | Button/heart/eye color |
| `endpoint` | URL | `https://www.thatgrlshop.com/_functions` | Override if you ever move the backend |

Every card shows the cover image, title, like count (♡) and view count (👁);
list cards also show the excerpt. Tapping a card opens the real post URL.

## Updating

Edit `index.html` (styling/behavior) or `wix-velo/http-functions.js` (data),
commit and push. Front-end changes go live automatically via GitHub Pages;
backend changes need a re-publish of the Wix site.
