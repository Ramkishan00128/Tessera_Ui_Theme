'use client';

import { useState } from 'react';
import { Button } from '@tessera-ui/components/button';

export function ClientActions() {
  const [clicks, setClicks] = useState(0);
  return (
    <Button variant="solid" onClick={() => setClicks((n) => n + 1)}>
      Interactive Client Leaf ({clicks})
    </Button>
  );
}
