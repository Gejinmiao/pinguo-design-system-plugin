import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from './utils';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => <input ref={ref} className={cn('pg-library-input', className)} {...props} />);
Input.displayName = 'Input';

