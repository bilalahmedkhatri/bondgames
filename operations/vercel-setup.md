# BondsGame Vercel agent setup

Verified 2026-12-31 UTC. Requested configuration scope: this application only.

## Confirmed target

- Account: bilalazeemlab-8656 (bilal.azeemlab@gmail.com).
- Team: bilal-azeem-lab; ID team_G6VfS5EzGujVWCZ6LkCj5iwi.
- Project: bondgames; ID prj_eISsXNaDDIMNjgTxdQP9KDDcyUrg.
- Production: https://www.bondsgame.click .
- Folder linkage: gitignored .vercel/project.json.

Use these exact project/team IDs in this repository. Do not operate on other projects. Repository-local client configuration is not an account-level permission boundary.

## CLI

Vercel CLI 68.9.0 is installed inside ignored output/vercel-tools. The global CLI was not upgraded. Device login, authenticated project access, sensitive Production variables, build, deployment and promotion all succeeded.

To select the updated CLI in a PowerShell process from this repository:

```powershell
$env:Path = (Join-Path (Get-Location) 'output/vercel-tools/node_modules/.bin') + ';' + $env:Path
vercel --version
```

Pass --scope bilal-azeem-lab and verify the linked project before a mutation. Vercel manages login credentials for the user account; project linkage does not restrict those credentials to one repository.

## Guidance and MCP

- Existing Vercel plugin guidance was used; no extra user-wide guidance/plugin installation was performed.
- Requested guide fetched: https://vercel.com/get-started.md?user=bilalazeemlab-8656 .
- Added only repo-local .codex/config.toml, with server vercel_bondsgame at https://mcp.vercel.com . User-wide Codex MCP configuration was not changed.
- OAuth login succeeded. In the authenticated user context, codex mcp list reported enabled=true and auth_status=o_auth.
- Project-specific MCP URLs and --project were removed in CLI 68.4.0. The current shared official endpoint is used in repo-local config. Source: https://vercel.com/docs/cli/release-notes .
- The current conversation has not loaded the new server's tools. Refresh/reload the client or start a new session in this repository, then verify search_vercel_documentation and authenticated list_teams. OAuth authentication is verified; new-server tool execution is not yet verified.
- Preserve existing mutation confirmations and approval controls.

## Release safety

.vercelignore explicitly excludes local environment files, private output/ exports/tools, Codex/agent config, source-control metadata and build caches. Gmail secrets were added only to this project's Production environment. Existing database configuration was retained.

Authenticated staging checks caused Vercel CLI to create a project-specific Protection Bypass for Automation credential. Deployment Protection stays enabled on the staged deployment; its credential value is not recorded here.
