import { useEffect } from 'react';

const SITE_NAME = 'Wellvell';
const DEFAULT_DESCRIPTION =
  'Wellvell designs and builds custom web apps, e-commerce platforms, dashboards, and digital infrastructure for startups, small businesses, and student projects.';

function setMetaTag(attr, key, content) {
  if (!content) return;
  let tag = document.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Per-route SEO: sets the document title, meta description, basic
 * Open Graph / Twitter tags, canonical URL, and (optionally) noindex.
 * No react-helmet dependency - the site is small enough that a plain
 * useEffect writing straight to document.head is simpler and lighter.
 */
const DEFAULT_IMAGE = '/logo-mark.png';

export default function Seo({ title, description = DEFAULT_DESCRIPTION, path = '', noindex = false, image = DEFAULT_IMAGE, type = 'website', imageAlt }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Seamless Systems. Infinite Growth.`;
    document.title = fullTitle;

    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:site_name', SITE_NAME);
    setMetaTag('property', 'og:locale', 'en_IN');
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);

    if (typeof window !== 'undefined') {
      const url = `${window.location.origin}${path}`;
      const imageUrl = image.startsWith('http') ? image : `${window.location.origin}${image}`;
      setMetaTag('property', 'og:url', url);
      setMetaTag('property', 'og:image', imageUrl);
      setMetaTag('property', 'og:image:alt', imageAlt || `${fullTitle} — Wellvell`);
      setMetaTag('property', 'og:image:width', '1200');
      setMetaTag('property', 'og:image:height', '630');
      setMetaTag('name', 'twitter:image', imageUrl);
      setMetaTag('name', 'twitter:image:alt', imageAlt || `${fullTitle} — Wellvell`);

      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', url);
    }
  }, [title, description, path, noindex, image, type, imageAlt]);

  return null;
}
