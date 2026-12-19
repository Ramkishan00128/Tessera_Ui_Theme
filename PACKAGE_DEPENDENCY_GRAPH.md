# Package Dependency Graph — Tessera UI

Tessera UI maintains a strict **Directed Acyclic Graph (DAG)** with zero circular dependencies across all 15 packages.

---

## 1. Visual Topology

### Runtime / UI Packages
```text
@tessera-ui/utils (0.1.0)         @tessera-ui/tokens (0.1.0)
        │     │     │                     │      │
        ▼     ▼     ▼                     ▼      ▼
     hooks  icons  core ◄─────────────────┘   themes (0.1.0)
       │      │     │
       ▼      │     ▼
    motion    │  primitives (0.1.0)
       │      │     │
       └──────┼─────┼──────────────────────────────────┐
              ▼     ▼                                  ▼
                 @tessera-ui/components (0.1.0)
```

### Registry & CLI Tooling Packages
```text
@tessera-ui/registry-schema (0.1.0)
   ├──► @tessera-ui/dependency-resolver (0.1.0)
   ├──► @tessera-ui/project-detector (0.1.0)
   └──► @tessera-ui/registry (0.1.0)  [also depends on tokens, themes]
             │
             ▼
     @tessera-ui/installer (0.1.0)
             │
             ▼
       @tessera-ui/cli (1.0.0)
```

---

## 2. Internal & External Dependency Matrix

| Package | Version | Internal Dependencies | External Runtime Dependencies | Peer / Optional Peers |
| :--- | :---: | :--- | :--- | :--- |
| `@tessera-ui/utils` | `0.1.0` | *none* | *none* | *none* |
| `@tessera-ui/tokens` | `0.1.0` | *none* | *none* | *none* |
| `@tessera-ui/themes` | `0.1.0` | `@tessera-ui/tokens@^0.1.0` | `zod@^4.6.7` | *none* |
| `@tessera-ui/icons` | `0.1.0` | `@tessera-ui/utils@^0.1.0` | *none* | `react@^19.0.0` |
| `@tessera-ui/hooks` | `0.1.0` | `@tessera-ui/utils@^0.1.0` | *none* | `react@^19.0.0` |
| `@tessera-ui/core` | `0.1.0` | `@tessera-ui/tokens@^0.1.0`, `@tessera-ui/utils@^0.1.0` | *none* | `react@^19.0.0` |
| `@tessera-ui/primitives` | `0.1.0` | `@tessera-ui/core@^0.1.0`, `@tessera-ui/hooks@^0.1.0`, `@tessera-ui/utils@^0.1.0` | `@floating-ui/dom@^1.8.0` | `react@^19.0.0`, `react-dom@^19.0.0` |
| `@tessera-ui/motion` | `0.1.0` | `@tessera-ui/hooks@^0.1.0`, `@tessera-ui/utils@^0.1.0` | *none* | `react@^19.0.0`; optional: `motion@^12.0.0`, `gsap@^3.12.0` |
| `@tessera-ui/components` | `0.1.0` | `core`, `hooks`, `icons`, `motion`, `primitives`, `tokens`, `utils` (`^0.1.0`) | *none* | `react@^19.0.0`, `react-dom@^19.0.0`; optional: `motion@^12.0.0`, `react-hook-form@^7.0.0`, `zod@^3.23.0 \|\| ^4.0.0` |
| `@tessera-ui/registry-schema` | `0.1.0` | *none* | `zod@^4.6.7` | *none* |
| `@tessera-ui/dependency-resolver` | `0.1.0` | `@tessera-ui/registry-schema@^0.1.0` | *none* | *none* |
| `@tessera-ui/project-detector` | `0.1.0` | `@tessera-ui/registry-schema@^0.1.0` | *none* | *none* |
| `@tessera-ui/registry` | `0.1.0` | `dependency-resolver`, `registry-schema`, `themes`, `tokens` (`^0.1.0`) | *none* | *none* |
| `@tessera-ui/installer` | `0.1.0` | `dependency-resolver`, `project-detector`, `registry`, `registry-schema` (`^0.1.0`) | `esbuild@^0.25.0` | *none* |
| `@tessera-ui/cli` | `1.0.0` | `dependency-resolver`, `installer`, `project-detector`, `registry`, `registry-schema` (`^0.1.0`) | `commander@^15.1.0`, `picocolors@^1.1.1`, `zod@^4.6.7` | *none* |
