import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Shield, 
  Eye, 
  BarChart3, 
  ChevronLeft, 
  ChevronRight,
  Activity,
  Radio,
  Database,
  Cpu
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
}

const navItems = [
  { path: '/', label: 'Command Center', icon: LayoutDashboard },
  { path: '/predictive', label: 'Predictive Integrity', icon: Shield },
  { path: '/surveillance', label: 'Threat Interdiction', icon: Eye },
  { path: '/intelligence', label: 'Strategic Intelligence', icon: BarChart3 },
  { path: '/data-ingestion', label: 'Data Ingestion', icon: Database },
  { path: '/llm-plugins', label: 'LLM Plugins', icon: Cpu },
];

export default function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className={`fixed left-0 top-0 h-full z-50 transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'} bg-navy-800 border-r border-navy-600 flex flex-col`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-navy-600">
        <div className="relative flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center">
            <Radio className="w-4 h-4 text-white" />
          </div>
          <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-accent-green rounded-full status-online"></div>
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-sm font-bold text-white tracking-wide">PIPELINE SENTINEL</h1>
            <p className="text-[10px] text-gray-400 tracking-widest uppercase">Surveillance Platform</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                isActive 
                  ? 'bg-accent-blue/10 text-accent-blue border border-accent-blue/20' 
                  : 'text-gray-400 hover:text-white hover:bg-navy-700'
              }`}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-accent-blue' : 'text-gray-500 group-hover:text-white'}`} />
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Status */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-navy-600">
          <div className="flex items-center gap-2 text-xs">
            <Activity className="w-3.5 h-3.5 text-accent-green animate-pulse" />
            <span className="text-accent-green">All Systems Operational</span>
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-gray-500">
            <span>Uptime: 99.97%</span>
            <span className="text-navy-600">|</span>
            <span>42 sensors active</span>
          </div>
        </div>
      )}

      {/* Collapse Toggle */}
      <button 
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-navy-700 border border-navy-600 flex items-center justify-center text-gray-400 hover:text-white hover:bg-navy-600 transition-colors"
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </aside>
  );
}
