import Header from "../../components/Header";
import PageShell from "../../components/PageShell";
import SignInPanel from "../../components/login/SignInPanel";

// Auth.js sends a failed sign-in back here as /login?error=<code>.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <PageShell header={<Header variant="auth" />} className="flex flex-col">
      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col justify-start px-6 pb-12 pt-6 md:justify-center md:pb-24">
        <SignInPanel failed={Boolean(error)} />
      </main>
    </PageShell>
  );
}
