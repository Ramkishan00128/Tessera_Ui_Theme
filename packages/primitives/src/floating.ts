import { computePosition, flip, offset, shift, type Placement } from '@floating-ui/dom';

export interface FloatingOptions {
  placement?: Placement;
  sideOffset?: number;
}

export interface FloatingCoords {
  x: number;
  y: number;
  placement: Placement;
  transformOrigin: string;
}

const ORIGIN_MAP: Record<string, string> = {
  top: 'bottom center',
  bottom: 'top center',
  left: 'right center',
  right: 'left center',
};

export async function computeFloatingPosition(
  reference: HTMLElement,
  floating: HTMLElement,
  options: FloatingOptions = {},
): Promise<FloatingCoords> {
  const { placement = 'bottom', sideOffset = 6 } = options;
  const result = await computePosition(reference, floating, {
    placement,
    middleware: [offset(sideOffset), flip(), shift({ padding: 8 })],
  });

  const side = result.placement.split('-')[0] ?? 'bottom';
  return {
    x: result.x,
    y: result.y,
    placement: result.placement,
    transformOrigin: ORIGIN_MAP[side] ?? 'center center',
  };
}
