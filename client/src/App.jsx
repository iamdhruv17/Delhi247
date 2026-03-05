import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ChatComplaint from './pages/ChatComplaint';
import TrackComplaint from './pages/TrackComplaint';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
                <Navbar />
                <main className="container mx-auto px-4 py-8">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/report" element={<ChatComplaint />} />
                        <Route path="/track" element={<TrackComplaint />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/admin" element={<AdminDashboard />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;
