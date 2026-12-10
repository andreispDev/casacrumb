import { useEffect } from "react";

const SITE = "Casa Crumb";
const DEFAULT_TITLE = "Casa Crumb — Artisan Cookies Delivered in Batangas";
const DEFAULT_DESCRIPTION =
  "Small-batch cookies from Lipa City, baked the day before they reach you and delivered anywhere in Batangas. Boxes from 6 cookies.";

function meta(name) {
  let el = document.head.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  return el;
}

/**
 * Sets this page's title and description (and hides it from search engines
 * when `noindex`). Put back the site defaults when the page closes.
 */
export function usePageMeta({ title, description, noindex = false } = {}) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : DEFAULT_TITLE;
    meta("description").setAttribute(
      "content",
      description || DEFAULT_DESCRIPTION,
    );
    const robots = meta("robots");
    robots.setAttribute("content", noindex ? "noindex" : "index, follow");
    return () => {
      document.title = DEFAULT_TITLE;
      meta("description").setAttribute("content", DEFAULT_DESCRIPTION);
      robots.setAttribute("content", "index, follow");
    };
  }, [title, description, noindex]);
}
