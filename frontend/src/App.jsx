/**
 * StoryPilot AI — Main Application Entry
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ToastContainer from './components/Toast';
import Dashboard from './pages/Dashboard';
import ChannelConfig from './pages/ChannelConfig';
import ComingSoon from './pages/ComingSoon';
import TopicEngine from './pages/TopicEngine';

import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/config" element={<ChannelConfig />} />
            <Route path="/topics" element={<TopicEngine />} />
            <Route path="/research" element={<ComingSoon title="Backstory Research" module="Module 3" />} />
            <Route path="/script" element={<ComingSoon title="Script Generator" module="Module 4" />} />
            <Route path="/assets" element={<ComingSoon title="Asset Finder" module="Module 5" />} />
            <Route path="/captions" element={<ComingSoon title="Caption Generator" module="Module 6" />} />
            <Route path="/assembler" element={<ComingSoon title="Assembler" module="Module 7" />} />
            <Route path="/publishing" element={<ComingSoon title="Publishing Pack" module="Module 8" />} />
            <Route path="/learning" element={<ComingSoon title="Learning Engine" module="Module 10" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <ToastContainer />
    </BrowserRouter>
  );
}

export default App;
