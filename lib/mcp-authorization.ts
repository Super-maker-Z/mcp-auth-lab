export type ValidationIssue = {
  level: "error" | "warning" | "pass";
  field: string;
  message: string;
};

export type MetadataInput = {
  resourceUrl: string;
  authorizationServerUrl: string;
  authorizationEndpoint?: string;
  tokenEndpoint?: string;
  registrationEndpoint?: string;
  scopes: string[];
  documentationUrl?: string;
};

export type PermissionRole = {
  name: string;
  tools: string[];
};

const isHttpsUrl = (value: unknown) => {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

export function generateProtectedResourceMetadata(input: MetadataInput) {
  return {
    resource: input.resourceUrl.trim(),
    authorization_servers: [input.authorizationServerUrl.trim()],
    scopes_supported: input.scopes,
    bearer_methods_supported: ["header"],
    ...(input.documentationUrl?.trim()
      ? { resource_documentation: input.documentationUrl.trim() }
      : {}),
  };
}

export function generateAuthorizationServerMetadata(input: MetadataInput) {
  const issuer = input.authorizationServerUrl.replace(/\/$/, "").trim();

  return {
    issuer,
    authorization_endpoint: input.authorizationEndpoint?.trim(),
    token_endpoint: input.tokenEndpoint?.trim(),
    ...(input.registrationEndpoint?.trim()
      ? { registration_endpoint: input.registrationEndpoint.trim() }
      : {}),
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    scopes_supported: input.scopes,
  };
}

export function validateProtectedResourceMetadata(value: unknown): ValidationIssue[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return [{ level: "error", field: "document", message: "Expected a JSON object." }];
  }

  const data = value as Record<string, unknown>;
  const issues: ValidationIssue[] = [];

  if (!data.resource) {
    issues.push({ level: "error", field: "resource", message: "Missing required resource identifier." });
  } else if (!isHttpsUrl(data.resource)) {
    issues.push({ level: "error", field: "resource", message: "Resource must be an absolute HTTPS URL." });
  } else {
    issues.push({ level: "pass", field: "resource", message: "Resource identifier is an absolute HTTPS URL." });
  }

  if (!Array.isArray(data.authorization_servers) || data.authorization_servers.length === 0) {
    issues.push({ level: "error", field: "authorization_servers", message: "Provide at least one authorization server." });
  } else if (!data.authorization_servers.every(isHttpsUrl)) {
    issues.push({ level: "error", field: "authorization_servers", message: "Every authorization server must use HTTPS." });
  } else {
    issues.push({ level: "pass", field: "authorization_servers", message: "Authorization server discovery targets look valid." });
  }

  if (!Array.isArray(data.scopes_supported) || data.scopes_supported.length === 0) {
    issues.push({ level: "warning", field: "scopes_supported", message: "Declare scopes so clients can request least-privilege access." });
  } else if (!data.scopes_supported.every((scope) => typeof scope === "string" && scope.trim())) {
    issues.push({ level: "error", field: "scopes_supported", message: "Scopes must be non-empty strings." });
  } else {
    issues.push({ level: "pass", field: "scopes_supported", message: `${data.scopes_supported.length} scope declaration(s) found.` });
  }

  if (data.bearer_methods_supported !== undefined) {
    if (!Array.isArray(data.bearer_methods_supported) || !data.bearer_methods_supported.includes("header")) {
      issues.push({ level: "warning", field: "bearer_methods_supported", message: "Support the Authorization header for bearer tokens." });
    } else {
      issues.push({ level: "pass", field: "bearer_methods_supported", message: "Bearer tokens can be sent in the Authorization header." });
    }
  }

  if (data.resource_documentation !== undefined && !isHttpsUrl(data.resource_documentation)) {
    issues.push({ level: "warning", field: "resource_documentation", message: "Documentation URL should be an absolute HTTPS URL." });
  }

  const unknownFields = Object.keys(data).filter(
    (key) => !["resource", "authorization_servers", "scopes_supported", "bearer_methods_supported", "resource_documentation", "resource_signing_alg_values_supported"].includes(key),
  );
  if (unknownFields.length) {
    issues.push({ level: "warning", field: "document", message: `Review non-standard field(s): ${unknownFields.join(", ")}.` });
  }

  return issues;
}

export function generatePermissionPolicy(resource: string, roles: PermissionRole[]) {
  return {
    format: "mcp-auth-lab/tool-policy-v1",
    default: "deny",
    resource,
    roles: roles.map((role) => ({
      name: role.name,
      allow: role.tools,
    })),
  };
}
