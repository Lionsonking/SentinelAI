import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, TrendingUp, TrendingDown, 
  DollarSign, Activity, Shield, Eye,
  Calendar, Download, Filter,
  ArrowUpRight, ArrowDownRight,
  PieChart as PieIcon, Layers, Target
} from 'lucide-react';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

const performanceData = [
  { month: 'Jan', uptime: 99.2, incidents: 4, cost: 2.1 },
  { month: 'Feb', uptime: 99.5, incidents: 3, cost: 1.8 },
  { month: 'Mar', uptime: 99.1, incidents: 5, cost: 2.4 },
  { month: 'Apr', uptime: 99.6, incidents: 2, cost: 1.5 },
  { month: 'May', uptime: 99.8, incidents: 2, cost: 1.3 },
  { month: 'Jun', uptime: 99.7, incidents: 1, cost: 1.1 },
  { month: 'Jul', uptime: 99.9, incidents: 1, cost: 0.9 },
  { month: 'Aug', uptime: 99.8, incidents: 2, cost: 1.2 },
];

const costBreakdown = [
  { name: 'Preventive Maint.', value: 35, color: '#10b981' },
  { name: 'Surveillance Ops', value: 25, color: '#3b82f6' },
  { name: 'Emergency Response', value: 15, color: '#ef4444' },
  { name: 'Sensor Network', value: 15, color: '#06b6d4' },
  { name: 'AI/ML Platform', value: 10, color: '#8b5cf6' },
];

const sectorPerformance = [
  { sector: 'Sector 1-4', integrity: 97, security: 94, efficiency: 91 },
  { sector: 'Sector 5-8', integrity: 95, security: 96, efficiency: 88 },
  { sector: 'Sector 9-12', integrity: 92, security: 89, efficiency: 93 },
  { sector: 'Sector 13-16', integrity: 96, security: 92, efficiency: 90 },
];

const radarData = [
  { metric: 'Asset Health', current: 92, target: 95 },
  { metric: 'Security Score', current: 88, target: 95 },
  { metric: 'Operational Eff.', current: 91, target: 90 },
  { metric: 'Response Time', current: 85, target: 90 },
  { metric: 'Cost Efficiency', current: 87, target: 85 },
  { metric: 'Compliance', current: 96, target: 98 },
];

const executiveKPIs = [
  { label: 'Total Assets Monitored', value: '2,450 km', change: '+120 km', trend: 'up', icon: Layers },
  { label: 'Operational Uptime', value: '99.82%', change: '+0.3%', trend: 'up', icon: Activity },
  { label: 'Cost Avoidance (YTD)', value: '$12.4M', change: '+$3.2M', trend: 'up', icon: DollarSign },
  { label: 'Security Incidents', value: '7', change: '-42%', trend: 'down', icon: Shield },
  { label: 'Threats Neutralized', value: '156', change: '+23', trend: 'up', icon: Eye },
  { label: 'Predictive Accuracy', value: '94.2%', change: '+2.1%', trend: 'up', icon: Target },
];

const complianceData = [
  { area: 'Environmental', score: 96, status: 'compliant' },
  { area: 'Safety (OSHA)', score: 98, status: 'compliant' },
  { area: 'Data Security', score: 94, status: 'compliant' },
  { area: 'Operational', score: 91, status: 'compliant' },
  { area: 'Reporting', score: 97, status: 'compliant' },
];

export default function StrategicIntelligence() {
  const [viewMode, setViewMode] = useState<'executive' | 'tactical'>('executive');

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-accent-purple" />
            Strategic & Operational Intelligence
          </h1>
          <p className="text-sm text-gray-400 mt-1">Unified analytics for tactical command & executive decision-making</p>
        </div>
        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="glass-panel rounded-lg flex overflow-hidden">
            <button 
              onClick={() => setViewMode('executive')}
              className={`px-3 py-2 text-xs transition-colors ${viewMode === 'executive' ? 'bg-accent-purple/20 text-accent-purple' : 'text-gray-400 hover:text-white'}`}
            >
              Executive View
            </button>
            <button 
              onClick={() => setViewMode('tactical')}
              className={`px-3 py-2 text-xs transition-colors ${viewMode === 'tactical' ? 'bg-accent-blue/20 text-accent-blue' : 'text-gray-400 hover:text-white'}`}
            >
              Tactical View
            </button>
          </div>
          <button className="glass-panel rounded-lg px-3 py-2 flex items-center gap-2 text-xs text-gray-300 hover:text-white transition-colors">
            <Download className="w-3.5 h-3.5" />
            Export Report
          </button>
        </div>
      </div>

      {/* Executive KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {executiveKPIs.map((kpi, i) => (
          <motion.div 
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="glass-panel rounded-xl p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <kpi.icon className="w-4 h-4 text-gray-400" />
              <span className={`flex items-center text-[10px] ${kpi.trend === 'up' ? 'text-accent-green' : 'text-accent-red'}`}>
                {kpi.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {kpi.change}
              </span>
            </div>
            <p className="text-lg font-bold text-white">{kpi.value}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Over Time */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Operational Performance Trend</h3>
              <p className="text-xs text-gray-400">Monthly uptime & incident tracking</p>
            </div>
            <div className="flex gap-2">
              <span className="px-2 py-1 text-[10px] rounded bg-accent-green/10 text-accent-green">Uptime</span>
              <span className="px-2 py-1 text-[10px] rounded bg-accent-red/10 text-accent-red">Incidents</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={performanceData}>
              <defs>
                <linearGradient id="uptimeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" stroke="#6b7280" fontSize={11} />
              <YAxis yAxisId="left" stroke="#6b7280" fontSize={11} domain={[98, 100]} />
              <YAxis yAxisId="right" orientation="right" stroke="#6b7280" fontSize={11} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
              <Area yAxisId="left" type="monotone" dataKey="uptime" stroke="#10b981" fill="url(#uptimeGrad)" strokeWidth={2} />
              <Line yAxisId="right" type="monotone" dataKey="incidents" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Radar Chart - Overall Performance */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Performance Radar</h3>
              <p className="text-xs text-gray-400">Current vs. target performance</p>
            </div>
            <div className="flex gap-2">
              <span className="px-2 py-1 text-[10px] rounded bg-accent-blue/10 text-accent-blue">Current</span>
              <span className="px-2 py-1 text-[10px] rounded bg-accent-purple/10 text-accent-purple">Target</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 10 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 9 }} />
              <Radar name="Current" dataKey="current" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} />
              <Radar name="Target" dataKey="target" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.1} strokeWidth={2} strokeDasharray="5 5" />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cost Breakdown */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="glass-panel rounded-xl p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Cost Allocation</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={costBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={3}
                dataKey="value"
              >
                {costBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {costBreakdown.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-gray-400">{item.name}</span>
                </div>
                <span className="text-white font-mono">{item.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Sector Performance */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="glass-panel rounded-xl p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Sector Performance</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sectorPerformance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis type="number" stroke="#6b7280" fontSize={10} domain={[80, 100]} />
              <YAxis dataKey="sector" type="category" stroke="#6b7280" fontSize={10} width={80} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
              <Bar dataKey="integrity" fill="#10b981" radius={[0, 2, 2, 0]} barSize={8} />
              <Bar dataKey="security" fill="#3b82f6" radius={[0, 2, 2, 0]} barSize={8} />
              <Bar dataKey="efficiency" fill="#f59e0b" radius={[0, 2, 2, 0]} barSize={8} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 flex items-center justify-center gap-4 text-[10px]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-accent-green"></span> Integrity</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-accent-blue"></span> Security</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-accent-amber"></span> Efficiency</span>
          </div>
        </motion.div>

        {/* Compliance */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="glass-panel rounded-xl p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Regulatory Compliance</h3>
          <div className="space-y-4">
            {complianceData.map((item) => (
              <div key={item.area} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-300">{item.area}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-white">{item.score}%</span>
                    <span className="px-1.5 py-0.5 text-[9px] rounded bg-accent-green/10 text-accent-green">
                      {item.status}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 bg-navy-700 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.score}%` }}
                    transition={{ duration: 1, delay: 0.8 }}
                    className={`h-full rounded-full ${item.score >= 95 ? 'bg-accent-green' : item.score >= 90 ? 'bg-accent-blue' : 'bg-accent-amber'}`}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-navy-600">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">Overall Compliance Score</span>
              <span className="text-sm font-bold text-accent-green">95.2%</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Executive Summary */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
        className="glass-panel rounded-xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Executive Summary</h3>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs text-gray-400">Report Period: Last 30 Days</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-accent-green/5 border border-accent-green/20">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-accent-green" />
              <span className="text-xs font-semibold text-accent-green">Positive Trends</span>
            </div>
            <ul className="space-y-1.5 text-xs text-gray-300">
              <li>• Uptime improved to 99.82% (+0.3% MoM)</li>
              <li>• Predictive maintenance prevented 5 failures</li>
              <li>• Cost avoidance exceeded targets by 18%</li>
              <li>• Zero environmental incidents this period</li>
            </ul>
          </div>
          <div className="p-4 rounded-lg bg-accent-amber/5 border border-accent-amber/20">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-accent-amber" />
              <span className="text-xs font-semibold text-accent-amber">Areas of Focus</span>
            </div>
            <ul className="space-y-1.5 text-xs text-gray-300">
              <li>• Sector 9-12 security score below target</li>
              <li>• Response time in remote areas needs improvement</li>
              <li>• 3 sensors require battery replacement</li>
              <li>• Drone fleet expansion recommended</li>
            </ul>
          </div>
          <div className="p-4 rounded-lg bg-accent-blue/5 border border-accent-blue/20">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-accent-blue" />
              <span className="text-xs font-semibold text-accent-blue">Strategic Recommendations</span>
            </div>
            <ul className="space-y-1.5 text-xs text-gray-300">
              <li>• Deploy 4 additional ground sensors in Sector 9</li>
              <li>• Upgrade ML model to v4.0 for better accuracy</li>
              <li>• Establish 24/7 drone patrol in high-risk zones</li>
              <li>• Integrate satellite SAR for all-weather coverage</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
