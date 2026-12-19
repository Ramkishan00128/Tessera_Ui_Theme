# Tessera UI CLI User Guide (`tessera-ui`)

## Installation & Execution

Run directly from the workspace or installed package binary:

```bash
npx tessera-ui --version
npx tessera-ui --help
```

## Global Flags

- `-y, --yes`: Skip interactive confirmation prompts.
- `--dry-run`: Preview planned file writes, dependency trees, and CSS wiring without modifying disk.
- `--verbose`: Print full file paths, aliases, and diagnostics.
- `-f, --force`: Overwrite existing configuration or component files.
- `--registry <location>`: Override the registry directory or trusted HTTPS URL.
- `--cwd <dir>`: Execute against a specific target project directory.
- `--skip-install`: Skip automatic package manager execution for external npm packages.

## Commands

| Command | Usage | Description |
| :--- | :--- | :--- |
| `init` | `tessera-ui init [--mode copy-source] [--theme midnight]` | Detect framework, TS/JS, styling mode, and aliases; write `tessera.config.json` |
| `add` | `tessera-ui add <items...> [--conflict overwrite\|skip\|merge\|rename\|abort]` | Resolve transitive dependencies, install files, wire CSS, and update `.tessera/lock.json` |
| `search` | `tessera-ui search <query> [--category core] [--json]` | Search items by ID, name, description, tags, or aliases |
| `info` | `tessera-ui info <item[@version]> [--json]` | Inspect exports, dependencies, compatibility, and deprecation metadata |
| `list` | `tessera-ui list [--category themes] [--channel stable]` | List all available registry entries |
| `inspect` | `tessera-ui inspect <item>` | Render the full topological dependency DAG and external npm dependencies |
| `doctor` | `tessera-ui doctor` | Validate project setup, framework detection, config schema, and lockfile |
| `validate` | `tessera-ui validate` | Verify SHA-256 integrity of every installed file against `.tessera/lock.json` |
| `update` | `tessera-ui update [items...]` | Upgrade installed items recorded in `.tessera/lock.json` |
