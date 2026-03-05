import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Clock, MapPin, Tag } from 'lucide-react';

const TrackComplaint = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchComplaints = async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                if (!userInfo) return;

                const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                const { data } = await axios.get('http://localhost:5000/api/complaints', config);
                setComplaints(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchComplaints();
    }, []);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'Assigned': return 'bg-blue-100 text-blue-800';
            case 'In Progress': return 'bg-purple-100 text-purple-800';
            case 'Resolved': return 'bg-green-100 text-green-800';
            default: return 'bg-slate-100 text-slate-800';
        }
    };

    if (loading) return <div className="text-center py-12">Loading complaints...</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8">Track Your Complaints</h2>

            {complaints.length === 0 ? (
                <div className="bg-white p-8 rounded-2xl border border-slate-100 text-center text-slate-500">
                    You haven't submitted any complaints yet.
                </div>
            ) : (
                <div className="space-y-4">
                    {complaints.map(comp => (
                        <div key={comp._id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-lg text-slate-900">{comp.complaintID}</span>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold leading-none flex items-center ${getStatusColor(comp.status)}`}>
                                        {comp.status}
                                    </span>
                                </div>
                                <div className="text-sm text-slate-500 flex items-center gap-1">
                                    <Clock size={16} />
                                    {format(new Date(comp.createdAt), 'PPP')}
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-slate-700">
                                        <Tag size={18} className="text-blue-600" />
                                        <span className="font-medium">Category:</span> {comp.category}
                                    </div>
                                    <div className="flex flex-start gap-2 text-slate-700">
                                        <MapPin size={18} className="text-blue-600 mt-1 shrink-0" />
                                        <span><span className="font-medium">Location:</span> {comp.location?.address || 'Pinned Location'}</span>
                                    </div>
                                </div>
                                {comp.imageURL && (
                                    <div className="flex justify-end">
                                        <img src={`http://localhost:5000${comp.imageURL}`} alt="Issue" className="h-24 w-24 object-cover rounded-xl border border-slate-200" />
                                    </div>
                                )}
                            </div>

                            {comp.description && (
                                <div className="mt-4 p-4 bg-slate-50 rounded-xl text-slate-700 text-sm">
                                    {comp.description}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default TrackComplaint;
