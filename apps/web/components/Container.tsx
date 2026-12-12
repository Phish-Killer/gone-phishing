// The page-width box: centred, as wide as the screen allows up to a cap in
// globals.css, with side padding that scales (--spacing-gutter).
//   width="page"  --container-page, for the app pages (checker)
//   width="site"  --container-site, a little narrower, for landing and sign-in
// Full-width bands (like the landing page's black section) sit outside it and
// put a Container inside.
import type { ReactNode } from "react";

export default function Container({
  className = "",
  width = "page",
  children,
}: {
  className?: string;
  width?: "page" | "site";
  children: ReactNode;
}) {
  const cap = width === "site" ? "max-w-site" : "max-w-page";
  return <div className={`mx-auto w-full ${cap} px-gutter ${className}`}>{children}</div>;
}
