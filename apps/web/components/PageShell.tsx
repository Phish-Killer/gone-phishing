// Shared page shell: a header, then the page content. Every page renders
// <PageShell header={<Header variant="…" />}>. The shell is full width, so a
// page can run a band edge to edge; page-width content goes in <Container>.
import type { ReactNode } from "react";

export default function PageShell({
  header,
  className = "",
  children,
}: {
  header: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-h-screen w-full ${className}`}>
      {header}
      {children}
    </div>
  );
}
