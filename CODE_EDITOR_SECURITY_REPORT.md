# Code Editor Security Report — Safe Client JSX Sandbox

---

## 1. Threat Model & Hard Prohibitions

Interactive documentation editors commonly introduce arbitrary JavaScript execution risks if they pass user-edited text to `eval()`, `new Function()`, unguarded `<script>` injection, or dynamic ES module evaluation.

Tessera UI's live JSX editor (`src/docs/jsxSandbox.tsx`) enforces **strict zero-`eval` execution**:
- **Zero `eval()` calls**
- **Zero `new Function()` invocations**
- **Zero server-side code execution or remote REPL backends**
- **Zero raw HTML DOM injection (`dangerouslySetInnerHTML`)**

---

## 2. Deterministic Recursive-Descent JSX Sandbox (`evaluateSafeJsx`)

1. **Custom Lexical + Recursive-Descent Parser**:
   - Tokenizes JSX tags (`<Tag ...>...</Tag>`, self-closing `<Tag />`, fragments `<>...</>`), text nodes, and braced attribute/child expressions `{...}`.
   - Enforces depth bounds and reports precise 1-indexed `line` and `column` syntax errors when unclosed tags or malformed expressions occur.
2. **Explicit Component Allowlist (`SANDBOX_COMPONENTS`)**:
   - Only pre-imported allowlisted `@tessera-ui/components`, selected `@tessera-ui/icons` (`CheckIcon`, `SearchIcon`, `SparkIcon`, `PlusIcon`, `ArrowRightIcon`, `InfoIcon`), and safe non-executable structural HTML tags (`div`, `span`, `p`, `strong`, `em`, `ul`, `li`, `section`) may be instantiated via `React.createElement`.
   - Unlisted tags (e.g., `<script>`, `<iframe>`, `<img>`, `<svg>`, custom globals, or unapproved identifiers) fail closed with an explicit error naming the disallowed tag.
3. **Safe Attribute Value Parser & Prototype Pollution Guard**:
   - Blocked prop names: `dangerouslySetInnerHTML`, `__proto__`, `constructor`, `prototype` (`BLOCKED_PROPS` set).
   - Braced attribute values `{...}` support declarative literals only: booleans, numbers, quoted strings, arrays/plain objects of literals, nested JSX elements (e.g., `icon={<CheckIcon />}`), and simple identifier/no-op handler stubs (`() => {}`). Arbitrary function calls or member execution are rejected cleanly.
4. **Error Isolation**:
   - Runtime React exceptions thrown inside edited JSX trees are trapped by `PreviewErrorBoundary` (`getDerivedStateFromError`), keeping documentation navigation and controls responsive.

---

## 3. Documented Sandbox Limitations (Honest Scope)

- Arbitrary JavaScript statements (`import`, `fetch`, `window.*`, imperative `useState` hooks inline in the textarea, arbitrary callback closures with side effects, or complex arithmetic expressions) are intentionally unsupported inside the editable JSX panel.
- Components requiring interactive hooks or non-trivial typed datasets (`DataTable`, `KanbanBoard`, `FileManager`) expose curated preset configurations via `PREVIEW_REGISTRY` and concise declarative JSX code views cleanly backed by `Alert`/`Badge` summaries when edited as text.
