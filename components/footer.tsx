import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="container flex flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-muted-foreground">Client-side MCP authorization tooling. Never paste production secrets.</p>
        </div>
        <Link href="https://modelcontextprotocol.io/specification/2025-03-26/basic/authorization" target="_blank" className="text-sm text-muted-foreground hover:text-foreground">MCP authorization specification ↗</Link>
      </div>
    </footer>
  );
}
