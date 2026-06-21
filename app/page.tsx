import { McpAuthWorkbench } from "@/components/product/mcp-auth/mcp-auth-workbench";

const checks = [
  { mark: "JSON", title: "Metadata shape", text: "Required fields, valid URLs, supported schemes, and scope declarations." },
  { mark: "2.1", title: "OAuth readiness", text: "Protected resource metadata, authorization server discovery, and PKCE guidance." },
  { mark: "RBAC", title: "Least privilege", text: "Role-to-tool permission policies that default to deny." },
];

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      <section className="border-b bg-card">
        <div className="container px-4 py-9 md:py-12">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">MCP OAuth 2.1 workbench</span>
            <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-normal sm:text-4xl">MCP Authorization Generator &amp; Validator</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">Generate protected resource metadata, validate an existing configuration, and define tool permissions before your remote MCP server ships.</p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span>✓ Runs in your browser</span><span>✓ No credentials stored</span><span>✓ Copy-ready JSON</span>
            </div>
          </div>
        </div>
      </section>
      <section id="workbench" className="container scroll-mt-20 px-4 py-8 md:py-10"><McpAuthWorkbench /></section>
      <section id="checks" className="border-t bg-card">
        <div className="container px-4 py-10">
          <h2 className="text-2xl font-semibold tracking-normal">What this MVP checks</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">A focused preflight check for public configuration. It does not execute OAuth flows or inspect secrets.</p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {checks.map((item) => <div key={item.title} className="border-l-2 border-primary pl-4"><span className="font-mono text-xs font-bold text-primary">{item.mark}</span><h3 className="mt-3 font-medium">{item.title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{item.text}</p></div>)}
          </div>
        </div>
      </section>
    </div>
  );
}
