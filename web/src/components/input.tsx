import { forwardRef, useId, type InputHTMLAttributes } from 'react'
import { cn } from '../lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  leading?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, leading, error, className, id, ...props }, ref) => {
    const reactId = useId()
    const inputId = id ?? reactId

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'text-xs uppercase tracking-wide transition-colors',
              error ? 'text-danger' : 'text-gray-300',
            )}
          >
            {label}
          </label>
        )}
        <div
          className={cn(
            'flex items-center rounded-lg border bg-white px-4 h-12 transition-colors',
            'focus-within:border-blue-base',
            error
              ? 'border-danger focus-within:border-danger'
              : 'border-gray-300',
            className,
          )}
        >
          {leading && (
            <span className="text-md text-gray-400 mr-0.5 select-none">
              {leading}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            className="w-full bg-transparent outline-none text-md text-gray-600 placeholder:text-gray-300"
            {...props}
          />
        </div>
        {error && (
          <span className="text-xs text-danger flex items-center gap-1">
            {error}
          </span>
        )}
      </div>
    )
  },
)

Input.displayName = 'Input'
