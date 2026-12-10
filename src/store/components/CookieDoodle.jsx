/**
 * A small line-art cookie in the logo's stroke style, scattered around the
 * page like crumbs. Decorative only. `tilt` (1-4) picks its angle and the
 * moment it falls in.
 */
export function CookieDoodle({ size = 40, tilt = 1, className = "" }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`cc-crumb cc-crumb-${tilt} pointer-events-none text-cocoa ${className}`}
    >
      <path
        d="M24 4.5c4 0 6.5 2.6 9.8 3.4 3.5.9 6.8 2.6 7.9 6.4 1.1 3.6-.6 6.8.3 10.3.9 3.3 1.8 7.2-.8 10.4-2.7 3.4-6.6 3.5-9.9 5.3-3 1.6-5.6 3.6-9.4 3.2-3.9-.4-6-3.2-9.2-4.9-3.2-1.7-6.9-2.6-8.2-6.2-1.3-3.7.8-6.8.8-10.4 0-3.5-1.6-7.1.7-10.2C8.3 9.1 12 8.7 15 7c3-1.6 5.4-2.5 9-2.5Z"
        fill="var(--color-brand-cream)"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="17" cy="17" r="2.4" fill="currentColor" />
      <circle cx="29" cy="15" r="2" fill="currentColor" />
      <circle cx="32" cy="27" r="2.6" fill="currentColor" />
      <circle cx="19" cy="30" r="2.2" fill="currentColor" />
      <circle cx="25" cy="23" r="1.6" fill="currentColor" />
    </svg>
  );
}
