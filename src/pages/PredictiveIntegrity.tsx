import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, AlertTriangle, CheckCircle, Clock, 
  TrendingUp, Thermometer, Gauge, Droplets,
  ArrowUpRight, Cpu, Activity, Zap
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, Legend } from 'recharts';

const failurePredictions = [
  { id: 'FP-001', component: 'Valve Station 12', risk: 'High', probability: 87, timeframe: '3-5 days', type: 'Pressure valve degradation', status: 'critical' },
  { id: 'FP-002', component: 'Pipe Segment PS-445', risk: 'High', probability: 78, timeframe: '7-10 days', type: 'Corrosion acceleration', status: 'critical' },
  { id: 'FP-003', component: 'Pump Station 7', risk: 'Medium', probability: 62, timeframe: '14-21 days', type: 'Bearing wear detected', status: 'warning' },
  { id: 'FP-004', component: 'Flow Meter FM-203', risk: 'Medium', probability: 55, timeframe: '21-30 days', type: 'Calibration drift', status: 'warning' },
  { id: 'FP-005', component: 'Compressor Unit 3', risk: 'Low', probability: 34, timeframe: '30-45 days', type: 'Vibration anomaly', status: 'monitoring' },
];

const sensorReadings = [
  { time: '00:00', vibration: 2.3, corrosion: 0.12, pressure: 1420, temp: 62 },
  { time: '02:00', vibration: 2.4, corrosion: 0.12, pressure: 1418, temp: 61 },
  { time: '04:00', vibration: 2.5, corrosion: 0.13, pressure: 1415, temp: 60 },
  { time: '06:00', vibration: 2.8, corrosion: 0.13, pressure: 1422, temp: 61 },
  { time: '08:00', vibration: 3.1, corrosion: 0.14, pressure: 1430, temp: 64 },
  { time: '10:00', vibration: 3.4, corrosion: 0.14, pressure: 1428, temp: 65 },
  { time: '12:00', vibration: 3.6, corrosion: 0.15, pressure: 1425, temp: 66 },
  { time: '14:00', vibration: 3.9, corrosion: 0.15, pressure: 1420, temp: 67 },
  { time: '16:00', vibration: 4.2, corrosion: 0.16, pressure: 1418, temp: 65 },
  { time: '18:00', vibration: 4.5, corrosion: 0.16, pressure: 1422, temp: 64 },
  { time: '20:00', vibration: 4.3, corrosion: 0.17, pressure: 1425, temp: 63 },
  { time: '22:00', vibration: 4.1, corrosion: 0.17, pressure: 1423, temp: 62 },
];

const mlModelPerformance = [
  { name: 'Accuracy', value: 94.2, fill: '#10b981' },
  { name: 'Precision', value: 91.8, fill: '#3b82f6' },
  { name: 'Recall', value: 89.5, fill: '#8b5cf6' },
  { name: 'F1 Score', value: 90.6, fill: '#06b6d4' },
];

const maintenanceSchedule = [
  { task: 'Replace pressure valve VS-12', priority: 'critical', due: '2 days', assigned: 'Team Alpha' },
  { task: 'Corrosion treatment PS-445', priority: 'critical', due: '5 days', assigned: 'Team Bravo' },
  { task: 'Bearing inspection Pump 7', priority: 'high', due: '12 days', assigned: 'Team Charlie' },
  { task: 'Recalibrate flow meter FM-203', priority: 'medium', due: '18 days', assigned: 'Team Delta' },
  { task: 'Vibration analysis Compressor 3', priority: 'low', due: '28 days', assigned: 'Team Echo' },
];

export default function PredictiveIntegrity() {
  const [selectedPrediction, setSelectedPrediction] = useState(failurePredictions[0]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Shield className="w-7 h-7 text-accent-green" />
            Predictive Integrity & Maintenance
          </h1>
          <p className="text-sm text-gray-400 mt-1">ML-powered failure prediction & proactive maintenance scheduling</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="glass-panel rounded-lg px-3 py-2 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-accent-purple" />
            <span className="text-xs text-gray-300">ML Model v3.2</span>
          </div>
          <div className="glass-panel rounded-lg px-3 py-2 flex items-center gap-2">
            <Activity className="w-4 h-4 text-accent-green" />
            <span className="text-xs text-accent-green">Active</span>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Failures Prevented', value: '23', sub: 'This quarter', icon: CheckCircle, color: 'green' },
          { label: 'Avg. Lead Time', value: '14 days', sub: 'Before failure', icon: Clock, color: 'blue' },
          { label: 'Cost Savings', value: '$4.2M', sub: 'vs reactive maintenance', icon: TrendingUp, color: 'cyan' },
          { label: 'Active Predictions', value: '5', sub: '2 critical, 2 warning', icon: AlertTriangle, color: 'amber' },
        ].map((kpi, i) => (
          <motion.div 
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-panel rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg bg-accent-${kpi.color}/10 flex items-center justify-center`}>
                <kpi.icon className={`w-4.5 h-4.5 text-accent-${kpi.color}`} />
              </div>
              <div>
                <p className="text-lg font-bold text-white">{kpi.value}</p>
                <p className="text-[10px] text-gray-400">{kpi.label}</p>
              </div>
            </div>
            <p className="text-[10px] text-gray-500 mt-2">{kpi.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sensor Trend Analysis */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass-panel rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Degradation Trend Analysis</h3>
              <p className="text-xs text-gray-400">Vibration & corrosion rate monitoring</p>
            </div>
            <div className="flex gap-2">
              <span className="px-2 py-1 text-[10px] rounded bg-accent-red/10 text-accent-red">Vibration</span>
              <span className="px-2 py-1 text-[10px] rounded bg-accent-amber/10 text-accent-amber">Corrosion Rate</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={sensorReadings}>
              <defs>
                <linearGradient id="vibGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="corGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="time" stroke="#6b7280" fontSize={11} />
              <YAxis stroke="#6b7280" fontSize={11} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px' }} />
              <Area type="monotone" dataKey="vibration" stroke="#ef4444" fill="url(#vibGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="corrosion" stroke="#f59e0b" fill="url(#corGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="mt-3 p-3 rounded-lg bg-accent-red/5 border border-accent-red/20">
            <p className="text-xs text-accent-red flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span><strong>Anomaly Detected:</strong> Vibration levels at Valve Station 12 exceeding threshold by 40%. ML model predicts valve failure within 3-5 days.</span>
            </p>
          </div>
        </motion.div>

        {/* ML Model Performance */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-panel rounded-xl p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">ML Model Performance</h3>
          <div className="space-y-4">
            {mlModelPerformance.map((metric) => (
              <div key={metric.name} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-300">{metric.name}</span>
                  <span className="text-xs font-mono text-white">{metric.value}%</span>
                </div>
                <div className="h-2 bg-navy-700 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.value}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: metric.fill }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-navy-600 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Training Data Points</span>
              <span className="text-white font-mono">2.4M</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Last Retrained</span>
              <span className="text-white font-mono">2 hrs ago</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">False Positive Rate</span>
              <span className="text-accent-green font-mono">3.2%</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Failure Predictions Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="glass-panel rounded-xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Active Failure Predictions</h3>
          <div className="flex gap-2">
            <span className="px-2 py-1 text-[10px] rounded-full bg-accent-red/10 text-accent-red">2 Critical</span>
            <span className="px-2 py-1 text-[10px] rounded-full bg-accent-amber/10 text-accent-amber">2 Warning</span>
            <span className="px-2 py-1 text-[10px] rounded-full bg-accent-blue/10 text-accent-blue">1 Monitoring</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-navy-600">
                <th className="text-left py-3 px-3 text-gray-400 font-medium">ID</th>
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Component</th>
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Failure Mode</th>
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Probability</th>
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Timeframe</th>
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {failurePredictions.map((pred) => (
                <tr key={pred.id} className="border-b border-navy-700 hover:bg-navy-700/50 transition-colors cursor-pointer">
                  <td className="py-3 px-3 font-mono text-gray-300">{pred.id}</td>
                  <td className="py-3 px-3 text-white">{pred.component}</td>
                  <td className="py-3 px-3 text-gray-400">{pred.type}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-navy-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${pred.probability > 75 ? 'bg-accent-red' : pred.probability > 50 ? 'bg-accent-amber' : 'bg-accent-blue'}`}
                          style={{ width: `${pred.probability}%` }}
                        />
                      </div>
                      <span className="font-mono text-gray-300">{pred.probability}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-gray-400">{pred.timeframe}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                      pred.status === 'critical' ? 'bg-accent-red/10 text-accent-red' : 
                      pred.status === 'warning' ? 'bg-accent-amber/10 text-accent-amber' : 
                      'bg-accent-blue/10 text-accent-blue'
                    }`}>
                      {pred.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Maintenance Schedule */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        className="glass-panel rounded-xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Recommended Maintenance Schedule</h3>
          <button className="text-xs text-accent-blue hover:text-accent-cyan transition-colors">Export Schedule →</button>
        </div>
        <div className="space-y-3">
          {maintenanceSchedule.map((task, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-navy-700/30 hover:bg-navy-700/60 transition-colors">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                task.priority === 'critical' ? 'bg-accent-red/10' : 
                task.priority === 'high' ? 'bg-accent-amber/10' : 
                task.priority === 'medium' ? 'bg-accent-blue/10' : 'bg-gray-700/50'
              }`}>
                <Zap className={`w-4 h-4 ${
                  task.priority === 'critical' ? 'text-accent-red' : 
                  task.priority === 'high' ? 'text-accent-amber' : 
                  task.priority === 'medium' ? 'text-accent-blue' : 'text-gray-400'
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white truncate">{task.task}</p>
                <p className="text-[10px] text-gray-500">{task.assigned}</p>
              </div>
              <div className="text-right">
                <p className={`text-xs font-mono ${
                  task.priority === 'critical' ? 'text-accent-red' : 
                  task.priority === 'high' ? 'text-accent-amber' : 'text-gray-400'
                }`}>{task.due}</p>
                <p className="text-[10px] text-gray-500 uppercase">{task.priority}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
