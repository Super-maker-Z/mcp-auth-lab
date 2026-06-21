import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">M</span>
      <span className="text-base font-semibold text-foreground">MCP Auth Lab</span>
    </Link>
  );
}
