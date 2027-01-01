import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, MapPin, Battery, Signal, 
  Gauge, Thermometer, Wind, AlertTriangle,
  CheckCircle, Clock
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface TelemetryData {
  timestamp: string;
  altitude: number;
  speed: number;
  battery: number;
  signal: number;
  temperature: number;
  vibration: number;
}

interface DroneTelemetryProps {
  droneId: string;
  droneName: string;
}

export default function DroneTelemetry({ droneId, droneName }: DroneTelemetryProps) {
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryData[]>([]);
  const [currentTelemetry, setCurrentTelemetry] = useState<TelemetryData>({
    timestamp: new Date().toISOString(),
    altitude: 120,
    speed: 15.3,
    battery: 78,
    signal: 92,
    temperature: 42,
    vibration: 2.4
  });

  // Simulate real-time telemetry updates
  useEffect(() => {
    const interval = setInterval(() => {
      const newTelemetry: TelemetryData = {
        timestamp: new Date().toISOString(),
        altitude: currentTelemetry.altitude + (Math.random() - 0.5) * 5,
        speed: Math.max(0, currentTelemetry.speed + (Math.random() - 0.5) * 2),
        battery: Math.max(0, currentTelemetry.battery - 0.1),
        signal: Math.min(100, Math.max(0, currentTelemetry.signal + (Math.random() - 0.5) * 5)),
        temperature: currentTelemetry.temperature + (Math.random() - 0.5) * 2,
        vibration: Math.max(0, currentTelemetry.vibration + (Math.random() - 0.5) * 0.5)
      };

      setCurrentTelemetry(newTelemetry);
      setTelemetryHistory(prev => [...prev.slice(-19), newTelemetry]);
    }, 2000);

    return () => clearInterval(interval);
  }, [currentTelemetry]);

  const getBatteryColor = (battery: number) => {
    if (battery > 50) return 'text-accent-green';
    if (battery > 20) return 'text-accent-amber';
    return 'text-accent-red';
  };

  const getSignalColor = (signal: number) => {
    if (signal > 70) return 'text-accent-green';
    if (signal > 40) return 'text-accent-amber';
    return 'text-accent-red';
  };

  return (
    <div className="glass-panel rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-accent-cyan" />
          <h3 className="text-sm font-semibold text-white">Real-Time Telemetry</h3>
          <span className="text-[10px] text-gray-400">{droneName}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse"></div>
          <span className="text-[10px] text-accent-green">LIVE</span>
        </div>
      </div>

      {/* Telemetry Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="p-3 rounded-lg bg-navy-700/30 border border-navy-600">
          <div className="flex items-center gap-2 mb-1">
            <MapPin className="w-4 h-4 text-accent-blue" />
            <span className="text-[10px] text-gray-400">Altitude</span>
          </div>
          <p className="text-lg font-bold text-white font-mono">
            {currentTelemetry.altitude.toFixed(1)}m
          </p>
        </div>

        <div className="p-3 rounded-lg bg-navy-700/30 border border-navy-600">
          <div className="flex items-center gap-2 mb-1">
            <Gauge className="w-4 h-4 text-accent-cyan" />
            <span className="text-[10px] text-gray-400">Speed</span>
          </div>
          <p className="text-lg font-bold text-white font-mono">
            {currentTelemetry.speed.toFixed(1)}m/s
          </p>
        </div>

        <div className="p-3 rounded-lg bg-navy-700/30 border border-navy-600">
          <div className="flex items-center gap-2 mb-1">
            <Battery className={`w-4 h-4 ${getBatteryColor(currentTelemetry.battery)}`} />
            <span className="text-[10px] text-gray-400">Battery</span>
          </div>
          <p className={`text-lg font-bold font-mono ${getBatteryColor(currentTelemetry.battery)}`}>
            {currentTelemetry.battery.toFixed(0)}%
          </p>
        </div>

        <div className="p-3 rounded-lg bg-navy-700/30 border border-navy-600">
          <div className="flex items-center gap-2 mb-1">
            <Signal className={`w-4 h-4 ${getSignalColor(currentTelemetry.signal)}`} />
            <span className="text-[10px] text-gray-400">Signal</span>
          </div>
          <p className={`text-lg font-bold font-mono ${getSignalColor(currentTelemetry.signal)}`}>
            {currentTelemetry.signal.toFixed(0)}%
          </p>
        </div>

        <div className="p-3 rounded-lg bg-navy-700/30 border border-navy-600">
          <div className="flex items-center gap-2 mb-1">
            <Thermometer className="w-4 h-4 text-accent-amber" />
            <span className="text-[10px] text-gray-400">Temp</span>
          </div>
          <p className="text-lg font-bold text-white font-mono">
            {currentTelemetry.temperature.toFixed(1)}°C
          </p>
        </div>

        <div className="p-3 rounded-lg bg-navy-700/30 border border-navy-600">
          <div className="flex items-center gap-2 mb-1">
            <Wind className="w-4 h-4 text-accent-purple" />
            <span className="text-[10px] text-gray-400">Vibration</span>
          </div>
          <p className="text-lg font-bold text-white font-mono">
            {currentTelemetry.vibration.toFixed(2)}mm/s
          </p>
        </div>

        <div className="p-3 rounded-lg bg-navy-700/30 border border-navy-600 col-span-2">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-[10px] text-gray-400">Last Update</span>
          </div>
          <p className="text-sm font-bold text-white font-mono">
            {new Date(currentTelemetry.timestamp).toLocaleTimeString()}
          </p>
        </div>
      </div>

      {/* Telemetry Chart */}
      <div className="mt-4">
        <h4 className="text-xs font-medium text-gray-400 mb-2">Altitude & Speed History</h4>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={telemetryHistory}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="timestamp" stroke="#6b7280" fontSize={10} tickFormatter={(val) => new Date(val).toLocaleTimeString().slice(0, -3)} />
            <YAxis stroke="#6b7280" fontSize={10} />
            <Tooltip 
              contentStyle={{ 
                background: '#111827', 
                border: '1px solid #374151', 
                borderRadius: '8px',
                fontSize: '11px'
              }} 
            />
            <Line type="monotone" dataKey="altitude" stroke="#3b82f6" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="speed" stroke="#06b6d4" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Alerts */}
      {currentTelemetry.battery < 20 && (
        <div className="mt-3 p-3 rounded-lg bg-accent-red/5 border border-accent-red/20">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-accent-red" />
            <span className="text-xs text-accent-red">Low battery warning - Return to base recommended</span>
          </div>
        </div>
      )}

      {currentTelemetry.vibration > 3.5 && (
        <div className="mt-3 p-3 rounded-lg bg-accent-amber/5 border border-accent-amber/20">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-accent-amber" />
            <span className="text-xs text-accent-amber">High vibration detected - Check motor condition</span>
          </div>
        </div>
      )}
    </div>
  );
}
