# MCP Auth Lab

A browser-only MCP Authorization Generator & Validator.

## Core functionality

- Generate OAuth protected resource metadata
- Generate authorization server metadata
- Validate public MCP authorization metadata
- Build default-deny role-to-tool permission policies
- Copy generated JSON without sending configuration to a backend

## Run

```bash
npm install
npm run dev
```

## Release check

```bash
npm run build
npm start
```

No environment variables, database, authentication, payment provider, or API key is required.
