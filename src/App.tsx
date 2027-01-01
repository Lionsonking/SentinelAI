import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import PredictiveIntegrity from './pages/PredictiveIntegrity';
import SurveillanceThreat from './pages/SurveillanceThreat';
import StrategicIntelligence from './pages/StrategicIntelligence';
import DataIngestion from './pages/DataIngestion';
import LLMPlugins from './pages/LLMPlugins';
import DroneIngestion from './pages/DroneIngestion';

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <Router>
      <div className="flex h-screen overflow-hidden bg-navy-900">
        <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
        <main className={`flex-1 overflow-y-auto transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-64'}`}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/predictive" element={<PredictiveIntegrity />} />
            <Route path="/surveillance" element={<SurveillanceThreat />} />
            <Route path="/intelligence" element={<StrategicIntelligence />} />
            <Route path="/data-ingestion" element={<DataIngestion />} />
            <Route path="/llm-plugins" element={<LLMPlugins />} />
            <Route path="/drone-ingestion" element={<DroneIngestion />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
