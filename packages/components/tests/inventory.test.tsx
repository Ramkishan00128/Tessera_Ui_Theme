import { describe, expect, it } from 'vitest';
import * as RhfExports from '../src/forms/rhf.tsx';
import * as Components from '../src/index.ts';
import {
  ADVANCED_COMPONENT_INVENTORY,
  ALL_COMPONENT_INVENTORY,
  COMPONENT_INVENTORY,
  getAdvancedComponentsByCategory,
  getComponentsByCategory,
} from '../src/index.ts';

describe('Phase 5 Component Inventory Completeness', () => {
  it('tracks all 55 required components across 5 categories with complete verification', () => {
    expect(COMPONENT_INVENTORY).toHaveLength(55);
    expect(getComponentsByCategory('basic')).toHaveLength(11);
    expect(getComponentsByCategory('form')).toHaveLength(15);
    expect(getComponentsByCategory('navigation')).toHaveLength(10);
    expect(getComponentsByCategory('feedback')).toHaveLength(10);
    expect(getComponentsByCategory('layout')).toHaveLength(9);

    for (const entry of COMPONENT_INVENTORY) {
      expect(entry.status).toBe('complete');
      expect(entry.verification.defaultExample).toBe(true);
      expect(entry.verification.variantsExample).toBe(true);
      expect(entry.verification.interactiveExample).toBe(true);
      expect(entry.verification.a11yTest).toBe(true);
      expect(entry.verification.responsiveTest).toBe(true);
      expect(entry.verification.tsExample).toBe(true);
      expect(entry.verification.darkModeVerified).toBe(true);
    }
  });

  it('exports every runtime symbol listed in COMPONENT_INVENTORY from @tessera-ui/components (or @tessera-ui/components/rhf for optional RHF)', () => {
    const exportedKeys = new Set(Object.keys(Components));
    const rhfKeys = new Set(Object.keys(RhfExports));

    for (const entry of COMPONENT_INVENTORY) {
      const runtimeSymbols = entry.exports.filter(
        (sym) => !sym.endsWith('Props') && sym !== 'ButtonFeedbackState' && sym !== 'SliderMark',
      );
      expect(runtimeSymbols.length).toBeGreaterThan(0);
      for (const symbol of runtimeSymbols) {
        if (symbol === 'RhfFormField') {
          expect(exportedKeys.has(symbol)).toBe(false);
          expect(rhfKeys.has(symbol)).toBe(true);
        } else {
          expect(exportedKeys.has(symbol), `Missing export "${symbol}" for ${entry.name}`).toBe(
            true,
          );
        }
      }
    }
  });
});

const PHASE6_TYPE_ONLY_EXPORTS = new Set([
  'DataTableColumn',
  'DataTableSortState',
  'DataGridColumn',
  'TreeNodeData',
  'FileManagerEntry',
]);

describe('Phase 6 Advanced Component Inventory Completeness', () => {
  it('tracks all 32 advanced & signature component suites across 4 categories', () => {
    expect(ADVANCED_COMPONENT_INVENTORY).toHaveLength(32);
    expect(ALL_COMPONENT_INVENTORY).toHaveLength(87);
    expect(getAdvancedComponentsByCategory('data')).toHaveLength(4);
    expect(getAdvancedComponentsByCategory('interaction')).toHaveLength(10);
    expect(getAdvancedComponentsByCategory('chart')).toHaveLength(7);
    expect(getAdvancedComponentsByCategory('signature')).toHaveLength(11);

    for (const entry of ADVANCED_COMPONENT_INVENTORY) {
      expect(entry.status).toBe('complete');
      expect(entry.verification.defaultExample).toBe(true);
      expect(entry.verification.variantsExample).toBe(true);
      expect(entry.verification.interactiveExample).toBe(true);
      expect(entry.verification.a11yTest).toBe(true);
      expect(entry.verification.responsiveTest).toBe(true);
      expect(entry.verification.tsExample).toBe(true);
      expect(entry.verification.darkModeVerified).toBe(true);
    }
  });

  it('exports every runtime symbol listed in ADVANCED_COMPONENT_INVENTORY from @tessera-ui/components', () => {
    const exportedKeys = new Set(Object.keys(Components));

    for (const entry of ADVANCED_COMPONENT_INVENTORY) {
      const runtimeSymbols = entry.exports.filter(
        (sym) => !sym.endsWith('Props') && !PHASE6_TYPE_ONLY_EXPORTS.has(sym),
      );
      expect(runtimeSymbols.length).toBeGreaterThan(0);
      for (const symbol of runtimeSymbols) {
        expect(exportedKeys.has(symbol), `Missing export "${symbol}" for ${entry.name}`).toBe(true);
      }
    }
  });
});
