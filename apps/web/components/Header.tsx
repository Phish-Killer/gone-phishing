// Page header in three variants (design system STRUCTURE.md):
//   public  landing: logo, "Features" link, "Sign in" link
//   auth    sign-in page: logo only
//   app     signed-in pages: logo, user name, "Sign out" (or "Sign in" if signed out)
import type { ReactNode } from "react";
import Link from "next/link";
import Container from "./Container";
import LogoutButton from "./LogoutButton";
import Logo from "./Logo";

type Props = { variant: "public" } | { variant: "auth" } | { variant: "app"; user: string | null };

function Bar({
  className = "",
  width = "site",
  children,
}: {
  className?: string;
  width?: "page" | "site";
  children: ReactNode;
}) {
  return (
    <header>
      <Container width={width} className={`flex h-20 items-center gap-10 ${className}`}>
        {children}
      </Container>
    </header>
  );
}

export default function Header(props: Props) {
  if (props.variant === "auth") {
    return (
      <Bar>
        <Logo />
      </Bar>
    );
  }

  if (props.variant === "public") {
    return (
      <Bar>
        <Logo />
        <nav className="flex flex-1 gap-7 text-[15px]">
          <a href="#features" className="hidden text-black no-underline sm:inline">
            Features
          </a>
        </nav>
        <Link href="/login" className="text-[15px] font-medium text-black no-underline">
          Sign in
        </Link>
      </Bar>
    );
  }

  return (
    <Bar width="page" className="justify-between gap-4">
      <Logo />
      <div className="flex items-center gap-5 text-[15px]">
        {props.user ? (
          <>
            <span className="hidden sm:inline" data-testid="header-user">
              {props.user}
            </span>
            <LogoutButton />
          </>
        ) : (
          <Link href="/login" className="font-medium text-black underline underline-offset-4">
            Sign in
          </Link>
        )}
      </div>
    </Bar>
  );
}
