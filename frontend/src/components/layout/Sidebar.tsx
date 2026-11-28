import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Mountain, Flame, Map, Route,
  BarChart3, AlertTriangle, Settings, ChevronLeft, ChevronRight,
  X, Shield
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/landslide', icon: Mountain, label: 'Landslide Prediction' },
  { to: '/wildfire', icon: Flame, label: 'Wildfire Prediction' },
  { to: '/map', icon: Map, label: 'Hazard Map' },
  { to: '/evacuation', icon: Route, label: 'Evacuation Planner' },
  { to: '/analytics', icon: BarChart3, label: 'Risk Analytics' },
  { to: '/emergency', icon: AlertTriangle, label: 'Emergency Info' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={clsx(
          'fixed top-0 left-0 h-full z-50 flex flex-col',
          'bg-slate-900 border-r border-slate-700/50',
          'transition-all duration-300 ease-in-out',
          collapsed ? 'w-16' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className={clsx(
          'flex items-center border-b border-slate-700/50 h-16 px-4 flex-shrink-0',
          collapsed ? 'justify-center' : 'justify-between'
        )}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center shadow-lg">
              <Shield className="w-4.5 h-4.5 text-white" size={18} />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-white leading-tight whitespace-nowrap">HazardAI</p>
                <p className="text-[10px] text-slate-400 leading-tight whitespace-nowrap">Uttarakhand</p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onMobileClose}
              className="lg:hidden p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <X size={16} />
            </button>
            <button
              onClick={onToggle}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/80 transition-colors"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
          {!collapsed && (
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest px-3 pb-2">Navigation</p>
          )}
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group relative',
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/60',
                  collapsed && 'justify-center px-2'
                )
              }
              title={collapsed ? label : undefined}
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={clsx('flex-shrink-0', isActive ? 'text-blue-400' : '')} />
                  {!collapsed && <span className="truncate">{label}</span>}
                  {isActive && !collapsed && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="border-t border-slate-700/50 p-4">
            <div className="text-[10px] text-slate-500 space-y-0.5">
              <p className="font-medium text-slate-400">Model Scope</p>
              <p>Uttarakhand, India</p>
              <p className="text-blue-400/70">v2.0 · RandomForest</p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}

