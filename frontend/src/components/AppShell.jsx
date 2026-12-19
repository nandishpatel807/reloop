import { NavLink, Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Building2, Box, LayoutDashboard, LogOut, Recycle, Users, Send, RotateCcw, BookOpen
} from 'lucide-react'
import {
  Building2, Box, LayoutDashboard, LogOut, Recycle, Users, UserRound, Send, RotateCcw, BookOpen
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'outlet_manager', 'operations_staff'] },
  { to: '/outlets', label: 'Outlets', icon: Building2, roles: ['admin', 'outlet_manager', 'operations_staff'] },
  { to: '/container-types', label: 'Container Types', icon: Box, roles: ['admin', 'outlet_manager'] },
  { to: '/customers', label: 'Customers', icon: UserRound, roles: ['admin', 'outlet_manager', 'operations_staff'] },
  { to: '/staff', label: 'Staff & Access', icon: Users, roles: ['admin'] },
  { to: '/dispatch', label: 'Issue / Dispatch', icon: Send, roles: ['admin', 'outlet_manager', 'operations_staff'] },
  { to: '/returns', label: 'Returns & Inspect', icon: RotateCcw, roles: ['admin', 'outlet_manager', 'operations_staff'] },
  { to: '/portal', label: 'My Containers', icon: BookOpen, roles: ['customer'] },
]


export default function AppShell() {
  const { user, logout } = useAuth()
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user?.role))

  return (
    <div className="min-h-screen flex bg-canvas-50">
      {/* Deep Emerald Sidebar */}
      <aside className="w-64 shrink-0 bg-brand-950 text-white flex flex-col justify-between p-4 sticky top-0 h-screen">
        <div>
          <div className="flex items-center gap-3 px-2 py-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-mint-500 flex items-center justify-center shadow-md shadow-mint-500/30">
              <Recycle className="w-5 h-5 text-brand-950" />
            </div>
            <div>
              <p className="font-display font-bold leading-none text-lg">ReLoop</p>
              <p className="text-[11px] text-emerald-200/70 mt-0.5">Circular Operations</p>
            </div>
          </div>

          <nav className="space-y-1">
            {visibleItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink key={item.to} to={item.to} className="relative block">
                  {({ isActive }) => (
                    <div
                      className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                        isActive ? 'text-brand-950' : 'text-emerald-100/80 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeNavPill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 bg-mint-400 rounded-xl shadow-md shadow-mint-500/25"
                        />
                      )}
                      <Icon className="w-4 h-4 relative z-10" />
                      <span className="relative z-10">{item.label}</span>
                    </div>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10">
          <div className="px-2 mb-3">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-[11px] text-emerald-200/70">{user?.role_label}</p>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm text-emerald-100/80 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-8 bg-white/80 backdrop-blur-md border-b border-border-200 flex items-center justify-between sticky top-0 z-20">
          <p className="text-sm font-medium text-ink-500">
            Active Scope:{' '}
            <span className="text-ink-900 font-semibold">
              {user?.role === 'admin'
                ? 'All Outlets'
                : user?.outlets?.map((o) => o.name).join(', ') || 'Customer Account'}
            </span>
          </p>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-mint-100 text-brand-900 border border-mint-500/25">
            {user?.role_label}
          </span>
        </header>

        <main className="p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
