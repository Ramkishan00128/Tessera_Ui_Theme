import { Component, createElement, Fragment, type ReactNode } from 'react';
import * as Components from '@tessera-ui/components';
import * as Icons from '@tessera-ui/icons';

/**
 * Explicitly allowlisted Tessera UI components and safe HTML primitives
 * usable inside the client-side JSX playground sandbox.
 * Zero eval(), zero new Function(), zero dynamic imports, zero arbitrary DOM injection.
 */
export const SANDBOX_COMPONENTS: Record<string, unknown> = {
  Button: Components.Button,
  IconButton: Components.IconButton,
  Badge: Components.Badge,
  Avatar: Components.Avatar,
  AvatarFallback: Components.AvatarFallback,
  AvatarGroup: Components.AvatarGroup,
  Separator: Components.Separator,
  Skeleton: Components.Skeleton,
  SkeletonText: Components.SkeletonText,
  SkeletonCircle: Components.SkeletonCircle,
  SkeletonCard: Components.SkeletonCard,
  Spinner: Components.Spinner,
  Progress: Components.Progress,
  Card: Components.Card,
  CardHeader: Components.CardHeader,
  CardTitle: Components.CardTitle,
  CardDescription: Components.CardDescription,
  CardContent: Components.CardContent,
  CardFooter: Components.CardFooter,
  Text: Components.Text,
  Heading: Components.Heading,
  Code: Components.Code,
  Numeric: Components.Numeric,
  Kbd: Components.Kbd,
  Blockquote: Components.Blockquote,
  Stack: Components.Stack,
  HStack: Components.HStack,
  VStack: Components.VStack,
  Box: Components.Box,
  Container: Components.Container,
  Grid: Components.Grid,
  GridItem: Components.GridItem,
  Flex: Components.Flex,
  Spacer: Components.Spacer,
  Input: Components.Input,
  Textarea: Components.Textarea,
  Label: Components.Label,
  Checkbox: Components.Checkbox,
  Switch: Components.Switch,
  SearchInput: Components.SearchInput,
  PasswordInput: Components.PasswordInput,
  Slider: Components.Slider,
  Tabs: Components.Tabs,
  TabsList: Components.TabsList,
  TabsTrigger: Components.TabsTrigger,
  TabsContent: Components.TabsContent,
  Alert: Components.Alert,
  AlertTitle: Components.AlertTitle,
  AlertDescription: Components.AlertDescription,
  EmptyState: Components.EmptyState,
  LoadingState: Components.LoadingState,
  ErrorState: Components.ErrorState,
  Accordion: Components.Accordion,
  AccordionItem: Components.AccordionItem,
  AccordionTrigger: Components.AccordionTrigger,
  AccordionContent: Components.AccordionContent,
  SpotlightCard: Components.SpotlightCard,
  MagneticButton: Components.MagneticButton,
  AnimatedGradientBorder: Components.AnimatedGradientBorder,
  InteractiveGlassPanel: Components.InteractiveGlassPanel,
  AnimatedText: Components.AnimatedText,
  MetricCard: Components.MetricCard,
  Sparkline: Components.Sparkline,
  BarChart: Components.BarChart,
  LineChart: Components.LineChart,
  AreaChart: Components.AreaChart,
  PieChart: Components.PieChart,
  DonutChart: Components.DonutChart,
  // Icons
  CheckIcon: Icons.CheckIcon,
  SearchIcon: Icons.SearchIcon,
  SparkIcon: Icons.SparkIcon,
  SparklesIcon: Icons.SparkIcon,
  PlusIcon: Icons.PlusIcon,
  ArrowRightIcon: Icons.ArrowRightIcon,
  InfoIcon: Icons.InfoIcon,
  BellIcon: Icons.InfoIcon,
  // Safe structural HTML elements
  div: 'div',
  span: 'span',
  p: 'p',
  strong: 'strong',
  em: 'em',
  ul: 'ul',
  li: 'li',
  section: 'section',
};

const BLOCKED_PROPS = new Set([
  'dangerouslySetInnerHTML',
  'innerHTML',
  'outerHTML',
  'srcdoc',
  'srcDoc',
  '__proto__',
  'constructor',
  'prototype',
]);

const URL_ATTRS = new Set(['href', 'src', 'action', 'formAction', 'xlinkHref', 'poster', 'cite']);

const MAX_SOURCE_LENGTH = 20_000;
const MAX_AST_DEPTH = 32;
const MAX_JSX_NODES = 250;

function decodeNumericHtmlEntities(raw: string): string {
  return raw
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#([0-9]+);?/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    });
}

function isUnsafeUri(value: unknown): boolean {
  if (typeof value !== 'string') return true;
  const decoded = decodeNumericHtmlEntities(value)
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0020\u007F]+/g, '')
    .toLowerCase();
  return (
    decoded.startsWith('javascript:') ||
    decoded.startsWith('vbscript:') ||
    decoded.startsWith('data:text/html') ||
    decoded.startsWith('data:application/xhtml') ||
    decoded.startsWith('data:image/svg+xml')
  );
}

function isSafeStyleScalar(value: unknown): boolean {
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'string') return false;
  // eslint-disable-next-line no-control-regex
  const normalized = value.replace(/[\u0000-\u001F\u007F]/g, '').toLowerCase();
  return (
    !normalized.includes('url(') &&
    !normalized.includes('expression(') &&
    !normalized.includes('javascript:') &&
    !normalized.includes('vbscript:') &&
    !normalized.includes('-moz-binding') &&
    !normalized.includes('behavior:') &&
    !normalized.includes('@import')
  );
}

function assertSafePropKey(key: string): void {
  if (BLOCKED_PROPS.has(key) || Object.hasOwn(Object.prototype, key)) {
    throw new Error(`Disallowed property key "${key}"`);
  }
}

export interface JsxEvalResult {
  ok: true;
  element: ReactNode;
}

export interface JsxEvalError {
  ok: false;
  message: string;
  line: number;
  column: number;
}

export type JsxParseOutcome = JsxEvalResult | JsxEvalError;

class ParserState {
  source: string;
  pos = 0;
  depth = 0;
  nodeCount = 0;

  constructor(source: string) {
    this.source = source;
  }

  enterDepth(kind: string): void {
    this.depth += 1;
    if (this.depth > MAX_AST_DEPTH) {
      this.fail(`Maximum JSX nesting depth (${MAX_AST_DEPTH}) exceeded inside ${kind}.`);
    }
  }

  exitDepth(): void {
    this.depth = Math.max(0, this.depth - 1);
  }

  getLocation(offset = this.pos): { line: number; column: number } {
    const slice = this.source.slice(0, offset);
    const lines = slice.split('\n');
    return {
      line: lines.length,
      column: lines[lines.length - 1]!.length + 1,
    };
  }

  fail(message: string, offset = this.pos): never {
    const loc = this.getLocation(offset);
    const err = new Error(message) as Error & { line: number; column: number };
    err.line = loc.line;
    err.column = loc.column;
    throw err;
  }

  eof(): boolean {
    return this.pos >= this.source.length;
  }

  peek(n = 0): string {
    return this.source[this.pos + n] ?? '';
  }

  startsWith(str: string): boolean {
    return this.source.startsWith(str, this.pos);
  }

  skipWhitespaceAndComments() {
    while (!this.eof()) {
      const ch = this.peek();
      if (/\s/.test(ch)) {
        this.pos += 1;
        continue;
      }
      if (this.startsWith('//')) {
        while (!this.eof() && this.peek() !== '\n') this.pos += 1;
        continue;
      }
      if (this.startsWith('/*')) {
        const end = this.source.indexOf('*/', this.pos + 2);
        if (end === -1) this.fail('Unterminated block comment');
        this.pos = end + 2;
        continue;
      }
      break;
    }
  }

  readIdentifier(): string {
    const start = this.pos;
    if (!/[A-Za-z_$]/.test(this.peek())) {
      this.fail(`Expected identifier, found "${this.peek() || 'EOF'}"`);
    }
    this.pos += 1;
    while (!this.eof() && /[A-Za-z0-9_$-]/.test(this.peek())) {
      this.pos += 1;
    }
    return this.source.slice(start, this.pos);
  }

  readString(quote: string): string {
    this.pos += 1; // opening quote
    let out = '';
    while (!this.eof() && this.peek() !== quote) {
      if (this.peek() === '\\') {
        this.pos += 1;
        const esc = this.peek();
        if (esc === 'n') out += '\n';
        else if (esc === 't') out += '\t';
        else out += esc;
        this.pos += 1;
      } else {
        out += this.peek();
        this.pos += 1;
      }
    }
    if (this.peek() !== quote) {
      this.fail(`Unterminated string literal (${quote})`);
    }
    this.pos += 1; // closing quote
    return out;
  }

  readLiteralValue(): unknown {
    this.skipWhitespaceAndComments();
    const ch = this.peek();

    if (ch === '"' || ch === "'") {
      return this.readString(ch);
    }

    if (ch === '<') {
      return this.parseJsxNode();
    }

    if (ch === '[') {
      this.enterDepth('array');
      try {
        this.pos += 1;
        const arr: unknown[] = [];
        this.skipWhitespaceAndComments();
        while (!this.eof() && this.peek() !== ']') {
          arr.push(this.readLiteralValue());
          this.skipWhitespaceAndComments();
          if (this.peek() === ',') {
            this.pos += 1;
            this.skipWhitespaceAndComments();
          } else if (this.peek() !== ']') {
            this.fail('Expected "," or "]" in array literal');
          }
        }
        if (this.peek() !== ']') this.fail('Unterminated array literal');
        this.pos += 1;
        return arr;
      } finally {
        this.exitDepth();
      }
    }

    if (ch === '{') {
      this.enterDepth('object');
      try {
        this.pos += 1;
        const obj: Record<string, unknown> = {};
        this.skipWhitespaceAndComments();
        while (!this.eof() && this.peek() !== '}') {
          const keyOffset = this.pos;
          const key =
            this.peek() === '"' || this.peek() === "'"
              ? this.readString(this.peek())
              : this.readIdentifier();
          try {
            assertSafePropKey(key);
          } catch (err) {
            this.fail(err instanceof Error ? err.message : `Disallowed key "${key}"`, keyOffset);
          }
          this.skipWhitespaceAndComments();
          if (this.peek() !== ':') this.fail(`Expected ":" after object key "${key}"`);
          this.pos += 1;
          obj[key] = this.readLiteralValue();
          this.skipWhitespaceAndComments();
          if (this.peek() === ',') {
            this.pos += 1;
            this.skipWhitespaceAndComments();
          } else if (this.peek() !== '}') {
            this.fail('Expected "," or "}" in object literal');
          }
        }
        if (this.peek() !== '}') this.fail('Unterminated object literal');
        this.pos += 1;
        return obj;
      } finally {
        this.exitDepth();
      }
    }

    if (/[-0-9]/.test(ch)) {
      const start = this.pos;
      if (this.peek() === '-') this.pos += 1;
      while (!this.eof() && /[0-9.]/.test(this.peek())) this.pos += 1;
      const raw = this.source.slice(start, this.pos);
      const num = Number(raw);
      if (Number.isNaN(num)) this.fail(`Invalid number literal "${raw}"`, start);
      return num;
    }

    if (this.startsWith('true') && !/[A-Za-z0-9_$]/.test(this.source[this.pos + 4] ?? '')) {
      this.pos += 4;
      return true;
    }
    if (this.startsWith('false') && !/[A-Za-z0-9_$]/.test(this.source[this.pos + 5] ?? '')) {
      this.pos += 5;
      return false;
    }
    if (this.startsWith('null') && !/[A-Za-z0-9_$]/.test(this.source[this.pos + 4] ?? '')) {
      this.pos += 4;
      return null;
    }
    if (this.startsWith('undefined') && !/[A-Za-z0-9_$]/.test(this.source[this.pos + 9] ?? '')) {
      this.pos += 9;
      return undefined;
    }

    // Read token to give a clear sandbox restriction message
    const token = this.readIdentifier();
    if (Object.hasOwn(SANDBOX_COMPONENTS, token)) {
      this.fail(`Pass <${token} /> inside JSX braces {...} rather than bare component reference`);
    }
    this.fail(
      `Unsupported expression "${token}". Sandbox supports static literals (strings, numbers, booleans, arrays, objects, JSX).`,
    );
  }

  readExpressionAttrValue(): unknown {
    this.pos += 1; // '{'
    this.skipWhitespaceAndComments();
    if (this.startsWith('/*')) {
      this.skipWhitespaceAndComments();
    }
    const val = this.readLiteralValue();
    this.skipWhitespaceAndComments();
    if (this.peek() !== '}') {
      this.fail(`Expected closing "}" after expression, found "${this.peek() || 'EOF'}"`);
    }
    this.pos += 1;
    return val;
  }

  validateAttributeValue(attrName: string, attrVal: unknown, attrOffset: number): void {
    if (URL_ATTRS.has(attrName) && attrVal !== undefined && attrVal !== null) {
      if (isUnsafeUri(attrVal)) {
        this.fail(`Disallowed or unsafe URI in ${attrName} attribute.`, attrOffset);
      }
    }
    if (attrName === 'style' && attrVal !== undefined && attrVal !== null) {
      if (typeof attrVal !== 'object' || Array.isArray(attrVal)) {
        this.fail('The style prop in the sandbox must be a plain style object.', attrOffset);
      }
      for (const [cssKey, cssVal] of Object.entries(attrVal as Record<string, unknown>)) {
        if (!isSafeStyleScalar(cssVal)) {
          this.fail(
            `Disallowed style value for "${cssKey}" in the playground sandbox.`,
            attrOffset,
          );
        }
      }
    }
  }

  parseJsxNode(): ReactNode {
    this.enterDepth('JSX element');
    try {
      this.nodeCount += 1;
      if (this.nodeCount > MAX_JSX_NODES) {
        this.fail(`Maximum JSX element count (${MAX_JSX_NODES}) exceeded.`);
      }

      this.skipWhitespaceAndComments();
      if (this.peek() !== '<') {
        this.fail(`Expected "<" to start JSX element, found "${this.peek() || 'EOF'}"`);
      }
      const tagOffset = this.pos;
      this.pos += 1;

      // Fragment <> ... </>
      if (this.peek() === '>') {
        this.pos += 1;
        const children = this.parseJsxChildren('');
        return createElement(Fragment, null, ...children);
      }

      const tagName = this.readIdentifier();
      if (!Object.hasOwn(SANDBOX_COMPONENTS, tagName)) {
        this.fail(
          `Unknown or unallowlisted component <${tagName}>. Only Tessera UI components and safe HTML primitives are permitted.`,
          tagOffset,
        );
      }

      const ComponentTarget = SANDBOX_COMPONENTS[tagName] as React.ElementType;
      const props: Record<string, unknown> = {};

      while (!this.eof()) {
        this.skipWhitespaceAndComments();
        if (this.startsWith('/>')) {
          this.pos += 2;
          return createElement(ComponentTarget, props);
        }
        if (this.peek() === '>') {
          this.pos += 1;
          break;
        }

        const attrOffset = this.pos;
        const attrName = this.readIdentifier();
        if (
          BLOCKED_PROPS.has(attrName) ||
          Object.hasOwn(Object.prototype, attrName) ||
          /^on[a-z]/i.test(attrName)
        ) {
          this.fail(
            /^on[a-z]/i.test(attrName)
              ? `Event handler attribute "${attrName}" is blocked in the declarative JSX sandbox.`
              : `Attribute "${attrName}" is blocked in the playground sandbox.`,
            attrOffset,
          );
        }

        this.skipWhitespaceAndComments();
        if (this.peek() === '=') {
          this.pos += 1;
          this.skipWhitespaceAndComments();
          const valChar = this.peek();
          if (valChar === '"' || valChar === "'") {
            const strVal = this.readString(valChar);
            this.validateAttributeValue(attrName, strVal, attrOffset);
            props[attrName] = strVal;
          } else if (valChar === '{') {
            const exprVal = this.readExpressionAttrValue();
            this.validateAttributeValue(attrName, exprVal, attrOffset);
            props[attrName] = exprVal;
          } else {
            this.fail(`Expected string or "{...}" for attribute "${attrName}"`);
          }
        } else {
          props[attrName] = true;
        }
      }

      const children = this.parseJsxChildren(tagName);
      return createElement(ComponentTarget, props, ...children);
    } finally {
      this.exitDepth();
    }
  }

  parseJsxChildren(closingTag: string): ReactNode[] {
    const children: ReactNode[] = [];
    while (!this.eof()) {
      if (this.startsWith('</')) {
        const closeStart = this.pos;
        this.pos += 2;
        if (closingTag === '' && this.peek() === '>') {
          this.pos += 1;
          return children;
        }
        const closeName = this.readIdentifier();
        this.skipWhitespaceAndComments();
        if (this.peek() !== '>') {
          this.fail(`Expected ">" to close </${closeName}>`);
        }
        this.pos += 1;
        if (closeName !== closingTag) {
          this.fail(
            `Mismatched closing tag </${closeName}>; expected </${closingTag}>`,
            closeStart,
          );
        }
        return children;
      }

      if (this.peek() === '<') {
        children.push(this.parseJsxNode());
        continue;
      }

      if (this.peek() === '{') {
        this.pos += 1;
        this.skipWhitespaceAndComments();
        if (this.peek() === '}') {
          this.pos += 1;
          continue;
        }
        const val = this.readLiteralValue();
        this.skipWhitespaceAndComments();
        if (this.peek() !== '}') {
          this.fail('Expected "}" closing child expression');
        }
        this.pos += 1;
        if (val !== null && val !== undefined && typeof val !== 'boolean') {
          children.push(val as ReactNode);
        }
        continue;
      }

      // Raw text node
      const start = this.pos;
      while (!this.eof() && this.peek() !== '<' && this.peek() !== '{') {
        this.pos += 1;
      }
      const rawText = this.source.slice(start, this.pos);
      const collapsed = rawText.replace(/\s+/g, ' ');
      if (collapsed.trim()) {
        children.push(collapsed);
      }
    }

    this.fail(`Unclosed JSX tag <${closingTag || ''}>`);
  }
}

export function evaluateSafeJsx(sourceCode: string): JsxParseOutcome {
  if (sourceCode.length > MAX_SOURCE_LENGTH) {
    return {
      ok: false,
      message: `JSX snippet exceeds maximum sandbox size (${MAX_SOURCE_LENGTH} characters).`,
      line: 1,
      column: 1,
    };
  }

  // Strip optional leading import lines & export default/function wrapper so users can paste snippets
  let body = sourceCode.trim();
  const lines = body.split('\n');
  const filteredLines = lines.filter((line) => !/^\s*import\s+/.test(line));
  body = filteredLines.join('\n').trim();

  // Support `return (<JSX...>);` wrapper if pasted
  const returnMatch = body.match(/return\s*\(\s*([\s\S]*)\s*\)\s*;?\s*\}?\s*$/);
  if (returnMatch && returnMatch[1] && returnMatch[1].trim().startsWith('<')) {
    body = returnMatch[1].trim();
  }

  if (!body) {
    return {
      ok: false,
      message: 'Enter a JSX expression such as <Button variant="solid">Save</Button>.',
      line: 1,
      column: 1,
    };
  }

  try {
    const parser = new ParserState(body);
    const elements: ReactNode[] = [];
    parser.skipWhitespaceAndComments();
    while (!parser.eof()) {
      elements.push(parser.parseJsxNode());
      parser.skipWhitespaceAndComments();
    }
    return {
      ok: true,
      element: elements.length === 1 ? elements[0]! : createElement(Fragment, null, ...elements),
    };
  } catch (err) {
    const e = err as Error & { line?: number; column?: number };
    return {
      ok: false,
      message: e.message || 'Invalid JSX snippet',
      line: e.line ?? 1,
      column: e.column ?? 1,
    };
  }
}

export interface TokenSegment {
  type: 'tag' | 'attr' | 'string' | 'number' | 'keyword' | 'punctuation' | 'comment' | 'plain';
  text: string;
}

export function highlightJsxLine(line: string): TokenSegment[] {
  const segments: TokenSegment[] = [];
  let i = 0;

  while (i < line.length) {
    if (line.startsWith('//', i) || line.startsWith('/*', i)) {
      segments.push({ type: 'comment', text: line.slice(i) });
      break;
    }
    const ch = line[i]!;
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < line.length && line[j] !== ch) {
        if (line[j] === '\\') j += 1;
        j += 1;
      }
      if (j < line.length) j += 1;
      segments.push({ type: 'string', text: line.slice(i, j) });
      i = j;
      continue;
    }
    if (ch === '<') {
      const m = line.slice(i).match(/^<\/?([A-Za-z][A-Za-z0-9]*)/);
      if (m) {
        const prefixLen = line[i + 1] === '/' ? 2 : 1;
        segments.push({ type: 'punctuation', text: line.slice(i, i + prefixLen) });
        segments.push({ type: 'tag', text: m[1]! });
        i += m[0].length;
        continue;
      }
    }
    if (/[0-9]/.test(ch)) {
      const m = line.slice(i).match(/^[0-9]+(\.[0-9]+)?/);
      if (m) {
        segments.push({ type: 'number', text: m[0] });
        i += m[0].length;
        continue;
      }
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const m = line.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$-]*/);
      if (m) {
        const word = m[0];
        if (
          word === 'true' ||
          word === 'false' ||
          word === 'null' ||
          word === 'import' ||
          word === 'from'
        ) {
          segments.push({ type: 'keyword', text: word });
        } else if (line[i + word.length] === '=') {
          segments.push({ type: 'attr', text: word });
        } else if (/^[A-Z]/.test(word)) {
          segments.push({ type: 'tag', text: word });
        } else {
          segments.push({ type: 'plain', text: word });
        }
        i += word.length;
        continue;
      }
    }
    if (/[{}()[\]/>=:,]/.test(ch)) {
      segments.push({ type: 'punctuation', text: ch });
      i += 1;
      continue;
    }
    let j = i + 1;
    while (j < line.length && !/["'<0-9A-Za-z_${}()[\]/>=:,]/.test(line[j]!)) {
      j += 1;
    }
    segments.push({ type: 'plain', text: line.slice(i, j) });
    i = j;
  }

  return segments;
}

interface BoundaryProps {
  resetKey: string;
  children: ReactNode;
}

interface BoundaryState {
  error: Error | null;
}

export class PreviewErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  constructor(props: BoundaryProps) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  override componentDidUpdate(prevProps: BoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  override render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="rounded-[var(--ts-radius-md)] border border-[var(--ts-status-danger-border)] bg-[var(--ts-status-danger-bg)] p-4 text-sm text-[var(--ts-status-danger-ink)]"
        >
          <div className="font-semibold">Preview Render Error</div>
          <p className="mt-1 font-mono text-xs">{this.state.error.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
