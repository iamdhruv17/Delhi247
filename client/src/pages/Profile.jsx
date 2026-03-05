import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Award, FileText, CheckCircle2 } from 'lucide-react';

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                if (!userInfo) {
                    navigate('/login');
                    return;
                }

                const config = {
                    headers: { Authorization: `Bearer ${userInfo.token}` }
                };

                const { data } = await axios.get('http://localhost:5000/api/users/profile', config);
                setProfile(data);
            } catch (error) {
                console.error(error);
                if (error.response?.status === 401) {
                    localStorage.removeItem('userInfo');
                    navigate('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    if (loading) return <div className="text-center py-12">Loading profile...</div>;
    if (!profile) return null;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm mb-8">
                <div className="flex items-center gap-6">
                    <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-3xl font-bold">
                        {profile.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">{profile.name}</h1>
                        <p className="text-slate-500">{profile.email}</p>
                        <div className="mt-2 inline-flex items-center gap-1 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-semibold">
                            <Award size={16} />
                            {profile.rewardPoints} points
                        </div>
                    </div>
                </div>
            </div>

            <h2 className="text-xl font-bold mb-6">Your Impact</h2>
            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                    <div className="bg-indigo-50 text-indigo-600 p-4 rounded-xl">
                        <FileText size={32} />
                    </div>
                    <div>
                        <p className="text-slate-500 font-medium">Issues Reported</p>
                        <p className="text-3xl font-bold text-slate-900">{profile.complaintsSubmitted}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                    <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl">
                        <CheckCircle2 size={32} />
                    </div>
                    <div>
                        <p className="text-slate-500 font-medium">Issues Resolved</p>
                        <p className="text-3xl font-bold text-slate-900">{profile.complaintsResolved}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
