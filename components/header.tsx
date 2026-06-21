import Link from "next/link";
import { Logo } from "./logo";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <div className="container flex h-14 items-center justify-between px-4">
        <Logo />
        <nav className="flex items-center gap-4 text-sm sm:gap-6">
          <Link href="/#workbench" className="text-muted-foreground transition-colors hover:text-foreground">Workbench</Link>
          <Link href="/#checks" className="hidden text-muted-foreground transition-colors hover:text-foreground sm:block">Checks</Link>
          <Link href="https://modelcontextprotocol.io/specification/2025-03-26/basic/authorization" target="_blank" className="text-muted-foreground transition-colors hover:text-foreground">Spec ↗</Link>
        </nav>
      </div>
    </header>
  );
}
