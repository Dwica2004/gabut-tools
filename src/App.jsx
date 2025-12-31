import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Downloader from './pages/Downloader';
import Tools from './pages/Tools';

function App() {
  return (
    <Router>
      <div className="app-layout">
        <Navbar />
        <main className="container" style={{ paddingTop: '100px', paddingBottom: '50px' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/download" element={<Downloader />} />
            <Route path="/tools" element={<Tools />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
