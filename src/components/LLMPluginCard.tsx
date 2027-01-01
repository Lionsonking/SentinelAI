import { useState } from 'react';
import { 
  Cpu, Power, Settings, Trash2, 
  CheckCircle, XCircle, AlertCircle,
  Key, Globe, Zap
} from 'lucide-react';

interface LLMPlugin {
  id: string;
  name: string;
  provider: string;
  model: string;
  apiKey: string;
  endpoint?: string;
  status: 'connected' | 'disconnected' | 'error';
  enabled: boolean;
  description: string;
  capabilities: string[];
  lastUsed?: string;
  processingCount: number;
}

interface LLMPluginCardProps {
  plugin: LLMPlugin;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onConfigure: (plugin: LLMPlugin) => void;
}

export default function LLMPluginCard({ plugin, onToggle, onDelete, onConfigure }: LLMPluginCardProps) {
  const [showApiKey, setShowApiKey] = useState(false);

  const statusConfig = {
    connected: { icon: CheckCircle, color: 'text-accent-green', bg: 'bg-accent-green/10', label: 'Connected' },
    disconnected: { icon: XCircle, color: 'text-gray-400', bg: 'bg-gray-700/50', label: 'Disconnected' },
    error: { icon: AlertCircle, color: 'text-accent-red', bg: 'bg-accent-red/10', label: 'Error' },
  };

  const StatusIcon = statusConfig[plugin.status].icon;

  return (
    <div className={`glass-panel rounded-xl p-5 transition-all ${plugin.enabled ? 'border-accent-blue/20' : 'opacity-60'}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg ${plugin.enabled ? 'bg-accent-purple/10' : 'bg-navy-700'} flex items-center justify-center`}>
            <Cpu className={`w-5 h-5 ${plugin.enabled ? 'text-accent-purple' : 'text-gray-500'}`} />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">{plugin.name}</h4>
            <p className="text-[10px] text-gray-400">{plugin.provider} • {plugin.model}</p>
          </div>
        </div>
        <button
          onClick={() => onToggle(plugin.id)}
          className={`relative w-10 h-5 rounded-full transition-colors ${plugin.enabled ? 'bg-accent-green' : 'bg-navy-600'}`}
        >
          <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${plugin.enabled ? 'left-5.5' : 'left-0.5'}`} />
        </button>
      </div>

      {/* Description */}
      <p className="text-xs text-gray-400 mb-3">{plugin.description}</p>

      {/* Capabilities */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {plugin.capabilities.map((cap) => (
          <span key={cap} className="px-2 py-0.5 text-[9px] rounded-full bg-navy-700 text-gray-300">
            {cap}
          </span>
        ))}
      </div>

      {/* API Key */}
      <div className="mb-3 p-2 rounded-lg bg-navy-700/30 border border-navy-600">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Key className="w-3 h-3 text-gray-500" />
            <span className="text-[10px] text-gray-400">API Key</span>
          </div>
          <button onClick={() => setShowApiKey(!showApiKey)} className="text-[10px] text-accent-blue hover:text-accent-cyan">
            {showApiKey ? 'Hide' : 'Show'}
          </button>
        </div>
        <p className="text-[10px] font-mono text-gray-300 mt-1 truncate">
          {showApiKey ? plugin.apiKey : '••••••••••••••••' + plugin.apiKey.slice(-4)}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="p-2 rounded bg-navy-700/30">
          <p className="text-[10px] text-gray-500">Processed</p>
          <p className="text-xs font-bold text-white">{plugin.processingCount}</p>
        </div>
        <div className="p-2 rounded bg-navy-700/30">
          <p className="text-[10px] text-gray-500">Last Used</p>
          <p className="text-xs font-bold text-white">{plugin.lastUsed || 'Never'}</p>
        </div>
      </div>

      {/* Status & Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-navy-600">
        <div className="flex items-center gap-1.5">
          <StatusIcon className={`w-3.5 h-3.5 ${statusConfig[plugin.status].color}`} />
          <span className={`text-[10px] ${statusConfig[plugin.status].color}`}>
            {statusConfig[plugin.status].label}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onConfigure(plugin)}
            className="p-1.5 rounded hover:bg-navy-700 transition-colors"
            title="Configure"
          >
            <Settings className="w-3.5 h-3.5 text-gray-400" />
          </button>
          <button
            onClick={() => onDelete(plugin.id)}
            className="p-1.5 rounded hover:bg-accent-red/10 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-accent-red" />
          </button>
        </div>
      </div>
    </div>
  );
}
