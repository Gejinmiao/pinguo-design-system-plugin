import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './utils';

const buttonVariants = cva('pg-library-button', {
  variants: {
    variant: { default: 'pg-library-button-default', secondary: 'pg-library-button-secondary', outline: 'pg-library-button-outline', ghost: 'pg-library-button-ghost' },
    size: { default: 'pg-library-button-md', sm: 'pg-library-button-sm' }
  },
  defaultVariants: { variant: 'default', size: 'default' }
});

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean }

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props} />;
});
Button.displayName = 'Button';

