// The hooked-envelope mark plus the "Gone Phishing" wordmark, linking home.
import Image from "next/image";
import Link from "next/link";

export default function Logo({ small = false }: { small?: boolean }) {
  // The PNG is 438x398; keep that ratio at both sizes.
  const height = small ? 28 : 40;
  const width = Math.round((height * 438) / 398);
  return (
    <Link href="/" className="flex items-center gap-1 text-black no-underline">
      <Image src="/logo-mark.png" alt="" width={width} height={height} priority={!small} />
      <span className={small ? "text-base font-semibold" : "text-xl font-semibold tracking-[-0.01em]"}>
        Gone Phishing
      </span>
    </Link>
  );
}
