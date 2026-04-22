import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '../lib/utils'

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'h-8 w-8 grid place-items-center rounded-md',
          'bg-gray-200 text-gray-500 border border-transparent',
          'hover:border-blue-base transition-colors',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-transparent',
          className,
        )}
        {...props}
      />
    )
  },
)

IconButton.displayName = 'IconButton'
