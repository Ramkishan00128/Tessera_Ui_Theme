'use client';

import {
  Children,
  cloneElement,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { composeRefs, mergeProps } from '@tessera-ui/utils';

export interface SlotProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

export function Slot({ children, ref, ...slotProps }: SlotProps) {
  if (!isValidElement(children)) {
    if (Children.count(children) > 1) {
      Children.only(null);
    }
    return null;
  }

  const childElement = children as ReactElement<
    Record<string, unknown> & { ref?: Ref<HTMLElement> }
  >;
  const childProps = childElement.props;
  const merged = mergeProps(slotProps, childProps);

  return cloneElement(childElement, {
    ...merged,
    ref: composeRefs(ref, childProps.ref),
  });
}
