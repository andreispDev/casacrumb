import { Link } from "react-router-dom";

const isExternal = (href = "") =>
  /^(https?:|mailto:|tel:|#)/.test(href) || href.startsWith("//");

/**
 * Lets every Astryx link (Button href, Link, NavItem…) navigate client-side
 * through React Router, while external and hash links stay plain anchors.
 */
export function RouterLink({ href = "", ref, ...rest }) {
  if (isExternal(href)) return <a href={href} ref={ref} {...rest} />;
  return <Link to={href} ref={ref} {...rest} />;
}
