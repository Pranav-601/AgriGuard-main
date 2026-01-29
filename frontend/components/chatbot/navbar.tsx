"use client"

interface NavbarProps {
  onToggleSidebar: () => void
}

export default function Navbar({ onToggleSidebar }: NavbarProps) {
  return (
    <nav className="glass border-b border-blue-500/20 backdrop-blur-3xl">
      <div className="flex items-center justify-between px-4 py-4 md:px-6">
        {/* Left side - Logo and title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 hover:bg-blue-500/10 rounded-lg transition-all duration-300"
          >
            <svg className="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/40">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            AgriGaurd AI
          </h1>
        </div>

        {/* Right side - Navigation links */}
        <div className="flex items-center gap-2 md:gap-3">
          <button className="px-3 md:px-4 py-2 text-sm font-medium text-slate-400 hover:text-blue-300 transition-colors duration-300">
            Help
          </button>
          <button className="px-3 md:px-4 py-2 text-sm font-medium text-slate-400 hover:text-blue-300 transition-colors duration-300">
            Settings
          </button>
          <button className="px-3 md:px-4 py-2 text-sm font-medium text-slate-100 glass rounded-lg hover:bg-blue-500/10 transition-all duration-300">
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
