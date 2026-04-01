import { cn } from '@/lib/utils'

export function ResolveLogo({ className }: { className?: string }) {
  return (
    <svg 
      className={cn("w-full h-full", className)} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logo-g1" x1="0" y1="100" x2="100" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#05F79E" />
          <stop offset="50%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      
      <g stroke="url(#logo-g1)" strokeWidth="8" strokeLinecap="square" strokeLinejoin="miter">
        {/* Bubble outline */}
        <path d="M 33 31 L 15 31 L 15 88 L 32 71 L 75 71 L 75 48" />
        
        {/* Main zig-zag */}
        <path d="M 15 58 L 35 38 L 50 53 L 78 25" />
        
        {/* Secondary zig-zag */}
        <path d="M 45 33 L 55 43 L 90 8" />
      </g>
    </svg>
  )
}
