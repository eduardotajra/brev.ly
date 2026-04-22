import type { SVGProps } from 'react'

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 97 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="brev.ly"
      {...props}
    >
      <rect width="24" height="24" rx="6" fill="#2C46B1" />
      <path
        d="M7 8.5C7 7.67 7.67 7 8.5 7h3.25a3.5 3.5 0 0 1 2.5 5.94A3.5 3.5 0 0 1 12.25 19H8.5a1.5 1.5 0 0 1-1.5-1.5v-9Zm3 .5v3h1.75a1.5 1.5 0 0 0 0-3H10Zm0 5v3h2.25a1.5 1.5 0 0 0 0-3H10Z"
        fill="#fff"
      />
      <text
        x="32"
        y="17"
        fontFamily="Open Sans, sans-serif"
        fontSize="16"
        fontWeight="700"
        fill="#1F2025"
      >
        brev.ly
      </text>
    </svg>
  )
}
