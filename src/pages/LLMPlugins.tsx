import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Cpu, Plus, Settings, Globe, 
  Key, Zap, CheckCircle, XCircle,
  AlertCircle, Trash2, X, Save,
  Server, Activity, TestTube
} from 'lucide-react';
import LLMPluginCard from '../components/LLMPluginCard';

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

const initialPlugins: LLMPlugin[] = [
  {
    id: '1',
    name: 'GPT-4 Pipeline Analyst',
    provider: 'OpenAI',
    model: 'gpt-4-turbo',
    apiKey: 'sk-proj-abc123def456ghi789jkl012mno345',
    endpoint: 'https://api.openai.com/v1',
    status: 'connected',
    enabled: true,
    description: 'Advanced analysis of pipeline sensor data with anomaly detection and predictive insights.',
    capabilities: ['Anomaly Detection', 'Predictive Analysis', 'Report Generation', 'Natural Language Q&A'],
    lastUsed: '2 min ago',
    processingCount: 1247,
  },
  {
    id: '2',
    name: 'Claude Security Assessor',
    provider: 'Anthropic',
    model: 'claude-3-opus',
    apiKey: 'sk-ant-api03-xyz789abc123def456ghi',
    endpoint: 'https://api.anthropic.com/v1',
    status: 'connected',
    enabled: true,
    description: 'Specialized threat assessment and security intelligence analysis from surveillance data.',
    capabilities: ['Threat Assessment', 'Pattern Recognition', 'Intelligence Reports', 'Risk Scoring'],
    lastUsed: '15 min ago',
    processingCount: 834,
  },
  {
    id: '3',
    name: 'Local LLaMA Inspector',
    provider: 'Meta (Self-Hosted)',
    model: 'llama-3-70b',
    apiKey: 'local-token-a1b2c3d4e5f6',
    endpoint: 'http://localhost:8080/v1',
    status: 'connected',
    enabled: true,
    description: 'On-premises model for sensitive data processing with zero external API calls.',
    capabilities: ['Data Classification', 'Compliance Check', 'Maintenance Scheduling', 'Local Processing'],
    lastUsed: '1 hr ago',
    processingCount: 562,
  },
  {
    id: '4',
    name: 'Gemini Satellite Analyst',
    provider: 'Google',
    model: 'gemini-1.5-pro',
    apiKey: 'AIzaSy-xyz789abc123def456ghi',
    endpoint: 'https://generativelanguage.googleapis.com/v1',
    status: 'disconnected',
    enabled: false,
    description: 'Multi-modal analysis of satellite imagery combined with sensor data for comprehensive monitoring.',
    capabilities: ['Image Analysis', 'Multi-Modal Fusion', 'Geospatial Intelligence', 'Change Detection'],
    lastUsed: '3 days ago',
    processingCount: 189,
  },
];

const availableProviders = [
  { name: 'OpenAI', models: ['gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo'], icon: '🟢' },
  { name: 'Anthropic', models: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'], icon: '🟠' },
  { name: 'Google', models: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-pro'], icon: '🔵' },
  { name: 'Meta (Self-Hosted)', models: ['llama-3-70b', 'llama-3-8b', 'codellama-34b'], icon: '🟣' },
  { name: 'Mistral', models: ['mistral-large', 'mistral-medium', 'mixtral-8x7b'], icon: '🟡' },
  { name: 'Custom Endpoint', models: ['custom-model'], icon: '⚪' },
];

export default function LLMPlugins() {
  const [plugins, setPlugins] = useState<LLMPlugin[]>(initialPlugins);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState<LLMPlugin | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ id: string; success: boolean } | null>(null);

  // New plugin form state
  const [newPlugin, setNewPlugin] = useState({
    name: '',
    provider: 'OpenAI',
    model: 'gpt-4-turbo',
    apiKey: '',
    endpoint: '',
    description: '',
    capabilities: [] as string[],
  });

  const handleToggle = (id: string) => {
    setPlugins(plugins.map(p => 
      p.id === id ? { ...p, enabled: !p.enabled } : p
    ));
  };

  const handleDelete = (id: string) => {
    setPlugins(plugins.filter(p => p.id !== id));
  };

  const handleConfigure = (plugin: LLMPlugin) => {
    setShowConfigModal(plugin);
  };

  const handleAddPlugin = () => {
    const plugin: LLMPlugin = {
      id: Date.now().toString(),
      name: newPlugin.name,
      provider: newPlugin.provider,
      model: newPlugin.model,
      apiKey: newPlugin.apiKey,
      endpoint: newPlugin.endpoint || undefined,
      status: 'disconnected',
      enabled: false,
      description: newPlugin.description,
      capabilities: newPlugin.capabilities,
      processingCount: 0,
    };
    setPlugins([...plugins, plugin]);
    setShowAddModal(false);
    setNewPlugin({ name: '', provider: 'OpenAI', model: 'gpt-4-turbo', apiKey: '', endpoint: '', description: '', capabilities: [] });
  };

  const handleTestConnection = async (plugin: LLMPlugin) => {
    setTesting(plugin.id);
    // Simulate API test
    await new Promise(resolve => setTimeout(resolve, 2000));
    const success = Math.random() > 0.3; // 70% success rate for demo
    setTestResult({ id: plugin.id, success });
    setTesting(null);
    setPlugins(plugins.map(p => 
      p.id === plugin.id ? { ...p, status: success ? 'connected' : 'error' } : p
    ));
    setTimeout(() => setTestResult(null), 3000);
  };

  const allCapabilities = [
    'Anomaly Detection', 'Predictive Analysis', 'Report Generation',
    'Natural Language Q&A', 'Threat Assessment', 'Pattern Recognition',
    'Intelligence Reports', 'Risk Scoring', 'Data Classification',
    'Compliance Check', 'Maintenance Scheduling', 'Image Analysis',
    'Multi-Modal Fusion', 'Geospatial Intelligence', 'Change Detection',
    'Local Processing'
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Cpu className="w-7 h-7 text-accent-purple" />
            LLM Plugin Management
          </h1>
          <p className="text-sm text-gray-400 mt-1">Configure AI models to process and analyze pipeline surveillance data</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-lg bg-accent-purple hover:bg-accent-purple/80 text-white text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Plugin
        </button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Plugins', value: plugins.filter(p => p.enabled).length.toString(), icon: Zap, color: 'green' },
          { label: 'Total Processed', value: plugins.reduce((sum, p) => sum + p.processingCount, 0).toLocaleString(), icon: Activity, color: 'blue' },
          { label: 'Connected', value: plugins.filter(p => p.status === 'connected').length.toString(), icon: CheckCircle, color: 'cyan' },
          { label: 'Providers', value: [...new Set(plugins.map(p => p.provider))].length.toString(), icon: Server, color: 'purple' },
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

      {/* Plugin Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {plugins.map((plugin, i) => (
          <motion.div
            key={plugin.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <LLMPluginCard
              plugin={plugin}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onConfigure={handleConfigure}
            />
            {/* Test Connection Button */}
            <div className="mt-2 flex items-center gap-2">
              <button
                onClick={() => handleTestConnection(plugin)}
                disabled={testing === plugin.id}
                className="flex-1 px-3 py-2 rounded-lg bg-navy-700 hover:bg-navy-600 text-xs text-gray-300 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {testing === plugin.id ? (
                  <>
                    <div className="w-3 h-3 border-2 border-accent-blue border-t-transparent rounded-full animate-spin"></div>
                    Testing...
                  </>
                ) : (
                  <>
                    <TestTube className="w-3.5 h-3.5" />
                    Test Connection
                  </>
                )}
              </button>
              {testResult?.id === plugin.id && (
                <span className={`flex items-center gap-1 text-[10px] ${testResult.success ? 'text-accent-green' : 'text-accent-red'}`}>
                  {testResult.success ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {testResult.success ? 'OK' : 'Failed'}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Processing Pipeline Visualization */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-panel rounded-xl p-5"
      >
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-accent-amber" />
          Data Processing Pipeline
        </h3>
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {[
            { label: 'Data Ingestion', desc: 'CSV / Manual Entry', icon: '📥', active: true },
            { label: 'Validation', desc: 'Schema Check', icon: '✅', active: true },
            { label: 'LLM Processing', desc: `${plugins.filter(p => p.enabled).length} models`, icon: '🧠', active: true },
            { label: 'Analysis', desc: 'Pattern Detection', icon: '📊', active: true },
            { label: 'Dashboard', desc: 'Visual Output', icon: '📈', active: true },
            { label: 'Alerts', desc: 'Auto-Dispatch', icon: '🚨', active: plugins.some(p => p.enabled) },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3 flex-shrink-0">
              <div className={`p-3 rounded-lg border text-center min-w-[120px] ${
                step.active ? 'border-accent-blue/30 bg-accent-blue/5' : 'border-navy-600 bg-navy-700/30 opacity-50'
              }`}>
                <span className="text-xl">{step.icon}</span>
                <p className="text-xs font-medium text-white mt-1">{step.label}</p>
                <p className="text-[10px] text-gray-500">{step.desc}</p>
              </div>
              {i < 5 && (
                <div className={`w-6 h-px ${step.active ? 'bg-accent-blue' : 'bg-navy-600'}`} />
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Add Plugin Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel rounded-xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-white">Add LLM Plugin</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded hover:bg-navy-700">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Plugin Name</label>
                <input
                  type="text"
                  value={newPlugin.name}
                  onChange={(e) => setNewPlugin({ ...newPlugin, name: e.target.value })}
                  placeholder="e.g., GPT-4 Pipeline Analyst"
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Provider</label>
                <select
                  value={newPlugin.provider}
                  onChange={(e) => setNewPlugin({ ...newPlugin, provider: e.target.value, model: availableProviders.find(p => p.name === e.target.value)?.models[0] || '' })}
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white focus:outline-none focus:border-accent-blue"
                >
                  {availableProviders.map((provider) => (
                    <option key={provider.name} value={provider.name}>
                      {provider.icon} {provider.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Model</label>
                <select
                  value={newPlugin.model}
                  onChange={(e) => setNewPlugin({ ...newPlugin, model: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white focus:outline-none focus:border-accent-blue"
                >
                  {availableProviders.find(p => p.name === newPlugin.provider)?.models.map((model) => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">API Key</label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="password"
                    value={newPlugin.apiKey}
                    onChange={(e) => setNewPlugin({ ...newPlugin, apiKey: e.target.value })}
                    placeholder="sk-..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue"
                  />
                </div>
              </div>

              {newPlugin.provider === 'Custom Endpoint' && (
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">API Endpoint URL</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="url"
                      value={newPlugin.endpoint}
                      onChange={(e) => setNewPlugin({ ...newPlugin, endpoint: e.target.value })}
                      placeholder="https://your-api.com/v1"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Description</label>
                <textarea
                  value={newPlugin.description}
                  onChange={(e) => setNewPlugin({ ...newPlugin, description: e.target.value })}
                  placeholder="Describe what this plugin will be used for..."
                  rows={3}
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue resize-none"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-2 block">Capabilities</label>
                <div className="flex flex-wrap gap-2">
                  {allCapabilities.map((cap) => (
                    <button
                      key={cap}
                      onClick={() => {
                        setNewPlugin({
                          ...newPlugin,
                          capabilities: newPlugin.capabilities.includes(cap)
                            ? newPlugin.capabilities.filter(c => c !== cap)
                            : [...newPlugin.capabilities, cap]
                        });
                      }}
                      className={`px-2 py-1 text-[10px] rounded-full transition-colors ${
                        newPlugin.capabilities.includes(cap)
                          ? 'bg-accent-purple/20 text-accent-purple border border-accent-purple/30'
                          : 'bg-navy-700 text-gray-400 border border-navy-600 hover:border-accent-purple/30'
                      }`}
                    >
                      {cap}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-navy-600">
                <button
                  onClick={handleAddPlugin}
                  disabled={!newPlugin.name || !newPlugin.apiKey}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-accent-purple hover:bg-accent-purple/80 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  Save Plugin
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-lg bg-navy-700 hover:bg-navy-600 text-gray-300 text-sm transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Configure Plugin Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel rounded-xl p-6 w-full max-w-lg mx-4"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-white">Configure Plugin</h3>
              <button onClick={() => setShowConfigModal(null)} className="p-1 rounded hover:bg-navy-700">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-navy-700/30 border border-navy-600">
                <div className="flex items-center gap-3">
                  <Cpu className="w-5 h-5 text-accent-purple" />
                  <div>
                    <p className="text-sm font-medium text-white">{showConfigModal.name}</p>
                    <p className="text-[10px] text-gray-400">{showConfigModal.provider} • {showConfigModal.model}</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">API Endpoint</label>
                <input
                  type="url"
                  defaultValue={showConfigModal.endpoint}
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white focus:outline-none focus:border-accent-blue"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">API Key</label>
                <input
                  type="password"
                  defaultValue={showConfigModal.apiKey}
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white focus:outline-none focus:border-accent-blue"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Temperature</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  defaultValue="0.3"
                  className="w-full"
                />
                <p className="text-[10px] text-gray-500 mt-1">Lower = more deterministic, Higher = more creative</p>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Max Tokens</label>
                <input
                  type="number"
                  defaultValue={4096}
                  className="w-full px-3 py-2 text-sm bg-navy-700 border border-navy-600 rounded-lg text-white focus:outline-none focus:border-accent-blue"
                />
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-navy-600">
                <button
                  onClick={() => setShowConfigModal(null)}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-accent-blue hover:bg-accent-blue/80 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
                <button
                  onClick={() => setShowConfigModal(null)}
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
