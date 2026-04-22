import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '../lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'flex items-center justify-center gap-2 rounded-lg h-12 px-5 text-md transition-colors',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          variant === 'primary' &&
            'bg-blue-base text-white hover:bg-blue-dark',
          variant === 'secondary' &&
            'bg-gray-200 text-gray-500 border border-transparent hover:border-blue-base',
          className,
        )}
        {...props}
      />
    )
  },
)

Button.displayName = 'Button'
