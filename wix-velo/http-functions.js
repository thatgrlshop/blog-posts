/**
 * Paste this file into your Wix site's Velo backend as:
 *   Backend & Public > Backend > http-functions.js
 * (Editor: turn on Dev Mode, then Backend > + > "Expose site API" to create the file if it
 * doesn't exist yet, then replace its contents with this.)
 *
 * It exposes two public, read-only, CORS-enabled JSON endpoints that only ever return
 * data that is already public on your blog (no secrets, no API keys involved):
 *
 *   GET https://www.thatgrlshop.com/_functions/blogPosts?categoryId=<id>&limit=10&offset=0
 *   GET https://www.thatgrlshop.com/_functions/blogCategories
 *
 * The GitHub-hosted widget (index.html) calls these directly from the app's webview.
 */

import { ok, serverError } from 'wix-http-functions';
import { posts, categories } from '@wix/blog';

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Cache-Control': 'public, max-age=60'
};

// Converts Wix's internal "wix:image://v1/<fileId>#originWidth=..." URI into a
// real, publicly loadable https://static.wixstatic.com/... image URL.
function wixImageToUrl(wixImageUri) {
  if (!wixImageUri || typeof wixImageUri !== 'string') return '';
  const match = wixImageUri.match(/^wix:image:\/\/v1\/([^#]+)/);
  return match ? `https://static.wixstatic.com/media/${match[1]}` : '';
}

export async function get_blogPosts(request) {
  try {
    const q = request.query || {};
    const limit = Math.min(Math.max(parseInt(q.limit, 10) || 10, 1), 50);
    const offset = Math.max(parseInt(q.offset, 10) || 0, 0);
    const categoryId = q.categoryId;

    const options = {
      fieldsets: ['METRICS', 'URL'],
      sort: 'FEED', // firstPublishedDate DESC, pinned first
      paging: { limit, offset }
    };
    if (categoryId) {
      options.categoryIds = [categoryId];
    }

    const result = await posts.listPosts(options);

    const items = (result.posts || []).map((p) => ({
      id: p._id,
      title: p.title,
      excerpt: p.excerpt,
      slug: p.slug,
      url: p.url && p.url.base ? `${p.url.base}${p.url.path || ''}` : '',
      image: wixImageToUrl(p.media && p.media.wixMedia && p.media.wixMedia.image),
      categoryIds: p.categoryIds || [],
      publishedDate: p.firstPublishedDate,
      likes: (p.metrics && p.metrics.likes) || 0,
      views: (p.metrics && p.metrics.views) || 0
    }));

    const total = (result.metaData && result.metaData.total) || items.length;
    const hasMore = offset + items.length < total;

    return ok({ headers: CORS_HEADERS, body: { posts: items, total, hasMore } });
  } catch (err) {
    console.error('get_blogPosts failed', err);
    return serverError({ headers: CORS_HEADERS, body: { error: 'Unable to load posts' } });
  }
}

export async function get_blogCategories(request) {
  try {
    const result = await categories.listCategories({ paging: { limit: 100 } });

    const items = (result.categories || []).map((c) => ({
      id: c._id,
      title: c.title || c.label,
      slug: c.slug,
      postCount: c.postCount || 0
    }));

    return ok({ headers: CORS_HEADERS, body: { categories: items } });
  } catch (err) {
    console.error('get_blogCategories failed', err);
    return serverError({ headers: CORS_HEADERS, body: { error: 'Unable to load categories' } });
  }
}

// CORS preflight handlers (harmless to keep even though plain GET requests
// like these usually don't trigger a preflight from a webview).
export function options_blogPosts() {
  return ok({ headers: CORS_HEADERS });
}
export function options_blogCategories() {
  return ok({ headers: CORS_HEADERS });
}
