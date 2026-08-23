import type { ReactNode } from 'react';
import { cn } from './utils';

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('pg-library-badge', className)}>{children}</span>;
}

