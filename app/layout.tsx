import Header from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";

const baseUrl = process.env.BASE_URL
  ? `https://${process.env.BASE_URL}`
  : "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(baseUrl),
  title: "MCP Auth Lab - Authorization Generator & Validator",
  description:
    "Generate and validate MCP OAuth metadata, scopes, and tool permissions without sending credentials to a server.",
  keywords:
    "MCP authorization, MCP OAuth, protected resource metadata, MCP validator, MCP RBAC generator",
  openGraph: {
    title: "MCP Auth Lab - Authorization Generator & Validator",
    description:
      "Build spec-ready MCP authorization metadata and permission policies in your browser.",
    type: "website",
    url: baseUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "MCP Auth Lab - Authorization Generator & Validator",
    description:
      "Build spec-ready MCP authorization metadata and permission policies in your browser.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground">
        <div className="relative min-h-screen">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
