import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  AlertTriangle, Shield, Eye, BarChart3, 
  Activity, Zap, Droplets, Wind,
  ArrowUpRight, ArrowDownRight, Clock,
  MapPin, Radio, Satellite, Plane
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

// Simulated data
const pipelineHealthData = [
  { time: '00:00', pressure: 1420, flow: 850, temp: 62 },
  { time: '04:00', pressure: 1415, flow: 845, temp: 61 },
  { time: '08:00', pressure: 1430, flow: 860, temp: 64 },
  { time: '12:00', pressure: 1425, flow: 855, temp: 66 },
  { time: '16:00', pressure: 1418, flow: 848, temp: 65 },
  { time: '20:00', pressure: 1422, flow: 852, temp: 63 },
  { time: '24:00', pressure: 1428, flow: 858, temp: 62 },
];

const threatData = [
  { day: 'Mon', detected: 12, resolved: 11, escalated: 1 },
  { day: 'Tue', detected: 8, resolved: 8, escalated: 0 },
  { day: 'Wed', detected: 15, resolved: 14, escalated: 1 },
  { day: 'Thu', detected: 6, resolved: 6, escalated: 0 },
  { day: 'Fri', detected: 10, resolved: 9, escalated: 1 },
  { day: 'Sat', detected: 4, resolved: 4, escalated: 0 },
  { day: 'Sun', detected: 7, resolved: 7, escalated: 0 },
];

const recentAlerts = [
  { id: 1, type: 'threat', severity: 'high', message: 'Unauthorized vehicle detected near KM 247', time: '2 min ago', location: 'Sector 7' },
  { id: 2, type: 'maintenance', severity: 'medium', message: 'Pressure anomaly predicted at valve station 12', time: '15 min ago', location: 'Sector 3' },
  { id: 3, type: 'sensor', severity: 'low', message: 'Ground sensor GS-089 battery below 20%', time: '32 min ago', location: 'Sector 5' },
  { id: 4, type: 'threat', severity: 'medium', message: 'Perimeter breach alert - drone activity detected', time: '1 hr ago', location: 'Sector 12' },
  { id: 5, type: 'maintenance', severity: 'high', message: 'Corrosion risk elevated on pipe segment PS-445', time: '2 hr ago', location: 'Sector 9' },
];

const sensorStatus = [
  { type: 'Ground Sensors', count: 156, online: 152, icon: Radio },
  { type: 'Aerial Drones', count: 8, online: 6, icon: Plane },
  { type: 'Satellite Feeds', count: 3, online: 3, icon: Satellite },
  { type: 'IoT Nodes', count: 284, online: 279, icon: Activity },
];

export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Command Center</h1>
          <p className="text-sm text-gray-400 mt-1">Unified Pipeline Surveillance & Analytics Platform</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="glass-panel rounded-lg px-4 py-2 flex items-center gap-2">
            <Clock className="w-4 h-4 text-accent-cyan" />
            <span className="text-sm text-gray-300 font-mono">
              {currentTime.toLocaleTimeString()} UTC
            </span>
          </div>
          <div className="glass-panel rounded-lg px-4 py-2 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse"></div>
            <span className="text-sm text-accent-green">LIVE</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-lg bg-accent-green/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-accent-green" />
            </div>
            <span className="flex items-center text-xs text-accent-green">
              <ArrowUpRight className="w-3 h-3" /> 2.4%
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white">98.7%</p>
            <p className="text-xs text-gray-400 mt-1">Pipeline Integrity Score</p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-lg bg-accent-red/10 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-accent-red" />
            </div>
            <span className="flex items-center text-xs text-accent-red">
              <ArrowDownRight className="w-3 h-3" /> 12%
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white">3</p>
            <p className="text-xs text-gray-400 mt-1">Active Threats</p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-lg bg-accent-blue/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-accent-blue" />
            </div>
            <span className="flex items-center text-xs text-accent-blue">
              <ArrowUpRight className="w-3 h-3" /> 5.1%
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white">14 days</p>
            <p className="text-xs text-gray-400 mt-1">Avg. Predicted Lead Time</p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-lg bg-accent-amber/10 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-accent-amber" />
            </div>
            <span className="flex items-center text-xs text-accent-amber">
              <ArrowUpRight className="w-3 h-3" /> 1.8%
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white">2,450 km</p>
            <p className="text-xs text-gray-400 mt-1">Total Pipeline Monitored</p>
          </div>
        </motion.div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Health Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="lg:col-span-2 glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Pipeline Health Metrics</h3>
              <p className="text-xs text-gray-400">Real-time pressure, flow & temperature</p>
            </div>
            <div className="flex gap-2">
              <span className="px-2 py-1 text-[10px] rounded bg-accent-blue/10 text-accent-blue">Pressure</span>
              <span className="px-2 py-1 text-[10px] rounded bg-accent-cyan/10 text-accent-cyan">Flow</span>
              <span className="px-2 py-1 text-[10px] rounded bg-accent-amber/10 text-accent-amber">Temp</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={pipelineHealthData}>
              <defs>
                <linearGradient id="pressureGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="flowGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="time" stroke="#6b7280" fontSize={11} />
              <YAxis stroke="#6b7280" fontSize={11} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
              <Area type="monotone" dataKey="pressure" stroke="#3b82f6" fill="url(#pressureGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="flow" stroke="#06b6d4" fill="url(#flowGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Sensor Status */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="glass-panel rounded-xl p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Sensor Network Status</h3>
          <div className="space-y-4">
            {sensorStatus.map((sensor) => {
              const Icon = sensor.icon;
              const healthPercent = (sensor.online / sensor.count) * 100;
              return (
                <div key={sensor.type} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-300">{sensor.type}</span>
                    </div>
                    <span className="text-xs font-mono text-gray-400">{sensor.online}/{sensor.count}</span>
                  </div>
                  <div className="h-1.5 bg-navy-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${healthPercent > 95 ? 'bg-accent-green' : healthPercent > 80 ? 'bg-accent-amber' : 'bg-accent-red'}`}
                      style={{ width: `${healthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-4 border-t border-navy-600">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Total Network Health</span>
              <span className="text-accent-green font-semibold">97.8%</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Alerts */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="lg:col-span-2 glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">Recent Alerts & Events</h3>
            <button className="text-xs text-accent-blue hover:text-accent-cyan transition-colors">View All →</button>
          </div>
          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg bg-navy-700/50 hover:bg-navy-700 transition-colors">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  alert.severity === 'high' ? 'bg-accent-red' : alert.severity === 'medium' ? 'bg-accent-amber' : 'bg-accent-blue'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-200 truncate">{alert.message}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {alert.time}
                    </span>
                    <span className="text-[10px] text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {alert.location}
                    </span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 text-[10px] rounded-full ${
                  alert.type === 'threat' ? 'bg-accent-red/10 text-accent-red' : 
                  alert.type === 'maintenance' ? 'bg-accent-amber/10 text-accent-amber' : 
                  'bg-accent-blue/10 text-accent-blue'
                }`}>
                  {alert.type}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Threat Activity */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
          className="glass-panel rounded-xl p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Weekly Threat Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={threatData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="day" stroke="#6b7280" fontSize={11} />
              <YAxis stroke="#6b7280" fontSize={11} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
              <Bar dataKey="detected" fill="#ef4444" radius={[2, 2, 0, 0]} />
              <Bar dataKey="resolved" fill="#10b981" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 flex items-center justify-center gap-4 text-[10px]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-accent-red"></span> Detected</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-accent-green"></span> Resolved</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
