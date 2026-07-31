import { useEffect } from 'react';

// Injects a JSON-LD <script> tag for structured data (Organization,
// Service, FAQPage, etc.) so search engines can render rich results.
// Mirrors components/seo/Seo.jsx's plain-DOM approach - no
// react-helmet dependency needed for a site this size.
export function useJsonLd(data, id) {
  useEffect(() => {
    if (!data) return undefined;
    const scriptId = `jsonld-${id}`;
    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = scriptId;
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
    return () => {
      document.getElementById(scriptId)?.remove();
    };
  }, [data, id]);
}
