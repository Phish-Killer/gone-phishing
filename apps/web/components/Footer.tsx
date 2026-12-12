import Container from "./Container";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer>
      <Container width="site">
        <div className="flex flex-wrap items-center justify-between gap-6 pb-9 pt-7">
          <Logo small />
          <span className="text-sm">© 2026 Gone Phishing</span>
        </div>
      </Container>
    </footer>
  );
}
