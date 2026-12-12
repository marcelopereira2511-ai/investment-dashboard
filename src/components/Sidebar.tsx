import { NavLink } from 'react-router-dom'
import { LayoutGrid, Coins, ClipboardList, LineChart, Settings, Landmark } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/dca', label: 'Monthly DCA', icon: Coins, end: false },
  { to: '/scorecard', label: 'ETF Scorecard', icon: ClipboardList, end: false },
  { to: '/history', label: 'History', icon: LineChart, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
]

export function Sidebar() {
  return (
    <aside
      className="flex h-full w-64 shrink-0 flex-col border-r"
      style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
    >
      <div className="flex h-16 items-center gap-3 border-b px-6" style={{ borderColor: 'var(--color-border)' }}>
        <Landmark size={22} aria-hidden="true" style={{ color: 'var(--color-text-muted)' }} />
        <span className="text-lg font-bold tracking-tight">Portfolio</span>
      </div>
      <nav className="flex-1 space-y-1 px-4 py-6" aria-label="Main">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? '' : 'hover:bg-black/5'
              }`
            }
            style={({ isActive }) => ({
              background: isActive ? 'var(--color-active-surface)' : 'transparent',
              color: isActive ? 'var(--color-text)' : 'var(--color-text-muted)',
            })}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
