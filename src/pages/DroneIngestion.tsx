import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Plane, Video, Image, Database, 
  Plus, Settings, Wifi, WifiOff,
  Camera, Upload, AlertCircle,
  CheckCircle, X, Save, MapPin,
  Battery, Signal, Activity
} from 'lucide-react';
import VideoStreamViewer from '../components/VideoStreamViewer';
import DroneTelemetry from '../components/DroneTelemetry';
import FileUpload from '../components/FileUpload';

interface Drone {
  id: string;
  name: string;
  model: string;
  status: 'active' | 'idle' | 'maintenance' | 'offline';
  battery: number;
  signal: number;
  location: { lat: number; lng: number };
  mission: string;
  lastSeen: Date;
}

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

const mockDrones: Drone[] = [
  {
    id: 'drone-001',
    name: 'Alpha-3',
    model: 'DJI Matrice 300 RTK',
    status: 'active',
    battery: 78,
    signal: 92,
    location: { lat: 40.7128, lng: -74.0060 },
    mission: 'Pipeline Inspection Sector 7',
    lastSeen: new Date()
  },
  {
    id: 'drone-002',
    name: 'Bravo-1',
    model: 'Skydio X2D',
    status: 'active',
    battery: 85,
    signal: 88,
    location: { lat: 40.7580, lng: -73.9855 },
    mission: 'Surveillance Patrol Sector 12',
    lastSeen: new Date()
  },
  {
    id: 'drone-003',
    name: 'Charlie-2',
    model: 'Autel EVO II Pro',
    status: 'idle',
    battery: 100,
    signal: 0,
    location: { lat: 40.7489, lng: -73.9680 },
    mission: 'Standby',
    lastSeen: new Date(Date.now() - 3600000)
  },
  {
    id: 'drone-004',
    name: 'Delta-4',
    model: 'DJI Mavic 3 Enterprise',
    status: 'maintenance',
    battery: 45,
    signal: 0,
    location: { lat: 40.7282, lng: -73.7949 },
    mission: 'Maintenance - Motor Replacement',
    lastSeen: new Date(Date.now() - 7200000)
  }
];

const mockStreams: DroneStream[] = [
  {
    id: 'stream-001',
    name: 'Alpha-3 Live Feed',
    status: 'connected',
    videoUrl: 'rtmp://drone-alpha-3/live',
    telemetry: {
      latitude: 40.7128,
      longitude: -74.0060,
      altitude: 120,
      battery: 78,
      signal: 92,
      speed: 15.3,
      heading: 245
    },
    lastUpdate: new Date()
  },
  {
    id: 'stream-002',
    name: 'Bravo-1 Live Feed',
    status: 'connected',
    videoUrl: 'rtmp://drone-bravo-1/live',
    telemetry: {
      latitude: 40.7580,
      longitude: -73.9855,
      altitude: 85,
      battery: 85,
      signal: 88,
      speed: 12.7,
      heading: 180
    },
    lastUpdate: new Date()
  }
];

export default function DroneIngestion() {
  const [drones, setDrones] = useState<Drone[]>(mockDrones);
  const [streams, setStreams] = useState<DroneStream[]>(mockStreams);
  const [selectedDrone, setSelectedDrone] = useState<Drone | null>(mockDrones[0]);
  const [showAddDroneModal, setShowAddDroneModal] = useState(false);
  const [showConnectStreamModal, setShowConnectStreamModal] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<any[]>([]);
  const [imageHeaders, setImageHeaders] = useState<string[]>([]);

  const [newDrone, setNewDrone] = useState({
    name: '',
    model: '',
    streamUrl: '',
    telemetryEndpoint: ''
  });

  const handleImageUpload = (data: any[], headers: string[]) => {
    setUploadedImages(data);
    setImageHeaders(headers);
  };

  const handleDisconnectStream = (streamId: string) => {
    setStreams(streams.map(s => 
      s.id === streamId ? { ...s, status: 'disconnected' as const } : s
    ));
  };

  const handleAddDrone = () => {
    const drone: Drone = {
      id: `drone-${Date.now()}`,
      name: newDrone.name,
      model: newDrone.model,
      status: 'idle',
      battery: 100,
      signal: 0,
      location: { lat: 0, lng: 0 },
      mission: 'Standby',
      lastSeen: new Date()
    };
    setDrones([...drones, drone]);
    setShowAddDroneModal(false);
    setNewDrone({ name: '', model: '', streamUrl: '', telemetryEndpoint: '' });
  };

  const handleConnectStream = (droneId: string) => {
    const drone = drones.find(d => d.id === droneId);
    if (!drone) return;

    const stream: DroneStream = {
      id: `stream-${Date.now()}`,
      name: `${drone.name} Live Feed`,
      status: 'connecting',
      videoUrl: newDrone.streamUrl,
      telemetry: {
        latitude: drone.location.lat,
        longitude: drone.location.lng,
        altitude: 0,
        battery: drone.battery,
        signal: 0,
        speed: 0,
        heading: 0
      },
      lastUpdate: new Date()
    };

    setStreams([...streams, stream]);
    setShowConnectStreamModal(false);

    // Simulate connection
    setTimeout(() => {
      setStreams(prev => prev.map(s => 
        s.id === stream.id ? { ...s, status: 'connected' as const } : s
      ));
    }, 2000);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Plane className="w-7 h-7 text-accent-cyan" />
            Drone Data Ingestion Engine
          </h1>
          <p className="text-sm text-gray-400 mt-1">Real-time video streaming, image processing, and telemetry integration</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddDroneModal(true)}
            className="px-4 py-2.5 rounded-lg bg-accent-cyan hover:bg-accent-cyan/80 text-white text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Drone
          </button>
          <button
            onClick={() => setShowConnectStreamModal(true)}
            className="px-4 py-2.5 rounded-lg bg-accent-blue hover:bg-accent-blue/80 text-white text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Video className="w-4 h-4" />
            Connect Stream
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { label: 'Active Drones', value: drones.filter(d => d.status === 'active').length.toString(), icon: Plane, color: 'cyan' },
          { label: 'Live Streams', value: streams.filter(s => s.status === 'connected').length.toString(), icon: Video, color: 'blue' },
          { label: 'Images Processed', value: '1,247', icon: Image, color: 'green' },
          { label: 'Data Ingested', value: '4.2 GB', icon: Database, color: 'purple' },
          { label: 'Avg Latency', value: '45ms', icon: Activity, color: 'amber' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg bg-accent-${stat.color}/10 flex items-center justify-center`}>
                <stat.icon className={`w-4.5 h-4.5 text-accent-${stat.color}`} />
              </div>
              <div>
                <p className="text-lg font-bold text-white">{stat.value}</p>
                <p className="text-[10px] text-gray-400">{stat.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Live Video Streams */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Video className="w-5 h-5 text-accent-blue" />
          Live Video Feeds
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {streams.map((stream) => (
            <VideoStreamViewer
              key={stream.id}
              stream={stream}
              onDisconnect={handleDisconnectStream}
            />
          ))}
        </div>
      </motion.div>

      {/* Drone Fleet & Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Drone Fleet */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-panel rounded-xl p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Plane className="w-4 h-4 text-accent-cyan" />
            Drone Fleet
          </h3>
          <div className="space-y-3">
            {drones.map((drone) => (
              <div
                key={drone.id}
                onClick={() => setSelectedDrone(drone)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedDrone?.id === drone.id
                    ? 'border-accent-blue/50 bg-accent-blue/5'
                    : 'border-navy-600 hover:border-navy-500'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      drone.status === 'active' ? 'bg-accent-green animate-pulse' :
                      drone.status === 'idle' ? 'bg-accent-blue' :
                      drone.status === 'maintenance' ? 'bg-accent-amber' : 'bg-gray-500'
                    }`} />
                    <span className="text-xs font-medium text-white">{drone.name}</span>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                    drone.status === 'active' ? 'bg-accent-green/10 text-accent-green' :
                    drone.status === 'idle' ? 'bg-accent-blue/10 text-accent-blue' :
                    drone.status === 'maintenance' ? 'bg-accent-amber/10 text-accent-amber' :
                    'bg-gray-700/50 text-gray-400'
                  }`}>
                    {drone.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 mb-2">{drone.model}</p>
                <div className="flex items-center gap-3 text-[10px]">
                  <span className="flex items-center gap-1">
                    <Battery className={`w-3 h-3 ${drone.battery < 20 ? 'text-accent-red' : 'text-accent-green'}`} />
                    {drone.battery}%
                  </span>
                  <span className="flex items-center gap-1">
                    <Signal className={`w-3 h-3 ${drone.signal < 50 ? 'text-accent-amber' : 'text-accent-green'}`} />
                    {drone.signal}%
                  </span>
                </div>
                <p className="text-[10px] text-gray-500 mt-2 truncate">{drone.mission}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Telemetry */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2"
        >
          {selectedDrone && (
            <DroneTelemetry droneId={selectedDrone.id} droneName={selectedDrone.name} />
          )}
        </motion.div>
      </div>

      {/* Image Upload & Processing */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-panel rounded-xl p-5"
      >
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Image className="w-4 h-4 text-accent-green" />
          Image Data Upload
        </h3>
        <p className="text-xs text-gray-400 mb-4">
          Upload drone-captured images for analysis (supports JPG, PNG, TIFF, GeoTIFF)
        </p>
        <FileUpload 
          onFileSelect={handleImageUpload} 
          accept=".jpg,.jpeg,.png,.tiff,.tif,.csv"
          maxSize={50}
        />
      </motion.div>

      {/* Add Drone Modal */}
      {showAddDroneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel rounded-xl p-6 w-full max-w-lg mx-4"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-white">Add New Drone</h3>
              <button onClick={() => setShowAddDroneModal(false)} className="p-1 rounded hover:bg-navy-700">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Drone Name</label>
                <input
                  type="text"
                  value={newDrone.name}
                  onChange={(e) => setNewDrone({ ...newDrone, name: e.target.value })}
                  placeholder="e.g., Echo-5"
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Model</label>
                <select
                  value={newDrone.model}
                  onChange={(e) => setNewDrone({ ...newDrone, model: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white focus:outline-none focus:border-accent-blue"
                >
                  <option value="">Select model...</option>
                  <option value="DJI Matrice 300 RTK">DJI Matrice 300 RTK</option>
                  <option value="DJI Mavic 3 Enterprise">DJI Mavic 3 Enterprise</option>
                  <option value="Skydio X2D">Skydio X2D</option>
                  <option value="Autel EVO II Pro">Autel EVO II Pro</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Video Stream URL</label>
                <input
                  type="url"
                  value={newDrone.streamUrl}
                  onChange={(e) => setNewDrone({ ...newDrone, streamUrl: e.target.value })}
                  placeholder="rtmp://..."
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Telemetry Endpoint</label>
                <input
                  type="url"
                  value={newDrone.telemetryEndpoint}
                  onChange={(e) => setNewDrone({ ...newDrone, telemetryEndpoint: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue"
                />
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-navy-600">
                <button
                  onClick={handleAddDrone}
                  disabled={!newDrone.name || !newDrone.model}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-accent-cyan hover:bg-accent-cyan/80 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  Add Drone
                </button>
                <button
                  onClick={() => setShowAddDroneModal(false)}
                  className="px-4 py-2.5 rounded-lg bg-navy-700 hover:bg-navy-600 text-gray-300 text-sm transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Connect Stream Modal */}
      {showConnectStreamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel rounded-xl p-6 w-full max-w-lg mx-4"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-white">Connect Video Stream</h3>
              <button onClick={() => setShowConnectStreamModal(false)} className="p-1 rounded hover:bg-navy-700">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Select Drone</label>
                <select
                  value={newDrone.name}
                  onChange={(e) => setNewDrone({ ...newDrone, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white focus:outline-none focus:border-accent-blue"
                >
                  <option value="">Select drone...</option>
                  {drones.filter(d => d.status === 'active' || d.status === 'idle').map(drone => (
                    <option key={drone.id} value={drone.id}>{drone.name} - {drone.model}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Stream URL</label>
                <input
                  type="url"
                  value={newDrone.streamUrl}
                  onChange={(e) => setNewDrone({ ...newDrone, streamUrl: e.target.value })}
                  placeholder="rtmp://drone-feed/live"
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue"
                />
                <p className="text-[10px] text-gray-500 mt-1">Supported: RTMP, RTSP, HLS, WebRTC</p>
              </div>

              <div className="p-3 rounded-lg bg-navy-700/30 border border-navy-600">
                <p className="text-xs text-gray-400 font-medium mb-2">Stream Configuration</p>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div>
                    <span className="text-gray-500">Codec:</span>
                    <span className="text-white ml-2">H.264</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Resolution:</span>
                    <span className="text-white ml-2">1080p</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Frame Rate:</span>
                    <span className="text-white ml-2">30 fps</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Bitrate:</span>
                    <span className="text-white ml-2">4 Mbps</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-navy-600">
                <button
                  onClick={() => handleConnectStream(newDrone.name)}
                  disabled={!newDrone.name || !newDrone.streamUrl}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-accent-blue hover:bg-accent-blue/80 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Wifi className="w-4 h-4" />
                  Connect Stream
                </button>
                <button
                  onClick={() => setShowConnectStreamModal(false)}
                  className="px-4 py-2.5 rounded-lg bg-navy-700 hover:bg-navy-600 text-gray-300 text-sm transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
