import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import TrafficFlow from './pages/TrafficFlow';
import Simulations from './pages/Simulations';
import Comparison from './pages/Comparison';
import SystemLogs from './pages/SystemLogs';
import AIInsights from './pages/AIInsights';
import Instructions from './pages/Instructions';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/traffic-flow" element={<TrafficFlow />} />
          <Route path="/simulations" element={<Simulations />} />
          <Route path="/comparison" element={<Comparison />} />
          <Route path="/system-logs" element={<SystemLogs />} />
          <Route path="/ai-insights" element={<AIInsights />} />
          <Route path="/instructions" element={<Instructions />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
