/* global console */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { parse } = require('@typescript-eslint/typescript-estree');

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGES_DIR = path.join(ROOT_DIR, 'packages');
const REGISTRY_DIR = path.join(ROOT_DIR, 'registry');
const OUT_DIR = path.join(ROOT_DIR, 'src', 'generated');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

const SUBPATH_SOURCE_MAP = {
  rhf: 'src/forms/rhf.tsx',
  button: 'src/actions/Button.tsx',
  'icon-button': 'src/actions/IconButton.tsx',
  card: 'src/surfaces/Card.tsx',
  badge: 'src/display/Badge.tsx',
  avatar: 'src/display/Avatar.tsx',
  separator: 'src/display/Separator.tsx',
  skeleton: 'src/display/Skeleton.tsx',
  spinner: 'src/feedback/Spinner.tsx',
  progress: 'src/feedback/Progress.tsx',
  layout: 'src/layout/Stack.tsx',
  accordion: 'src/layout/Accordion.tsx',
  typography: 'src/typography/Text.tsx',
  input: 'src/forms/Input.tsx',
  textarea: 'src/forms/Textarea.tsx',
  checkbox: 'src/forms/Checkbox.tsx',
  'radio-group': 'src/forms/RadioGroup.tsx',
  switch: 'src/forms/Switch.tsx',
  select: 'src/forms/Select.tsx',
  combobox: 'src/forms/Combobox.tsx',
  slider: 'src/forms/Slider.tsx',
  'date-picker': 'src/forms/DatePicker.tsx',
  'form-field': 'src/forms/FormField.tsx',
  tabs: 'src/navigation/Tabs.tsx',
  navigation: 'src/navigation/NavigationMenu.tsx',
  dialog: 'src/overlays/Dialog.tsx',
  'alert-dialog': 'src/overlays/AlertDialog.tsx',
  drawer: 'src/overlays/Drawer.tsx',
  popover: 'src/overlays/Popover.tsx',
  tooltip: 'src/overlays/Tooltip.tsx',
  toast: 'src/feedback/Toast.tsx',
  alert: 'src/feedback/Alert.tsx',
  'data-table': 'src/data/DataTable.tsx',
  'spotlight-card': 'src/signature/SpotlightCard.tsx',
  data: 'src/data/index.ts',
  interactions: 'src/interactions/index.ts',
  charts: 'src/charts/index.ts',
  signature: 'src/signature/index.ts',
  inventory: 'src/inventory.ts',
  framer: 'src/framer.tsx',
  gsap: 'src/gsap.tsx',
};

function getSourceEntryForExport(pkgDir, exportKey, exportTarget) {
  const targetPath =
    typeof exportTarget === 'string'
      ? exportTarget
      : (exportTarget?.import ?? exportTarget?.default ?? exportTarget?.types);

  if (!targetPath || targetPath.endsWith('.css') || targetPath.endsWith('.json')) {
    return null;
  }

  const baseName = path.basename(targetPath).replace(/\.(d\.m?ts|m?js)$/, '');
  const candidatePaths = [];

  if (exportKey === '.') {
    candidatePaths.push(
      path.join(pkgDir, 'src', 'index.ts'),
      path.join(pkgDir, 'src', 'index.tsx'),
      path.join(pkgDir, 'src', `${baseName}.ts`),
      path.join(pkgDir, 'src', `${baseName}.tsx`),
    );
  } else {
    const cleanSub = exportKey.replace(/^\.\//, '');
    if (SUBPATH_SOURCE_MAP[cleanSub]) {
      candidatePaths.push(path.join(pkgDir, SUBPATH_SOURCE_MAP[cleanSub]));
    }
    candidatePaths.push(
      path.join(pkgDir, 'src', `${cleanSub}.ts`),
      path.join(pkgDir, 'src', `${cleanSub}.tsx`),
      path.join(pkgDir, 'src', cleanSub, 'index.ts'),
      path.join(pkgDir, 'src', cleanSub, 'index.tsx'),
    );
  }

  if (typeof exportTarget === 'object' && exportTarget?.types) {
    candidatePaths.push(path.join(pkgDir, exportTarget.types));
  }

  for (const candidate of candidatePaths) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function sliceText(source, node) {
  if (!node?.range) return '';
  return source.slice(node.range[0], node.range[1]).replace(/\s+/g, ' ').trim();
}

function findLeadingJsDoc(comments, node) {
  if (!comments || !node?.loc) return '';
  const startLine = node.loc.start.line;
  for (let i = comments.length - 1; i >= 0; i--) {
    const c = comments[i];
    if (c.type !== 'Block' || !c.value.startsWith('*')) continue;
    const endLine = c.loc.end.line;
    if (endLine <= startLine && startLine - endLine <= 2) {
      return c.value
        .split('\n')
        .map((line) => line.replace(/^\s*\*\s?/, '').trim())
        .filter((line) => line && !line.startsWith('@'))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
    }
  }
  return '';
}

function resolveImportPath(fromFile, specifier) {
  if (!specifier.startsWith('.')) return null;
  const dir = path.dirname(fromFile);
  const direct = path.resolve(dir, specifier);
  const candidates = [
    direct,
    `${direct}.ts`,
    `${direct}.tsx`,
    `${direct}.d.mts`,
    path.join(direct, 'index.ts'),
    path.join(direct, 'index.tsx'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) {
      return c;
    }
  }
  return null;
}

function extractDefaultsFromPattern(pattern, source) {
  const defaults = new Map();
  if (!pattern || pattern.type !== 'ObjectPattern') return defaults;
  for (const prop of pattern.properties ?? []) {
    if (prop.type === 'Property' && prop.value?.type === 'AssignmentPattern') {
      const propName =
        prop.key?.type === 'Identifier' ? prop.key.name : sliceText(source, prop.key);
      const initText = sliceText(source, prop.value.right);
      if (propName && initText.length <= 64) {
        defaults.set(propName, initText);
      }
    }
  }
  return defaults;
}

function extractPropsFromMembers(members, source, comments, defaults = new Map()) {
  const props = [];
  for (const member of members ?? []) {
    if (member.type !== 'TSPropertySignature' && member.type !== 'TSMethodSignature') continue;
    const name =
      member.key?.type === 'Identifier'
        ? member.key.name
        : sliceText(source, member.key).replace(/^['"]|['"]$/g, '');
    if (!name) continue;
    const typeStr = member.typeAnnotation?.typeAnnotation
      ? sliceText(source, member.typeAnnotation.typeAnnotation)
      : member.type === 'TSMethodSignature'
        ? `(${(member.params ?? []).map((p) => sliceText(source, p)).join(', ')}) => ${
            member.returnType ? sliceText(source, member.returnType.typeAnnotation) : 'void'
          }`
        : 'unknown';
    props.push({
      name,
      type: typeStr,
      required: !member.optional,
      ...(defaults.has(name) ? { defaultValue: defaults.get(name) } : {}),
      description: findLeadingJsDoc(comments, member),
    });
  }
  return props;
}

function extractPropsFromTypeNode(
  typeNode,
  source,
  comments,
  defaults,
  localTypes,
  seen = new Set(),
) {
  if (!typeNode) return [];
  if (typeNode.type === 'TSTypeLiteral') {
    return extractPropsFromMembers(typeNode.members, source, comments, defaults);
  }
  if (typeNode.type === 'TSIntersectionType') {
    const combined = [];
    const seenProps = new Set();
    for (const t of typeNode.types ?? []) {
      for (const p of extractPropsFromTypeNode(t, source, comments, defaults, localTypes, seen)) {
        if (!seenProps.has(p.name)) {
          seenProps.add(p.name);
          combined.push(p);
        }
      }
    }
    return combined;
  }
  if (typeNode.type === 'TSTypeReference' && typeNode.typeName?.type === 'Identifier') {
    const refName = typeNode.typeName.name;
    if (!seen.has(refName) && localTypes.has(refName)) {
      seen.add(refName);
      const decl = localTypes.get(refName);
      if (decl.kind === 'interface') {
        return extractPropsFromMembers(decl.members, decl.source, decl.comments, defaults);
      }
      if (decl.kind === 'type') {
        return extractPropsFromTypeNode(
          decl.typeAnnotation,
          decl.source,
          decl.comments,
          defaults,
          localTypes,
          seen,
        );
      }
    }
  }
  return [];
}

function parseModuleAst(filePath, parsedCache) {
  if (parsedCache.has(filePath)) return parsedCache.get(filePath);
  const source = fs.readFileSync(filePath, 'utf8');
  const ast = parse(source, {
    jsx: filePath.endsWith('.tsx') || filePath.endsWith('.jsx'),
    loc: true,
    range: true,
    comment: true,
  });
  const comments = ast.comments ?? [];

  const localDecls = new Map();
  const localTypes = new Map();
  const defaultsByName = new Map();
  const exported = new Map(); // name -> record
  const reexportAll = []; // resolved paths
  const reexportNamed = []; // { localName, exportedName, targetPath }

  function registerDeclaration(stmt, isExported) {
    const doc = findLeadingJsDoc(comments, stmt);

    if (stmt.type === 'TSInterfaceDeclaration' && stmt.id?.name) {
      const name = stmt.id.name;
      const extText = stmt.extends?.length
        ? ` extends ${stmt.extends.map((e) => sliceText(source, e)).join(', ')}`
        : '';
      const info = {
        kind: 'interface',
        members: stmt.body?.body ?? [],
        source,
        comments,
        signature: `interface ${name}${extText} { ${stmt.body?.body?.length ?? 0} members }`,
        description: doc,
      };
      localTypes.set(name, info);
      if (isExported) {
        exported.set(name, { name, ...info, filePath });
      }
      return;
    }

    if (stmt.type === 'TSTypeAliasDeclaration' && stmt.id?.name) {
      const name = stmt.id.name;
      const typeStr = sliceText(source, stmt.typeAnnotation);
      const info = {
        kind: 'type',
        typeAnnotation: stmt.typeAnnotation,
        source,
        comments,
        signature: `type ${name} = ${typeStr.length > 220 ? `${typeStr.slice(0, 217)}...` : typeStr}`,
        description: doc,
      };
      localTypes.set(name, info);
      if (isExported) {
        exported.set(name, { name, ...info, filePath });
      }
      return;
    }

    if (stmt.type === 'TSEnumDeclaration' && stmt.id?.name) {
      const name = stmt.id.name;
      const info = {
        kind: 'enum',
        signature: `enum ${name} { ${(stmt.members ?? []).map((m) => sliceText(source, m.id)).join(', ')} }`,
        description: doc,
        filePath,
      };
      localDecls.set(name, info);
      if (isExported) exported.set(name, { name, ...info });
      return;
    }

    if (stmt.type === 'ClassDeclaration' && stmt.id?.name) {
      const name = stmt.id.name;
      const info = {
        kind: 'class',
        signature: `class ${name}`,
        description: doc,
        filePath,
      };
      localDecls.set(name, info);
      if (isExported) exported.set(name, { name, ...info });
      return;
    }

    if (stmt.type === 'FunctionDeclaration' && stmt.id?.name) {
      const name = stmt.id.name;
      const params = stmt.params ?? [];
      const defaults = extractDefaultsFromPattern(params[0], source);
      if (defaults.size > 0) defaultsByName.set(name, defaults);
      const paramsSig = params
        .map((p) => sliceText(source, p.typeAnnotation?.typeAnnotation ? p : p))
        .join(', ');
      const param0Type = params[0]?.typeAnnotation?.typeAnnotation ?? null;
      const retText = stmt.returnType ? sliceText(source, stmt.returnType.typeAnnotation) : '';
      const kind = /^use[A-Z]/.test(name) ? 'hook' : /^[A-Z]/.test(name) ? 'component' : 'function';
      const sig = `${name}(${paramsSig.length > 180 ? `${paramsSig.slice(0, 177)}...` : paramsSig})${retText ? `: ${retText}` : ''}`;
      const info = {
        kind,
        signature: sig,
        description: doc,
        param0Type,
        defaults,
        source,
        comments,
        filePath,
      };
      localDecls.set(name, info);
      if (isExported) exported.set(name, { name, ...info });
      return;
    }

    if (stmt.type === 'VariableDeclaration') {
      for (const decl of stmt.declarations ?? []) {
        if (decl.id?.type !== 'Identifier') continue;
        const name = decl.id.name;
        const typeAnn = decl.id.typeAnnotation?.typeAnnotation
          ? sliceText(source, decl.id.typeAnnotation.typeAnnotation)
          : '';
        let kind = 'const';
        let defaults = new Map();
        let param0Type = null;
        let signature = `${name}${typeAnn ? `: ${typeAnn}` : ''}`;

        const init = decl.init;
        if (init) {
          let fnNode = null;
          if (init.type === 'ArrowFunctionExpression' || init.type === 'FunctionExpression') {
            fnNode = init;
          } else if (init.type === 'CallExpression') {
            const calleeText = sliceText(source, init.callee);
            if (/forwardRef|memo/.test(calleeText)) {
              kind = 'component';
              const arg0 = init.arguments?.[0];
              if (
                arg0 &&
                (arg0.type === 'ArrowFunctionExpression' || arg0.type === 'FunctionExpression')
              ) {
                fnNode = arg0;
              }
            } else if (
              /createContext|createPrimitiveContext/.test(calleeText) &&
              /^[A-Z]/.test(name)
            ) {
              kind = 'component';
            }
          }

          if (fnNode) {
            if (/^use[A-Z]/.test(name)) kind = 'hook';
            else if (/^[A-Z]/.test(name)) kind = 'component';
            else kind = 'function';
            defaults = extractDefaultsFromPattern(fnNode.params?.[0], source);
            if (defaults.size > 0) defaultsByName.set(name, defaults);
            param0Type = fnNode.params?.[0]?.typeAnnotation?.typeAnnotation ?? null;
            const pText = (fnNode.params ?? []).map((p) => sliceText(source, p)).join(', ');
            signature = `${name}(${pText.length > 160 ? `${pText.slice(0, 157)}...` : pText})`;
          }
        }

        if (kind === 'const' && /^[A-Z]/.test(name) && !/^[A-Z0-9_]+$/.test(name)) {
          // Compound subcomponents e.g. const Dialog = ... or Object.assign
          if (filePath.endsWith('.tsx')) kind = 'component';
        }

        const info = {
          kind,
          signature: signature.length > 240 ? `${signature.slice(0, 237)}...` : signature,
          description: doc,
          param0Type,
          defaults,
          source,
          comments,
          filePath,
        };
        localDecls.set(name, info);
        if (isExported) exported.set(name, { name, ...info });
      }
    }
  }

  for (const stmt of ast.body ?? []) {
    if (stmt.type === 'ExportNamedDeclaration') {
      if (stmt.declaration) {
        registerDeclaration(stmt.declaration, true);
      } else if (stmt.source?.value) {
        const targetPath = resolveImportPath(filePath, stmt.source.value);
        if (targetPath) {
          for (const spec of stmt.specifiers ?? []) {
            const localName = spec.local?.name;
            const exportedName = spec.exported?.name ?? localName;
            if (localName && exportedName) {
              reexportNamed.push({ localName, exportedName, targetPath });
            }
          }
        }
      } else {
        for (const spec of stmt.specifiers ?? []) {
          const localName = spec.local?.name;
          const exportedName = spec.exported?.name ?? localName;
          const rec = localDecls.get(localName) ?? localTypes.get(localName);
          if (rec) {
            exported.set(exportedName, { name: exportedName, ...rec, filePath });
          } else if (exportedName) {
            exported.set(exportedName, {
              name: exportedName,
              kind: /^[A-Z]/.test(exportedName) ? 'component' : 'const',
              signature: exportedName,
              description: '',
              filePath,
            });
          }
        }
      }
    } else if (stmt.type === 'ExportAllDeclaration' && stmt.source?.value) {
      const targetPath = resolveImportPath(filePath, stmt.source.value);
      if (targetPath) reexportAll.push(targetPath);
    } else {
      registerDeclaration(stmt, false);
    }
  }

  const parsed = {
    filePath,
    exported,
    localTypes,
    defaultsByName,
    reexportAll,
    reexportNamed,
  };
  parsedCache.set(filePath, parsed);
  return parsed;
}

function collectModuleExportsRecursive(
  entryPath,
  parsedCache,
  resolvedCache,
  activeStack = new Set(),
) {
  if (resolvedCache.has(entryPath)) return resolvedCache.get(entryPath);
  if (activeStack.has(entryPath)) {
    return { symbols: new Map(), localTypes: new Map(), defaultsByName: new Map() };
  }
  activeStack.add(entryPath);

  const mod = parseModuleAst(entryPath, parsedCache);
  const symbols = new Map(mod.exported);
  const localTypes = new Map(mod.localTypes);
  const defaultsByName = new Map(mod.defaultsByName);

  for (const target of mod.reexportAll) {
    const child = collectModuleExportsRecursive(target, parsedCache, resolvedCache, activeStack);
    for (const [k, v] of child.symbols.entries()) {
      if (!symbols.has(k)) symbols.set(k, v);
    }
    for (const [k, v] of child.localTypes.entries()) {
      if (!localTypes.has(k)) localTypes.set(k, v);
    }
    for (const [k, v] of child.defaultsByName.entries()) {
      if (!defaultsByName.has(k)) defaultsByName.set(k, v);
    }
  }

  for (const re of mod.reexportNamed) {
    const child = collectModuleExportsRecursive(
      re.targetPath,
      parsedCache,
      resolvedCache,
      activeStack,
    );
    for (const [k, v] of child.localTypes.entries()) {
      if (!localTypes.has(k)) localTypes.set(k, v);
    }
    for (const [k, v] of child.defaultsByName.entries()) {
      if (!defaultsByName.has(k)) defaultsByName.set(k, v);
    }
    const targetSym = child.symbols.get(re.localName);
    if (targetSym) {
      symbols.set(re.exportedName, { ...targetSym, name: re.exportedName });
    } else {
      const targetType = child.localTypes.get(re.localName);
      if (targetType) {
        symbols.set(re.exportedName, { name: re.exportedName, ...targetType });
      }
    }
  }

  activeStack.delete(entryPath);
  const result = { symbols, localTypes, defaultsByName };
  resolvedCache.set(entryPath, result);
  return result;
}

function collectPackageApi(pkgDir, parsedCache, resolvedCache) {
  const pkgJsonPath = path.join(pkgDir, 'package.json');
  const pkgJson = readJson(pkgJsonPath);
  const pkgName = pkgJson.name;
  const exportsField = pkgJson.exports ?? {};

  const entryFiles = [];
  const subpathByFile = new Map();

  for (const [subpathKey, exportTarget] of Object.entries(exportsField)) {
    const srcEntry = getSourceEntryForExport(pkgDir, subpathKey, exportTarget);
    if (srcEntry) {
      if (!entryFiles.includes(srcEntry)) entryFiles.push(srcEntry);
      if (!subpathByFile.has(srcEntry)) subpathByFile.set(srcEntry, []);
      subpathByFile
        .get(srcEntry)
        .push(subpathKey === '.' ? pkgName : `${pkgName}/${subpathKey.slice(2)}`);
    }
  }

  const symbolsByName = new Map();
  const combinedLocalTypes = new Map();
  const combinedDefaults = new Map();

  for (const entryPath of entryFiles) {
    const { symbols, localTypes, defaultsByName } = collectModuleExportsRecursive(
      entryPath,
      parsedCache,
      resolvedCache,
    );
    for (const [k, v] of localTypes.entries()) {
      if (!combinedLocalTypes.has(k)) combinedLocalTypes.set(k, v);
    }
    for (const [k, v] of defaultsByName.entries()) {
      if (!combinedDefaults.has(k)) combinedDefaults.set(k, v);
    }

    const entrySubpaths = subpathByFile.get(entryPath) ?? [pkgName];
    for (const [symName, sym] of symbols.entries()) {
      if (symbolsByName.has(symName)) {
        const existing = symbolsByName.get(symName);
        for (const sp of entrySubpaths) {
          if (!existing.subpaths.includes(sp)) existing.subpaths.push(sp);
        }
      } else {
        symbolsByName.set(symName, {
          ...sym,
          packageName: pkgName,
          subpaths: [...entrySubpaths],
        });
      }
    }
  }

  const finalizedSymbols = [];
  for (const sym of symbolsByName.values()) {
    let props = [];
    const defaults = sym.defaults ?? combinedDefaults.get(sym.name) ?? new Map();

    if (sym.kind === 'interface' && /Props$/.test(sym.name)) {
      const baseName = sym.name.replace(/Props$/, '');
      const baseDefaults = combinedDefaults.get(baseName) ?? new Map();
      props = extractPropsFromMembers(sym.members, sym.source, sym.comments, baseDefaults);
    } else if (sym.kind === 'type' && /Props$/.test(sym.name)) {
      const baseName = sym.name.replace(/Props$/, '');
      const baseDefaults = combinedDefaults.get(baseName) ?? new Map();
      props = extractPropsFromTypeNode(
        sym.typeAnnotation,
        sym.source,
        sym.comments,
        baseDefaults,
        combinedLocalTypes,
      );
    } else if (sym.kind === 'component') {
      if (sym.param0Type) {
        props = extractPropsFromTypeNode(
          sym.param0Type,
          sym.source,
          sym.comments,
          defaults,
          combinedLocalTypes,
        );
      }
      if (props.length === 0) {
        const matchingProps =
          symbolsByName.get(`${sym.name}Props`) ?? combinedLocalTypes.get(`${sym.name}Props`);
        if (matchingProps?.kind === 'interface') {
          props = extractPropsFromMembers(
            matchingProps.members,
            matchingProps.source,
            matchingProps.comments,
            defaults,
          );
        } else if (matchingProps?.kind === 'type') {
          props = extractPropsFromTypeNode(
            matchingProps.typeAnnotation,
            matchingProps.source,
            matchingProps.comments,
            defaults,
            combinedLocalTypes,
          );
        }
      }
    }

    finalizedSymbols.push({
      name: sym.name,
      packageName: pkgName,
      kind: sym.kind,
      subpaths: sym.subpaths,
      signature: sym.signature,
      description: sym.description ?? '',
      props,
    });
  }

  finalizedSymbols.sort((a, b) => a.name.localeCompare(b.name));

  return {
    name: pkgName,
    dirName: path.basename(pkgDir),
    version: pkgJson.version,
    description: pkgJson.description ?? '',
    exportSubpaths: Object.keys(exportsField).filter((k) => k !== './package.json'),
    peerDependencies: Object.keys(pkgJson.peerDependencies ?? {}),
    optionalPeerDependencies: Object.entries(pkgJson.peerDependenciesMeta ?? {})
      .filter(([, meta]) => meta?.optional)
      .map(([dep]) => dep),
    dependencies: Object.keys(pkgJson.dependencies ?? {}),
    symbolCount: finalizedSymbols.length,
    symbols: finalizedSymbols,
  };
}

function toJsCodeExample(tsxCode) {
  return tsxCode
    .replace(/\bimport\s+type\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];?\n?/g, '')
    .replace(/:\s*(?:string|number|boolean|ReactNode|ChangeEvent<[^>]+>|FormEvent)\b/g, '')
    .replace(/\s+as\s+const\b/g, '');
}

function getPreviewableSet() {
  const previewFile = path.join(ROOT_DIR, 'src', 'docs', 'previewRegistry.tsx');
  if (!fs.existsSync(previewFile)) return new Set();
  const src = fs.readFileSync(previewFile, 'utf8');
  const ids = new Set();
  const regex = /^ {2}(?:['"]([a-z0-9-]+)['"]|([a-z][a-zA-Z0-9]*)):\s*\{/gm;
  let match;
  while ((match = regex.exec(src)) !== null) {
    ids.add(match[1] ?? match[2]);
  }
  return ids;
}

function findPackageForItem(item, manifest, apiBySymbolName) {
  if (item.category === 'themes' || item.id === 'tessera-styles') return '@tessera-ui/themes';
  if (item.id === 'motion') return '@tessera-ui/motion';
  if (item.id === 'primitives') return '@tessera-ui/primitives';
  if (item.id === 'hooks') return '@tessera-ui/hooks';
  if (item.id === 'utils') return '@tessera-ui/utils';
  if (item.id === 'icons') return '@tessera-ui/icons';

  for (const exp of manifest?.exports ?? []) {
    const match = apiBySymbolName.get(exp);
    if (match) return match.packageName;
  }
  return '@tessera-ui/components';
}

function buildImportStatement(item, manifest, pkgName, symbolLookup) {
  if (item.id === 'tessera-styles') {
    return `import '@tessera-ui/tokens/css';\nimport '@tessera-ui/components/styles.css';`;
  }
  if (item.category === 'themes') {
    return `import '@tessera-ui/themes/${item.id}.css';`;
  }
  const runtimeExports = (manifest?.exports ?? []).filter(
    (e) =>
      !/(Props|State|Value|Config|Options|Data|Item|Column|Node|Mark|Severity|Tone|Variant|Size)$/.test(
        e,
      ),
  );
  const picked = runtimeExports.slice(0, 4);
  if (picked.length > 0) {
    const firstSym = symbolLookup.get(picked[0]);
    const preferredSubpath =
      firstSym?.subpaths.find(
        (s) => s !== pkgName && !s.endsWith('/data') && !s.endsWith('/signature'),
      ) ?? pkgName;
    return `import { ${picked.join(', ')} } from '${preferredSubpath}';`;
  }
  return `import * from '${pkgName}';`;
}

function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const parsedCache = new Map();
  const resolvedCache = new Map();

  const packageDirs = fs
    .readdirSync(PACKAGES_DIR, { withFileTypes: true })
    .filter(
      (d) => d.isDirectory() && fs.existsSync(path.join(PACKAGES_DIR, d.name, 'package.json')),
    )
    .map((d) => path.join(PACKAGES_DIR, d.name))
    .sort();

  const packagesApi = packageDirs.map((dir) => collectPackageApi(dir, parsedCache, resolvedCache));

  const apiBySymbolName = new Map();
  const fallbackPropsMap = new Map();
  for (const pkg of packagesApi) {
    for (const sym of pkg.symbols) {
      if (!apiBySymbolName.has(sym.name)) {
        apiBySymbolName.set(sym.name, sym);
      }
      if (sym.props?.length > 0 && !fallbackPropsMap.has(sym.name)) {
        fallbackPropsMap.set(sym.name, sym.props);
      }
    }
  }

  // Reconcile wrapper components across packages (e.g., components wrapping @tessera-ui/primitives props)
  for (const pkg of packagesApi) {
    for (const sym of pkg.symbols) {
      if (sym.kind === 'component' && sym.props.length === 0) {
        const directProps =
          fallbackPropsMap.get(`${sym.name}Props`) ?? fallbackPropsMap.get(sym.name);
        if (directProps && directProps.length > 0) {
          sym.props = directProps;
        }
      }
    }
  }

  const registryIndex = readJson(path.join(REGISTRY_DIR, 'index.json'));
  const previewableIds = getPreviewableSet();

  const registryDocs = [];
  const completenessCounts = { complete: 0, partial: 0, incomplete: 0 };

  for (const item of registryIndex.items) {
    const verInfo = item.versions[item.latestVersion];
    const manifestPath = verInfo ? path.join(REGISTRY_DIR, verInfo.manifestPath) : null;
    const manifest = manifestPath && fs.existsSync(manifestPath) ? readJson(manifestPath) : null;

    const packageName = findPackageForItem(item, manifest, apiBySymbolName);
    const manifestExports = manifest?.exports ?? [];
    const matchedSymbols = manifestExports.map((name) => apiBySymbolName.get(name)).filter(Boolean);

    const propBuckets = [];
    const seenPropNames = new Set();

    const primaryCandidates = [
      ...matchedSymbols.filter((s) => s.kind === 'component'),
      ...matchedSymbols.filter((s) => /Props$/.test(s.name)),
    ];

    for (const sym of primaryCandidates) {
      for (const p of sym.props ?? []) {
        if (!seenPropNames.has(p.name)) {
          seenPropNames.add(p.name);
          propBuckets.push({ ...p, sourceSymbol: sym.name });
        }
      }
    }

    const importStatement = buildImportStatement(item, manifest, packageName, apiBySymbolName);
    const manifestExamples = (manifest?.examples ?? []).map((ex) => ({
      title: ex.title,
      description: ex.description,
      tsCode: ex.code,
      jsCode: toJsCodeExample(ex.code),
      language: ex.language ?? 'tsx',
      source: 'manifest',
    }));

    const firstRuntimeExport = manifestExports.find(
      (e) => !/(Props|State|Value|Config|Options|Data)$/.test(e),
    );
    const derivedTsCode =
      item.type === 'theme' || item.id === 'tessera-styles'
        ? `${importStatement}\nimport { TesseraProvider } from '@tessera-ui/core';\n\nexport function Example() {\n  return (\n    <TesseraProvider theme="${item.id === 'tessera-styles' ? 'modern-light' : item.id}">\n      <main>Themed application content</main>\n    </TesseraProvider>\n  );\n}`
        : firstRuntimeExport
          ? `${importStatement}\n\nexport function Example() {\n  return <${firstRuntimeExport} />;\n}`
          : `${importStatement}`;

    const examples =
      manifestExamples.length > 0
        ? manifestExamples
        : [
            {
              title: 'Package Import',
              description: `Auto-derived import usage for ${item.name} from ${packageName}.`,
              tsCode: derivedTsCode,
              jsCode: toJsCodeExample(derivedTsCode),
              language: 'tsx',
              source: 'derived',
            },
          ];

    const accessibilityNotes = manifest?.accessibilityNotes ?? [];
    const subpaths = Array.from(new Set(matchedSymbols.flatMap((s) => s.subpaths ?? [])));

    const hasDescription = Boolean(item.description && item.description.trim().length > 0);
    const hasProps = propBuckets.length > 0;
    const hasManifestExamples = manifestExamples.length > 0;
    const hasAccessibilityNotes = accessibilityNotes.length > 0;
    const hasPackageExport =
      subpaths.length > 0 || item.category === 'themes' || item.id === 'tessera-styles';
    const hasInteractivePreview = previewableIds.has(item.id);

    const missingFields = [];
    if (!hasDescription) missingFields.push('description');
    if (item.type === 'ui-component' && !hasProps) missingFields.push('extractedProps');
    if (!hasManifestExamples) missingFields.push('manifestExamples');
    if (!hasAccessibilityNotes) missingFields.push('accessibilityNotes');
    if (item.type === 'ui-component' && !hasInteractivePreview) {
      missingFields.push('interactivePlaygroundPreview');
    }

    let completeness = 'complete';
    if (!hasDescription || (item.type === 'ui-component' && !hasProps && !hasManifestExamples)) {
      completeness = 'incomplete';
    } else if (missingFields.length > 0) {
      completeness = 'partial';
    }
    completenessCounts[completeness] += 1;

    const externalNpmDeps = Object.entries(item.externalDependencies ?? {}).map(
      ([pkg, ver]) => `${pkg}@${ver}`,
    );

    registryDocs.push({
      id: item.id,
      name: item.name,
      description: item.description,
      category: item.category,
      type: item.type,
      version: item.latestVersion,
      channel: item.channel,
      aliases: item.aliases ?? [],
      tags: item.tags ?? [],
      motionTier: item.motionTier ?? 'none',
      motionPreset: manifest?.motionPreset ?? null,
      packageName,
      subpaths: subpaths.length > 0 ? subpaths : [packageName],
      exports: manifestExports,
      dependencies: item.dependencies ?? [],
      externalDependencies: item.externalDependencies ?? {},
      externalNpmDeps,
      peerDependencies: manifest?.peerDependencies ?? {
        react: '>=19.0.0',
        'react-dom': '>=19.0.0',
      },
      requiredCss: manifest?.requiredCss ?? [],
      requiredTokens: manifest?.requiredTokens ?? [],
      compatibility: manifest?.compatibility ?? {
        react: '>=19.0.0',
        nextjs: '>=14.0.0',
        vite: '>=5.0.0',
        rscSafe: false,
        typescriptRequired: false,
        tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'],
      },
      props: propBuckets,
      importStatement,
      examples,
      accessibilityNotes,
      installCommands: {
        cli: {
          npm: `npx tessera-ui add ${item.id}`,
          pnpm: `pnpm dlx tessera-ui add ${item.id}`,
          yarn: `yarn dlx tessera-ui add ${item.id}`,
          bun: `bunx tessera-ui add ${item.id}`,
        },
        package: {
          npm: `npm install ${packageName}`,
          pnpm: `pnpm add ${packageName}`,
          yarn: `yarn add ${packageName}`,
          bun: `bun add ${packageName}`,
        },
      },
      targetFiles: (manifest?.files ?? []).map((f) => f.target),
      documentation: {
        completeness,
        missingFields,
        checks: {
          hasDescription,
          hasProps,
          hasManifestExamples,
          hasAccessibilityNotes,
          hasPackageExport,
          hasInteractivePreview,
        },
      },
    });
  }

  const totalApiSymbols = packagesApi.reduce((sum, p) => sum + p.symbolCount, 0);
  const totalPropsExtracted = packagesApi.reduce(
    (sum, p) => sum + p.symbols.reduce((s2, sym) => s2 + (sym.props?.length ?? 0), 0),
    0,
  );

  const coverageSummary = {
    generatedAt: new Date().toISOString(),
    registryVersion: registryIndex.registryVersion,
    totalPackages: packagesApi.length,
    totalApiSymbols,
    totalPropsExtracted,
    totalRegistryItems: registryDocs.length,
    completeness: completenessCounts,
    byCategory: registryIndex.categories,
    metrics: {
      withDescription: registryDocs.filter((d) => d.documentation.checks.hasDescription).length,
      withExtractedProps: registryDocs.filter((d) => d.documentation.checks.hasProps).length,
      withManifestExamples: registryDocs.filter((d) => d.documentation.checks.hasManifestExamples)
        .length,
      withAccessibilityNotes: registryDocs.filter(
        (d) => d.documentation.checks.hasAccessibilityNotes,
      ).length,
      withPackageExport: registryDocs.filter((d) => d.documentation.checks.hasPackageExport).length,
      withInteractivePreview: registryDocs.filter(
        (d) => d.documentation.checks.hasInteractivePreview,
      ).length,
    },
    packagesSummary: packagesApi.map((p) => ({
      name: p.name,
      version: p.version,
      symbolCount: p.symbolCount,
      subpathCount: p.exportSubpaths.length,
    })),
  };

  fs.writeFileSync(
    path.join(OUT_DIR, 'registry-docs.json'),
    `${JSON.stringify(registryDocs, null, 2)}\n`,
    'utf8',
  );
  fs.writeFileSync(
    path.join(OUT_DIR, 'api-reference.json'),
    `${JSON.stringify(packagesApi, null, 2)}\n`,
    'utf8',
  );
  fs.writeFileSync(
    path.join(OUT_DIR, 'docs-coverage.json'),
    `${JSON.stringify(coverageSummary, null, 2)}\n`,
    'utf8',
  );

  console.log(
    `Generated docs data: ${packagesApi.length} packages (${totalApiSymbols} exported symbols, ${totalPropsExtracted} props), ${registryDocs.length} registry items.`,
  );
  console.log('Completeness:', JSON.stringify(completenessCounts));
  console.log('Metrics:', JSON.stringify(coverageSummary.metrics));
}

run();
