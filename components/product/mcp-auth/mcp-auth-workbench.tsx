"use client";

import { useMemo, useState } from "react";
import {
  generateAuthorizationServerMetadata,
  generatePermissionPolicy,
  generateProtectedResourceMetadata,
  validateProtectedResourceMetadata,
} from "@/lib/mcp-authorization";

type Tab = "generate" | "validate" | "permissions";

const starterMetadata = {
  resource: "https://mcp.example.com",
  authorization_servers: ["https://auth.example.com"],
  scopes_supported: ["tools:read", "tools:execute"],
  bearer_methods_supported: ["header"],
};
const initialTools = ["search_documents", "create_issue", "delete_issue"];
const initialRoles = ["admin", "developer", "viewer"];

const inputClass = "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition-shadow focus:ring-2 focus:ring-ring";
const buttonClass = "inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50";

function JsonPanel({ title, value }: { title: string; value: unknown }) {
  const [copied, setCopied] = useState(false);
  const json = JSON.stringify(value, null, 2);
  const copy = async () => {
    await navigator.clipboard.writeText(json);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="overflow-hidden rounded-md border bg-[#111820] text-slate-100">
      <div className="flex h-11 items-center justify-between border-b border-white/10 px-3">
        <span className="text-xs font-medium text-slate-300">{title}</span>
        <button onClick={copy} className="h-8 rounded px-3 text-xs text-slate-300 hover:bg-white/10 hover:text-white">{copied ? "✓ Copied" : "Copy"}</button>
      </div>
      <pre className="max-h-[360px] min-h-[260px] overflow-auto p-4 text-xs leading-6 sm:text-sm"><code>{json}</code></pre>
    </div>
  );
}

export function McpAuthWorkbench() {
  const [tab, setTab] = useState<Tab>("generate");
  const [resourceUrl, setResourceUrl] = useState("https://mcp.example.com");
  const [authorizationServerUrl, setAuthorizationServerUrl] = useState("https://auth.example.com");
  const [authorizationEndpoint, setAuthorizationEndpoint] = useState("https://auth.example.com/authorize");
  const [tokenEndpoint, setTokenEndpoint] = useState("https://auth.example.com/token");
  const [registrationEndpoint, setRegistrationEndpoint] = useState("");
  const [documentationUrl, setDocumentationUrl] = useState("https://mcp.example.com/docs");
  const [scopeText, setScopeText] = useState("tools:read, tools:execute");
  const [outputType, setOutputType] = useState<"resource" | "server">("resource");
  const scopes = useMemo(() => scopeText.split(",").map((scope) => scope.trim()).filter(Boolean), [scopeText]);
  const metadataInput = { resourceUrl, authorizationServerUrl, authorizationEndpoint, tokenEndpoint, registrationEndpoint, documentationUrl, scopes };
  const generatedOutput = outputType === "resource" ? generateProtectedResourceMetadata(metadataInput) : generateAuthorizationServerMetadata(metadataInput);

  const [validatorText, setValidatorText] = useState(JSON.stringify(starterMetadata, null, 2));
  const validation = useMemo(() => {
    try {
      return { parsed: true, issues: validateProtectedResourceMetadata(JSON.parse(validatorText)) };
    } catch (error) {
      return { parsed: false, issues: [{ level: "error" as const, field: "json", message: error instanceof Error ? error.message : "Invalid JSON." }] };
    }
  }, [validatorText]);

  const [tools, setTools] = useState(initialTools);
  const [roles, setRoles] = useState(initialRoles);
  const [newTool, setNewTool] = useState("");
  const [newRole, setNewRole] = useState("");
  const [permissions, setPermissions] = useState<Record<string, string[]>>({ admin: initialTools, developer: ["search_documents", "create_issue"], viewer: ["search_documents"] });

  const togglePermission = (role: string, tool: string, enabled: boolean) => setPermissions((current) => ({
    ...current,
    [role]: enabled ? Array.from(new Set([...(current[role] ?? []), tool])) : (current[role] ?? []).filter((item) => item !== tool),
  }));
  const addTool = () => {
    const value = newTool.trim().replace(/\s+/g, "_");
    if (!value || tools.includes(value)) return;
    setTools((current) => [...current, value]); setNewTool("");
  };
  const addRole = () => {
    const value = newRole.trim().toLowerCase().replace(/\s+/g, "-");
    if (!value || roles.includes(value)) return;
    setRoles((current) => [...current, value]); setPermissions((current) => ({ ...current, [value]: [] })); setNewRole("");
  };
  const policy = generatePermissionPolicy(resourceUrl, roles.map((role) => ({ name: role, tools: permissions[role] ?? [] })));

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><h2 className="text-xl font-semibold tracking-normal">Authorization workbench</h2><p className="mt-1 text-sm text-muted-foreground">Public metadata only. Do not paste client secrets or access tokens.</p></div>
        <div className="grid h-11 w-full grid-cols-3 rounded-md bg-muted p-1 sm:w-[420px]" role="tablist">
          {(["generate", "validate", "permissions"] as Tab[]).map((item) => (
            <button key={item} role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={`rounded-sm px-2 text-sm font-medium capitalize transition-colors ${tab === item ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{item}</button>
          ))}
        </div>
      </div>

      {tab === "generate" && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="rounded-md border bg-card p-5">
            <div className="mb-5"><h3 className="font-medium">Metadata inputs</h3><p className="mt-1 text-sm text-muted-foreground">Use HTTPS production endpoints.</p></div>
            <div className="space-y-4">
              <Field label="MCP resource URL"><input value={resourceUrl} onChange={(e) => setResourceUrl(e.target.value)} className={inputClass} /></Field>
              <Field label="Authorization server URL"><input value={authorizationServerUrl} onChange={(e) => setAuthorizationServerUrl(e.target.value)} className={inputClass} /></Field>
              {outputType === "server" && <>
                <Field label="Authorization endpoint"><input value={authorizationEndpoint} onChange={(e) => setAuthorizationEndpoint(e.target.value)} className={inputClass} /></Field>
                <Field label="Token endpoint"><input value={tokenEndpoint} onChange={(e) => setTokenEndpoint(e.target.value)} className={inputClass} /></Field>
                <Field label="Registration endpoint (optional)"><input value={registrationEndpoint} onChange={(e) => setRegistrationEndpoint(e.target.value)} className={inputClass} placeholder="Only if dynamic registration is supported" /></Field>
              </>}
              <Field label="Scopes (comma separated)"><input value={scopeText} onChange={(e) => setScopeText(e.target.value)} className={inputClass} /></Field>
              <Field label="Documentation URL (optional)"><input value={documentationUrl} onChange={(e) => setDocumentationUrl(e.target.value)} className={inputClass} /></Field>
              <div><span className="mb-2 block text-sm font-medium">Output</span><div className="grid grid-cols-2 gap-2">
                <button className={`${buttonClass} ${outputType === "resource" ? "bg-primary text-primary-foreground" : "border bg-background"}`} onClick={() => setOutputType("resource")}>Protected resource</button>
                <button className={`${buttonClass} ${outputType === "server" ? "bg-primary text-primary-foreground" : "border bg-background"}`} onClick={() => setOutputType("server")}>Auth server</button>
              </div></div>
            </div>
          </div>
          <JsonPanel title={outputType === "resource" ? "/.well-known/oauth-protected-resource" : "/.well-known/oauth-authorization-server"} value={generatedOutput} />
        </div>
      )}

      {tab === "validate" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-md border bg-card p-5"><div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="font-medium">Protected resource metadata</h3><p className="mt-1 text-sm text-muted-foreground">Paste public JSON for a static check.</p></div><Status text={validation.parsed ? "JSON parsed" : "Invalid JSON"} good={validation.parsed} /></div>
            <textarea value={validatorText} onChange={(e) => setValidatorText(e.target.value)} className="min-h-[360px] w-full resize-y rounded-md border bg-[#111820] p-4 font-mono text-xs leading-6 text-slate-100 outline-none focus:ring-2 focus:ring-ring sm:text-sm" spellCheck={false} aria-label="Metadata JSON to validate" />
          </div>
          <div className="rounded-md border bg-card p-5"><div className="mb-4"><h3 className="font-medium">Validation report</h3><p className="mt-1 text-sm text-muted-foreground">Fix errors first, then review warnings.</p></div><div className="space-y-3">
            {validation.issues.map((issue, index) => <div key={`${issue.field}-${index}`} className="flex gap-3 rounded-md border p-3"><span className={`font-bold ${issue.level === "error" ? "text-red-600" : issue.level === "warning" ? "text-amber-600" : "text-emerald-600"}`}>{issue.level === "error" ? "×" : issue.level === "warning" ? "!" : "✓"}</span><div><p className="font-mono text-xs text-muted-foreground">{issue.field}</p><p className="mt-1 text-sm leading-5">{issue.message}</p></div></div>)}
          </div><p className="mt-5 rounded-md bg-muted p-3 text-sm text-muted-foreground">This checks document shape and common security defaults. It is not a penetration test.</p></div>
        </div>
      )}

      {tab === "permissions" && (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.75fr)]">
          <div className="overflow-hidden rounded-md border bg-card"><div className="flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-end sm:justify-between"><div><h3 className="font-medium">Tool permission matrix</h3><p className="mt-1 text-sm text-muted-foreground">Explicit allow rules with a default-deny policy.</p></div><div className="flex gap-2"><input value={newRole} onChange={(e) => setNewRole(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addRole()} placeholder="New role" className={`${inputClass} w-32`} /><button onClick={addRole} className={`${buttonClass} border bg-background px-3`} aria-label="Add role">+</button></div></div>
            <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-sm"><thead className="bg-muted/60 text-left"><tr><th className="h-11 px-4 font-medium">Tool</th>{roles.map((role) => <th key={role} className="h-11 px-4 text-center font-medium capitalize">{role}</th>)}<th className="w-12" /></tr></thead><tbody>
              {tools.map((tool) => <tr key={tool} className="border-t"><td className="h-12 px-4 font-mono text-xs">{tool}</td>{roles.map((role) => <td key={role} className="px-4 text-center"><input type="checkbox" checked={(permissions[role] ?? []).includes(tool)} onChange={(e) => togglePermission(role, tool, e.target.checked)} className="h-4 w-4 accent-emerald-600" aria-label={`Allow ${role} to use ${tool}`} /></td>)}<td><button onClick={() => setTools((current) => current.filter((item) => item !== tool))} className="h-9 w-9 text-muted-foreground hover:text-red-600" aria-label={`Remove ${tool}`}>×</button></td></tr>)}
            </tbody></table></div><div className="flex gap-2 border-t p-4"><input value={newTool} onChange={(e) => setNewTool(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addTool()} placeholder="Add a tool name" className={inputClass} /><button onClick={addTool} className={`${buttonClass} border bg-background`}>+ Add tool</button></div>
          </div>
          <div>
            <JsonPanel title="mcp-permissions.json (MCP Auth Lab format)" value={policy} />
            <p className="mt-2 text-xs leading-5 text-muted-foreground">Portable planning format, not an official MCP authorization policy standard.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-2 block text-sm font-medium">{label}</span>{children}</label>;
}

function Status({ text, good }: { text: string; good: boolean }) {
  return <span className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium ${good ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>{text}</span>;
}
