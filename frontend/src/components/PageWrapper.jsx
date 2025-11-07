import { useTheme } from '../context/ThemeContext'

function PageWrapper({ children, className = '', fullWidth = false }) {
  const { theme } = useTheme()
  const containerWidth = fullWidth ? '' : 'max-w-6xl'
  const isDark = theme === 'dark'

  return (
    <div className="relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {isDark ? (
          <>
            <div className="absolute left-[-15%] top-[-20%] h-80 w-80 rounded-full bg-[#2563eb]/20 blur-[120px]" />
            <div className="absolute right-[-20%] top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-[#8b5cf6]/15 blur-[140px]" />
            <div className="absolute bottom-[-18%] left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#f97316]/10 blur-[160px]" />
            <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-[#09090b] to-[#050505] opacity-95" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-[#f4f4f5] opacity-90" />
        )}
      </div>

      <div className={`relative z-10 mx-auto w-full px-6 sm:px-10 lg:px-14 py-12 ${containerWidth} ${className}`}>
        {children}
      </div>
    </div>
  )
}

export default PageWrapper
