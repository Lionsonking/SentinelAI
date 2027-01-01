import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, FileText, Database, Plus, 
  CheckCircle, AlertTriangle, Send,
  Cpu, Zap, BarChart3, Table
} from 'lucide-react';
import FileUpload from '../components/FileUpload';
import CSVPreview from '../components/CSVPreview';

interface DataEntry {
  [key: string]: string | number;
}

export default function DataIngestion() {
  const [mode, setMode] = useState<'batch' | 'single'>('batch');
  const [uploadedData, setUploadedData] = useState<any[]>([]);
  const [uploadedHeaders, setUploadedHeaders] = useState<string[]>([]);
  const [dataType, setDataType] = useState<string>('sensor');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [llmProcessing, setLlmProcessing] = useState(false);
  const [llmResult, setLlmResult] = useState<string | null>(null);

  // Single entry form state
  const [singleEntry, setSingleEntry] = useState<DataEntry>({});

  const handleFileSelect = (data: any[], headers: string[]) => {
    setUploadedData(data);
    setUploadedHeaders(headers);
    setSubmitted(false);
    setLlmResult(null);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setSubmitting(false);
    setSubmitted(true);
  };

  const handleProcessWithLLM = async () => {
    setLlmProcessing(true);
    // Simulate LLM processing
    await new Promise(resolve => setTimeout(resolve, 3000));
    setLlmProcessing(false);
    
    // Generate mock LLM analysis
    const analyses = [
      `## Data Analysis Summary\n\n**Records Analyzed:** ${uploadedData.length}\n**Data Quality Score:** 94.2%\n\n### Key Findings:\n- Pressure readings show 3 anomalies exceeding 2σ threshold\n- Temperature correlation with vibration suggests bearing degradation pattern\n- 2 sensor nodes (GS-089, GS-142) reporting intermittent data gaps\n\n### Recommendations:\n1. Schedule immediate inspection of Valve Station 12\n2. Recalibrate ground sensors in Sector 7\n3. Increase monitoring frequency for pipe segment PS-445\n\n### Risk Assessment:\n- **High Risk:** 2 components requiring immediate attention\n- **Medium Risk:** 5 components showing early degradation signs\n- **Low Risk:** Remaining infrastructure operating within normal parameters`,
      
      `## Threat Assessment Report\n\n**Analysis Complete:** ${uploadedData.length} records processed\n\n### Detected Patterns:\n- Unusual activity pattern detected near KM 247 (confidence: 87%)\n- Sensor GS-142 triggered 3x in last 24h - above baseline\n- Satellite imagery shows vehicle tracks near restricted zone\n\n### Intelligence Summary:\nCross-referencing ground sensor data with drone surveillance confirms potential unauthorized access attempt. Recommend deploying additional aerial assets to Sector 7.\n\n### Action Items:\n1. Dispatch response team to KM 247.3\n2. Increase drone patrol frequency in Sectors 7-8\n3. Review satellite SAR data for historical comparison`
    ];
    
    setLlmResult(analyses[Math.floor(Math.random() * analyses.length)]);
  };

  const handleSingleEntrySubmit = async () => {
    setSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSubmitting(false);
    setSubmitted(true);
    setSingleEntry({});
  };

  const sensorFields = [
    { key: 'sensor_id', label: 'Sensor ID', type: 'text', placeholder: 'GS-001' },
    { key: 'timestamp', label: 'Timestamp', type: 'datetime-local', placeholder: '' },
    { key: 'pressure', label: 'Pressure (PSI)', type: 'number', placeholder: '1420' },
    { key: 'temperature', label: 'Temperature (°F)', type: 'number', placeholder: '65' },
    { key: 'flow_rate', label: 'Flow Rate (bbl/hr)', type: 'number', placeholder: '850' },
    { key: 'vibration', label: 'Vibration (mm/s)', type: 'number', placeholder: '2.4' },
    { key: 'sector', label: 'Sector', type: 'text', placeholder: 'Sector 7' },
    { key: 'status', label: 'Status', type: 'select', options: ['Normal', 'Warning', 'Critical'] },
  ];

  const threatFields = [
    { key: 'threat_id', label: 'Threat ID', type: 'text', placeholder: 'TH-001' },
    { key: 'timestamp', label: 'Detection Time', type: 'datetime-local', placeholder: '' },
    { key: 'type', label: 'Threat Type', type: 'select', options: ['Unauthorized Vehicle', 'Perimeter Breach', 'Drone Incursion', 'Suspicious Activity'] },
    { key: 'location_km', label: 'Location (KM)', type: 'number', placeholder: '247.3' },
    { key: 'sector', label: 'Sector', type: 'text', placeholder: 'Sector 7' },
    { key: 'confidence', label: 'Confidence (%)', type: 'number', placeholder: '94' },
    { key: 'source', label: 'Detection Source', type: 'select', options: ['Ground Sensor', 'Aerial Drone', 'Satellite', 'Radar'] },
    { key: 'severity', label: 'Severity', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'] },
  ];

  const maintenanceFields = [
    { key: 'task_id', label: 'Task ID', type: 'text', placeholder: 'MT-001' },
    { key: 'timestamp', label: 'Date', type: 'datetime-local', placeholder: '' },
    { key: 'component', label: 'Component', type: 'text', placeholder: 'Valve Station 12' },
    { key: 'type', label: 'Maintenance Type', type: 'select', options: ['Preventive', 'Corrective', 'Predictive', 'Inspection'] },
    { key: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'] },
    { key: 'cost', label: 'Estimated Cost ($)', type: 'number', placeholder: '5000' },
    { key: 'team', label: 'Assigned Team', type: 'text', placeholder: 'Team Alpha' },
    { key: 'notes', label: 'Notes', type: 'text', placeholder: 'Replace pressure valve...' },
  ];

  const getFields = () => {
    switch (dataType) {
      case 'sensor': return sensorFields;
      case 'threat': return threatFields;
      case 'maintenance': return maintenanceFields;
      default: return sensorFields;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Database className="w-7 h-7 text-accent-cyan" />
            Data Ingestion
          </h1>
          <p className="text-sm text-gray-400 mt-1">Upload CSV files or enter data manually for AI-powered analysis</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="glass-panel rounded-lg px-3 py-2 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-accent-purple" />
            <span className="text-xs text-gray-300">3 LLM Plugins Active</span>
          </div>
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="flex items-center gap-4">
        <div className="glass-panel rounded-lg flex overflow-hidden">
          <button
            onClick={() => { setMode('batch'); setUploadedData([]); setUploadedHeaders([]); }}
            className={`px-4 py-2.5 text-xs font-medium flex items-center gap-2 transition-colors ${
              mode === 'batch' ? 'bg-accent-blue/20 text-accent-blue' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4" />
            Batch Upload (CSV)
          </button>
          <button
            onClick={() => { setMode('single'); setUploadedData([]); setUploadedHeaders([]); }}
            className={`px-4 py-2.5 text-xs font-medium flex items-center gap-2 transition-colors ${
              mode === 'single' ? 'bg-accent-green/20 text-accent-green' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Plus className="w-4 h-4" />
            Single Entry
          </button>
        </div>

        {/* Data Type Selector */}
        <div className="glass-panel rounded-lg flex overflow-hidden">
          <button
            onClick={() => setDataType('sensor')}
            className={`px-3 py-2 text-[10px] font-medium transition-colors ${
              dataType === 'sensor' ? 'bg-accent-cyan/20 text-accent-cyan' : 'text-gray-400 hover:text-white'
            }`}
          >
            Sensor Data
          </button>
          <button
            onClick={() => setDataType('threat')}
            className={`px-3 py-2 text-[10px] font-medium transition-colors ${
              dataType === 'threat' ? 'bg-accent-red/20 text-accent-red' : 'text-gray-400 hover:text-white'
            }`}
          >
            Threat Reports
          </button>
          <button
            onClick={() => setDataType('maintenance')}
            className={`px-3 py-2 text-[10px] font-medium transition-colors ${
              dataType === 'maintenance' ? 'bg-accent-amber/20 text-accent-amber' : 'text-gray-400 hover:text-white'
            }`}
          >
            Maintenance
          </button>
        </div>
      </div>

      {/* Content based on mode */}
      {mode === 'batch' ? (
        <div className="space-y-6">
          {/* Upload Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-xl p-5"
          >
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-accent-blue" />
              Upload CSV File
            </h3>
            <FileUpload onFileSelect={handleFileSelect} />
          </motion.div>

          {/* Data Preview */}
          {uploadedData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <CSVPreview data={uploadedData} headers={uploadedHeaders} />
            </motion.div>
          )}

          {/* Actions */}
          {uploadedData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-4"
            >
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-6 py-2.5 rounded-lg bg-accent-blue hover:bg-accent-blue/80 text-white text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit to Database
                  </>
                )}
              </button>

              <button
                onClick={handleProcessWithLLM}
                disabled={llmProcessing}
                className="px-6 py-2.5 rounded-lg bg-accent-purple hover:bg-accent-purple/80 text-white text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                {llmProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing with AI...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Process with LLM
                  </>
                )}
              </button>

              {submitted && (
                <span className="flex items-center gap-1.5 text-sm text-accent-green">
                  <CheckCircle className="w-4 h-4" />
                  Data submitted successfully
                </span>
              )}
            </motion.div>
          )}

          {/* LLM Results */}
          {llmResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel rounded-xl p-5 border border-accent-purple/20"
            >
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="w-4 h-4 text-accent-purple" />
                <h3 className="text-sm font-semibold text-white">LLM Analysis Results</h3>
                <span className="px-2 py-0.5 text-[10px] rounded-full bg-accent-purple/10 text-accent-purple">
                  AI-Generated
                </span>
              </div>
              <div className="prose prose-inverse prose-sm max-w-none">
                <pre className="whitespace-pre-wrap text-xs text-gray-300 font-sans leading-relaxed bg-navy-900/50 p-4 rounded-lg border border-navy-600">
                  {llmResult}
                </pre>
              </div>
            </motion.div>
          )}
        </div>
      ) : (
        /* Single Entry Form */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-xl p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-accent-green" />
            Manual Data Entry - {dataType === 'sensor' ? 'Sensor Reading' : dataType === 'threat' ? 'Threat Report' : 'Maintenance Record'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {getFields().map((field) => (
              <div key={field.key} className="space-y-1.5">
                <label className="text-xs text-gray-400">{field.label}</label>
                {field.type === 'select' ? (
                  <select
                    value={singleEntry[field.key] || ''}
                    onChange={(e) => setSingleEntry({ ...singleEntry, [field.key]: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-navy-700 border border-navy-600 rounded-lg text-white focus:outline-none focus:border-accent-blue"
                  >
                    <option value="">Select...</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    value={singleEntry[field.key] || ''}
                    onChange={(e) => setSingleEntry({ 
                      ...singleEntry, 
                      [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value 
                    })}
                    className="w-full px-3 py-2 text-xs bg-navy-700 border border-navy-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4 mt-6 pt-4 border-t border-navy-600">
            <button
              onClick={handleSingleEntrySubmit}
              disabled={submitting || Object.keys(singleEntry).length === 0}
              className="px-6 py-2.5 rounded-lg bg-accent-green hover:bg-accent-green/80 text-white text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Entry
                </>
              )}
            </button>

            {submitted && (
              <span className="flex items-center gap-1.5 text-sm text-accent-green">
                <CheckCircle className="w-4 h-4" />
                Entry submitted successfully
              </span>
            )}
          </div>
        </motion.div>
      )}

      {/* Template Downloads */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-panel rounded-xl p-5"
      >
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Table className="w-4 h-4 text-accent-amber" />
          CSV Templates
        </h3>
        <p className="text-xs text-gray-400 mb-4">Download template files to ensure correct data formatting</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { type: 'sensor', label: 'Sensor Readings Template', color: 'cyan' },
            { type: 'threat', label: 'Threat Report Template', color: 'red' },
            { type: 'maintenance', label: 'Maintenance Log Template', color: 'amber' },
          ].map((template) => (
            <button
              key={template.type}
              onClick={() => {
                // Generate and download template CSV
                const templates: Record<string, string> = {
                  sensor: 'sensor_id,timestamp,pressure,temperature,flow_rate,vibration,sector,status\nGS-001,2024-01-15T10:30:00,1420,65,850,2.4,Sector 7,Normal',
                  threat: 'threat_id,timestamp,type,location_km,sector,confidence,source,severity\nTH-001,2024-01-15T14:27:00,Unauthorized Vehicle,247.3,Sector 7,94,Ground Sensor,High',
                  maintenance: 'task_id,timestamp,component,type,priority,cost,team,notes\nMT-001,2024-01-15T08:00:00,Valve Station 12,Preventive,High,5000,Team Alpha,Replace pressure valve'
                };
                const blob = new Blob([templates[template.type]], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${template.type}_template.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className={`p-3 rounded-lg border border-navy-600 hover:border-accent-${template.color}/50 hover:bg-accent-${template.color}/5 transition-all text-left`}
            >
              <FileText className={`w-5 h-5 text-accent-${template.color} mb-2`} />
              <p className="text-xs font-medium text-white">{template.label}</p>
              <p className="text-[10px] text-gray-500 mt-1">Click to download</p>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
