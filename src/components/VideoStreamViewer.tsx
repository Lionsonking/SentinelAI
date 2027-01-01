import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Video, Radio, MapPin, Battery, 
  Signal, Play, Pause, Maximize2,
  Camera, Image, Upload, AlertCircle,
  CheckCircle, Wifi, WifiOff, Settings
} from 'lucide-react';

interface DroneStream {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'connecting' | 'error';
  videoUrl: string;
  telemetry: {
    latitude: number;
    longitude: number;
    altitude: number;
    battery: number;
    signal: number;
    speed: number;
    heading: number;
  };
  lastUpdate: Date;
}

interface VideoStreamViewerProps {
  stream: DroneStream;
  onDisconnect: (id: string) => void;
}

export default function VideoStreamViewer({ stream, onDisconnect }: VideoStreamViewerProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="glass-panel rounded-xl overflow-hidden">
      {/* Video Header */}
      <div className="flex items-center justify-between p-3 border-b border-navy-600 bg-navy-800/50">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${
            stream.status === 'connected' ? 'bg-accent-green animate-pulse' :
            stream.status === 'connecting' ? 'bg-accent-amber animate-pulse' :
            stream.status === 'error' ? 'bg-accent-red' : 'bg-gray-500'
          }`} />
          <span className="text-sm font-medium text-white">{stream.name}</span>
          <span className="text-[10px] text-gray-400 font-mono">
            {stream.status.toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400 font-mono">
            {currentTime.toLocaleTimeString()}
          </span>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded hover:bg-navy-700 transition-colors"
          >
            <Maximize2 className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={() => onDisconnect(stream.id)}
            className="p-1.5 rounded hover:bg-accent-red/10 transition-colors"
          >
            <WifiOff className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Video Area */}
      <div className="relative aspect-video bg-black">
        {stream.status === 'connected' ? (
          <>
            {/* Simulated video feed with overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900">
              {/* Grid overlay */}
              <div className="absolute inset-0 opacity-20" style={{
                backgroundImage: 'linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)',
                backgroundSize: '40px 40px'
              }} />
              
              {/* Simulated terrain */}
              <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-green-900/30 to-transparent" />
              
              {/* Pipeline visualization */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 450">
                <path 
                  d="M 100 250 Q 300 200 500 280 T 700 240" 
                  fill="none" 
                  stroke="#3b82f6" 
                  strokeWidth="4" 
                  opacity="0.6"
                />
                <path 
                  d="M 100 250 Q 300 200 500 280 T 700 240" 
                  fill="none" 
                  stroke="#06b6d4" 
                  strokeWidth="2" 
                  strokeDasharray="8 4"
                  opacity="0.8"
                />
              </svg>

              {/* Crosshair */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="w-16 h-16 border-2 border-accent-cyan/50 rounded-full" />
                <div className="absolute top-1/2 left-0 w-full h-px bg-accent-cyan/50" />
                <div className="absolute top-0 left-1/2 w-px h-full bg-accent-cyan/50" />
              </div>

              {/* HUD Overlay */}
              <div className="absolute top-4 left-4 space-y-1">
                <div className="text-[10px] text-accent-cyan font-mono">
                  ALT: {stream.telemetry.altitude.toFixed(1)}m
                </div>
                <div className="text-[10px] text-accent-cyan font-mono">
                  SPD: {stream.telemetry.speed.toFixed(1)}m/s
                </div>
                <div className="text-[10px] text-accent-cyan font-mono">
                  HDG: {stream.telemetry.heading.toFixed(0)}°
                </div>
              </div>

              <div className="absolute top-4 right-4 space-y-1 text-right">
                <div className="text-[10px] text-accent-cyan font-mono">
                  LAT: {stream.telemetry.latitude.toFixed(6)}
                </div>
                <div className="text-[10px] text-accent-cyan font-mono">
                  LON: {stream.telemetry.longitude.toFixed(6)}
                </div>
                <div className="text-[10px] text-accent-green font-mono">
                  REC ● {currentTime.toLocaleTimeString()}
                </div>
              </div>

              {/* Battery indicator */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <Battery className={`w-4 h-4 ${stream.telemetry.battery < 20 ? 'text-accent-red' : 'text-accent-green'}`} />
                <span className={`text-[10px] font-mono ${stream.telemetry.battery < 20 ? 'text-accent-red' : 'text-accent-green'}`}>
                  {stream.telemetry.battery}%
                </span>
              </div>

              {/* Signal strength */}
              <div className="absolute bottom-4 right-4 flex items-center gap-2">
                <Signal className={`w-4 h-4 ${stream.telemetry.signal < 50 ? 'text-accent-amber' : 'text-accent-green'}`} />
                <span className={`text-[10px] font-mono ${stream.telemetry.signal < 50 ? 'text-accent-amber' : 'text-accent-green'}`}>
                  {stream.telemetry.signal}%
                </span>
              </div>
            </div>
          </>
        ) : stream.status === 'connecting' ? (
          <div className="absolute inset-0 flex items-center justify-center bg-navy-900">
            <div className="text-center">
              <div className="w-12 h-12 border-3 border-accent-blue border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-sm text-gray-300">Connecting to stream...</p>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-navy-900">
            <div className="text-center">
              <WifiOff className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-sm text-gray-400">Stream disconnected</p>
              <button className="mt-3 px-4 py-2 rounded-lg bg-accent-blue hover:bg-accent-blue/80 text-white text-xs transition-colors">
                Reconnect
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between p-3 border-t border-navy-600 bg-navy-800/50">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 rounded-lg bg-navy-700 hover:bg-navy-600 transition-colors"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 text-white" />
            ) : (
              <Play className="w-4 h-4 text-white" />
            )}
          </button>
          <button className="p-2 rounded-lg bg-navy-700 hover:bg-navy-600 transition-colors">
            <Camera className="w-4 h-4 text-white" />
          </button>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-gray-400">
          <span>H.264</span>
          <span>1080p</span>
          <span>30fps</span>
        </div>
      </div>
    </div>
  );
}
