import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Eye, AlertTriangle, Shield, MapPin, 
  Radio, Plane, Satellite, Crosshair,
  Clock, Users, Truck, Camera,
  Zap, Target, Bell, CheckCircle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const activeThreats = [
  { id: 'TH-001', type: 'Unauthorized Vehicle', location: 'KM 247.3 - Sector 7', severity: 'high', confidence: 94, detected: '2 min ago', status: 'tracking', source: 'Drone Alpha-3' },
  { id: 'TH-002', type: 'Perimeter Breach', location: 'KM 189.7 - Sector 12', severity: 'medium', confidence: 87, detected: '18 min ago', status: 'responding', source: 'Ground Sensor GS-142' },
  { id: 'TH-003', type: 'Suspicious Activity', location: 'KM 89.2 - Sector 3', severity: 'low', confidence: 72, detected: '45 min ago', status: 'monitoring', source: 'Satellite Feed SAT-2' },
  { id: 'TH-004', type: 'Drone Incursion', location: 'KM 312.1 - Sector 15', severity: 'high', confidence: 91, detected: '1 hr ago', status: 'interdicted', source: 'Radar System R-07' },
];

const surveillanceFeeds = [
  { id: 1, name: 'Drone Alpha-3', type: 'aerial', status: 'active', coverage: 'Sector 7', battery: 72, threat: true },
  { id: 2, name: 'Drone Bravo-1', type: 'aerial', status: 'active', coverage: 'Sector 12', battery: 85, threat: false },
  { id: 3, name: 'Satellite SAT-1', type: 'satellite', status: 'active', coverage: 'Sectors 1-8', battery: null, threat: false },
  { id: 4, name: 'Satellite SAT-2', type: 'satellite', status: 'active', coverage: 'Sectors 9-16', battery: null, threat: true },
  { id: 5, name: 'Ground Array North', type: 'ground', status: 'active', coverage: 'Sectors 1-4', battery: null, threat: false },
  { id: 6, name: 'Ground Array South', type: 'ground', status: 'active', coverage: 'Sectors 13-16', battery: null, threat: false },
];

const threatTimeline = [
  { time: '00:00', threats: 1 },
  { time: '02:00', threats: 0 },
  { time: '04:00', threats: 2 },
  { time: '06:00', threats: 1 },
  { time: '08:00', threats: 3 },
  { time: '10:00', threats: 2 },
  { time: '12:00', threats: 4 },
  { time: '14:00', threats: 2 },
  { time: '16:00', threats: 1 },
  { time: '18:00', threats: 3 },
  { time: '20:00', threats: 2 },
  { time: '22:00', threats: 1 },
];

const responseLog = [
  { time: '14:32', action: 'Drone Alpha-3 deployed to Sector 7', status: 'completed' },
  { time: '14:30', action: 'Alert dispatched to response team Charlie', status: 'completed' },
  { time: '14:28', action: 'AI confirmed unauthorized vehicle - 94% confidence', status: 'completed' },
  { time: '14:27', action: 'Ground sensor GS-089 triggered anomaly detection', status: 'completed' },
  { time: '14:25', action: 'Satellite SAT-2 flagged movement pattern', status: 'completed' },
  { time: '14:20', action: 'Routine patrol completed Sector 12', status: 'completed' },
];

export default function SurveillanceThreat() {
  const [selectedThreat, setSelectedThreat] = useState(activeThreats[0]);
  const [liveTime, setLiveTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setLiveTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Eye className="w-7 h-7 text-accent-red" />
            Proactive Surveillance & Threat Interdiction
          </h1>
          <p className="text-sm text-gray-400 mt-1">AI-powered multi-sensor fusion for real-time threat detection & response</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="glass-panel rounded-lg px-3 py-2 flex items-center gap-2 border border-accent-red/30">
            <div className="w-2 h-2 rounded-full bg-accent-red animate-pulse"></div>
            <span className="text-xs text-accent-red font-semibold">{activeThreats.filter(t => t.severity === 'high').length} HIGH PRIORITY</span>
          </div>
          <div className="glass-panel rounded-lg px-3 py-2 flex items-center gap-2">
            <Clock className="w-4 h-4 text-accent-cyan" />
            <span className="text-xs text-gray-300 font-mono">{liveTime.toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { label: 'Active Threats', value: '4', icon: Target, color: 'red' },
          { label: 'Response Teams', value: '6', icon: Users, color: 'blue' },
          { label: 'Avg Response Time', value: '4.2 min', icon: Zap, color: 'cyan' },
          { label: 'Detection Rate', value: '99.1%', icon: Crosshair, color: 'green' },
          { label: 'False Positives', value: '0.8%', icon: CheckCircle, color: 'purple' },
        ].map((kpi, i) => (
          <motion.div 
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-panel rounded-xl p-4"
          >
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-lg bg-accent-${kpi.color}/10 flex items-center justify-center`}>
                <kpi.icon className={`w-4 h-4 text-accent-${kpi.color}`} />
              </div>
              <div>
                <p className="text-lg font-bold text-white">{kpi.value}</p>
                <p className="text-[10px] text-gray-400">{kpi.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Threat Map / Visualization */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">Pipeline Surveillance Map</h3>
            <div className="flex gap-2">
              <span className="px-2 py-1 text-[10px] rounded bg-accent-red/10 text-accent-red flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-red"></div> Threat
              </span>
              <span className="px-2 py-1 text-[10px] rounded bg-accent-blue/10 text-accent-blue flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-blue"></div> Drone
              </span>
              <span className="px-2 py-1 text-[10px] rounded bg-accent-green/10 text-accent-green flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-green"></div> Sensor
              </span>
            </div>
          </div>
          
          {/* Simulated Map */}
          <div className="relative h-[320px] rounded-lg bg-navy-900 border border-navy-600 overflow-hidden">
            {/* Grid overlay */}
            <div className="absolute inset-0 opacity-20" style={{
              backgroundImage: 'linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)',
              backgroundSize: '40px 40px'
            }} />
            
            {/* Pipeline line */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 320">
              <path d="M 50 160 Q 200 100 350 180 T 650 140 L 750 160" fill="none" stroke="#3b82f6" strokeWidth="3" opacity="0.6" />
              <path d="M 50 160 Q 200 100 350 180 T 650 140 L 750 160" fill="none" stroke="#06b6d4" strokeWidth="1" strokeDasharray="5 5" opacity="0.8" />
            </svg>

            {/* Threat markers */}
            <div className="absolute top-[30%] left-[60%] animate-pulse-glow">
              <div className="relative">
                <div className="w-4 h-4 rounded-full bg-accent-red/30 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-accent-red"></div>
                </div>
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                  <span className="text-[9px] bg-accent-red/20 text-accent-red px-1.5 py-0.5 rounded">TH-001</span>
                </div>
              </div>
            </div>

            <div className="absolute top-[55%] left-[35%] animate-pulse-glow">
              <div className="relative">
                <div className="w-4 h-4 rounded-full bg-accent-amber/30 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-accent-amber"></div>
                </div>
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                  <span className="text-[9px] bg-accent-amber/20 text-accent-amber px-1.5 py-0.5 rounded">TH-002</span>
                </div>
              </div>
            </div>

            <div className="absolute top-[40%] left-[15%]">
              <div className="w-3 h-3 rounded-full bg-accent-blue/30 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-blue"></div>
              </div>
            </div>

            {/* Drone icons */}
            <div className="absolute top-[25%] left-[55%]">
              <Plane className="w-4 h-4 text-accent-cyan rotate-45" />
            </div>
            <div className="absolute top-[60%] left-[40%]">
              <Plane className="w-4 h-4 text-accent-cyan -rotate-12" />
            </div>

            {/* Sensor nodes */}
            {[20, 35, 50, 65, 80].map((left, i) => (
              <div key={i} className="absolute" style={{ left: `${left}%`, top: `${45 + Math.sin(i) * 10}%` }}>
                <Radio className="w-3 h-3 text-accent-green" />
              </div>
            ))}

            {/* Satellite coverage area */}
            <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2 py-1 rounded bg-navy-800/80 border border-navy-600">
              <Satellite className="w-3 h-3 text-accent-purple" />
              <span className="text-[9px] text-gray-400">SAT-2 Coverage</span>
            </div>

            {/* KM markers */}
            <div className="absolute bottom-2 left-4 text-[9px] text-gray-500 font-mono">KM 0</div>
            <div className="absolute bottom-2 left-1/4 text-[9px] text-gray-500 font-mono">KM 600</div>
            <div className="absolute bottom-2 left-1/2 text-[9px] text-gray-500 font-mono">KM 1200</div>
            <div className="absolute bottom-2 right-1/4 text-[9px] text-gray-500 font-mono">KM 1800</div>
            <div className="absolute bottom-2 right-4 text-[9px] text-gray-500 font-mono">KM 2450</div>
          </div>
        </motion.div>

        {/* Surveillance Feeds */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-panel rounded-xl p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Active Surveillance Feeds</h3>
          <div className="space-y-3">
            {surveillanceFeeds.map((feed) => (
              <div key={feed.id} className={`p-3 rounded-lg border transition-colors ${feed.threat ? 'border-accent-red/30 bg-accent-red/5' : 'border-navy-600 bg-navy-700/30'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {feed.type === 'aerial' && <Plane className="w-3.5 h-3.5 text-accent-cyan" />}
                    {feed.type === 'satellite' && <Satellite className="w-3.5 h-3.5 text-accent-purple" />}
                    {feed.type === 'ground' && <Radio className="w-3.5 h-3.5 text-accent-green" />}
                    <span className="text-xs text-white">{feed.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-green"></div>
                    <span className="text-[10px] text-accent-green">LIVE</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] text-gray-500">{feed.coverage}</span>
                  {feed.battery && (
                    <span className={`text-[10px] font-mono ${feed.battery < 30 ? 'text-accent-red' : 'text-gray-400'}`}>
                      🔋 {feed.battery}%
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Threats */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">Active Threats</h3>
            <Bell className="w-4 h-4 text-accent-red animate-pulse" />
          </div>
          <div className="space-y-3">
            {activeThreats.map((threat) => (
              <div 
                key={threat.id} 
                onClick={() => setSelectedThreat(threat)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedThreat.id === threat.id ? 'border-accent-blue/50 bg-accent-blue/5' : 'border-navy-600 hover:border-navy-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      threat.severity === 'high' ? 'bg-accent-red' : threat.severity === 'medium' ? 'bg-accent-amber' : 'bg-accent-blue'
                    }`} />
                    <span className="text-xs text-white font-medium">{threat.type}</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] rounded-full ${
                    threat.status === 'tracking' ? 'bg-accent-red/10 text-accent-red' :
                    threat.status === 'responding' ? 'bg-accent-amber/10 text-accent-amber' :
                    threat.status === 'interdicted' ? 'bg-accent-green/10 text-accent-green' :
                    'bg-accent-blue/10 text-accent-blue'
                  }`}>
                    {threat.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-2 text-[10px] text-gray-500">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{threat.location}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{threat.detected}</span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] text-gray-500">Source: {threat.source}</span>
                  <span className="text-[10px] text-gray-400">Confidence: <span className="text-white font-mono">{threat.confidence}%</span></span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Response Timeline & Chart */}
        <div className="space-y-6">
          {/* Threat Timeline Chart */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="glass-panel rounded-xl p-5"
          >
            <h3 className="text-sm font-semibold text-white mb-3">24h Threat Detection Timeline</h3>
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={threatTimeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="time" stroke="#6b7280" fontSize={10} />
                <YAxis stroke="#6b7280" fontSize={10} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="threats" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Response Log */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
            className="glass-panel rounded-xl p-5"
          >
            <h3 className="text-sm font-semibold text-white mb-3">Response Activity Log</h3>
            <div className="space-y-2">
              {responseLog.map((log, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-accent-blue mt-1"></div>
                    {i < responseLog.length - 1 && <div className="w-px h-6 bg-navy-600 mt-1"></div>}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-300">{log.action}</p>
                    <span className="text-[10px] text-gray-500">{log.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
