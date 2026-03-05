import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Filter, Search } from 'lucide-react';

const AdminDashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [statusFilter, setStatusFilter] = useState('All');
    const [categoryFilter, setCategoryFilter] = useState('All');

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            if (!userInfo || userInfo.role !== 'admin') return;

            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await axios.get('http://localhost:5000/api/complaints/all', config);
            setComplaints(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

            await axios.put(`http://localhost:5000/api/complaints/${id}/status`, { status: newStatus }, config);

            // Update local state
            setComplaints(complaints.map(c => c._id === id ? { ...c, status: newStatus } : c));
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const filteredComplaints = complaints.filter(c => {
        if (statusFilter !== 'All' && c.status !== statusFilter) return false;
        if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
        return true;
    });

    const mapCenter = [28.6139, 77.2090]; // Example: Delhi center

    if (loading) return <div className="text-center py-12">Loading dashboard...</div>;

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold">Admin Dashboard</h2>
                <div className="flex gap-4">
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none"
                    >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Assigned">Assigned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                    </select>

                    <select
                        value={categoryFilter}
                        onChange={e => setCategoryFilter(e.target.value)}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none"
                    >
                        <option value="All">All Categories</option>
                        <option value="Pothole">Pothole</option>
                        <option value="Garbage">Garbage</option>
                        <option value="Sewer Overflow">Sewer Overflow</option>
                        <option value="Broken Streetlight">Broken Streetlight</option>
                        <option value="Water Leakage">Water Leakage</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Map View */}
                <div className="lg:col-span-1 bg-white border border-slate-200 p-2 rounded-2xl shadow-sm h-[500px]">
                    <MapContainer center={mapCenter} zoom={11} style={{ height: '100%', width: '100%', borderRadius: '12px' }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        {filteredComplaints.filter(c => c.location && c.location.lat).map(c => (
                            <Marker key={c._id} position={[c.location.lat, c.location.lng]}>
                                <Popup>
                                    <strong>{c.category}</strong><br />
                                    {c.status}
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>

                {/* List View */}
                <div className="lg:col-span-2 space-y-4 max-h-[500px] overflow-y-auto">
                    {filteredComplaints.map(comp => (
                        <div key={comp._id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="font-bold text-slate-800">{comp.complaintID}</span>
                                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{comp.category}</span>
                                </div>
                                <div className="text-sm text-slate-600 mb-1">
                                    <strong>User:</strong> {comp.userID?.name} ({comp.userID?.email})
                                </div>
                                <div className="text-sm text-slate-600 mb-2">
                                    <strong>Location:</strong> {comp.location?.address || 'Pinned on map'}
                                </div>
                                <div className="text-xs text-slate-400">
                                    {format(new Date(comp.createdAt), 'PPpp')}
                                </div>
                            </div>

                            <div className="flex flex-col items-end justify-between">
                                <select
                                    value={comp.status}
                                    onChange={(e) => handleStatusUpdate(comp._id, e.target.value)}
                                    className={`text-sm font-semibold px-3 py-1.5 rounded-lg focus:outline-none border-0 ring-1 ring-inset ${comp.status === 'Resolved' ? 'bg-green-50 text-green-700 ring-green-200' :
                                            comp.status === 'Pending' ? 'bg-yellow-50 text-yellow-700 ring-yellow-200' :
                                                'bg-blue-50 text-blue-700 ring-blue-200'
                                        }`}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Assigned">Assigned</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Resolved">Resolved</option>
                                </select>

                                {comp.imageURL && (
                                    <a href={`http://localhost:5000${comp.imageURL}`} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline mt-2 flex items-center gap-1">
                                        View Image
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                    {filteredComplaints.length === 0 && (
                        <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">
                            No complaints found matching filters.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
