import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { Send, Image as ImageIcon, MapPin, CheckCircle2 } from 'lucide-react';
import L from 'leaflet';

// Fix Leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const LocationPicker = ({ position, setPosition, setAddress }) => {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
            setAddress(`Lat: ${e.latlng.lat.toFixed(4)}, Lng: ${e.latlng.lng.toFixed(4)}`);
        },
    });
    return position === null ? null : <Marker position={position}></Marker>;
};

const ChatComplaint = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([
        { sender: 'bot', text: 'Hi! I can help you report a civic issue. What problem are you facing?' }
    ]);
    const [step, setStep] = useState(1); // 1: Category, 2: Location, 3: Photo, 4: Desc, 5: Done

    const [formData, setFormData] = useState({
        category: '',
        location: null, // { lat, lng }
        address: '',
        image: null,
        description: ''
    });

    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    const categories = ['Pothole', 'Garbage', 'Sewer Overflow', 'Broken Streetlight', 'Water Leakage', 'Other'];

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const addMessage = (sender, text, attachment = null) => {
        setMessages(prev => [...prev, { sender, text, attachment }]);
    };

    const handleCategorySelect = (category) => {
        setFormData({ ...formData, category });
        addMessage('user', category);
        setStep(2);
        setTimeout(() => {
            addMessage('bot', 'Got it. Where is the issue located? Please drop a pin on the map or type the address.');
        }, 500);
    };

    const handleLocationSubmit = () => {
        if (!formData.location && !formData.address) return;
        addMessage('user', formData.address || 'Location Selected', formData.location ? 'map_snapshot' : null);
        setStep(3);
        setTimeout(() => {
            addMessage('bot', 'Could you upload a photo of the issue? This helps authorities understand the problem better.');
        }, 500);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, image: file });
            addMessage('user', 'Photo uploaded', 'image_preview');
            setStep(4);
            setTimeout(() => {
                addMessage('bot', 'Great. Finally, please provide any additional description (or skip).');
            }, 500);
        }
    };

    const handleSkipImage = () => {
        addMessage('user', 'Skip photo');
        setStep(4);
        setTimeout(() => {
            addMessage('bot', 'Okay, no photo. Finally, please provide any additional description (or skip).');
        }, 500);
    };

    const submitComplaint = async (desc = '') => {
        addMessage('user', desc || 'Skip description');
        setStep(5);
        setFormData(prev => ({ ...prev, description: desc }));

        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            if (!userInfo) {
                navigate('/login');
                return;
            }

            const form = new FormData();
            form.append('category', formData.category);
            if (formData.location) {
                form.append('lat', formData.location.lat);
                form.append('lng', formData.location.lng);
            }
            form.append('address', formData.address);
            form.append('description', desc);
            if (formData.image) {
                form.append('image', formData.image);
            }

            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await axios.post('http://localhost:5000/api/complaints', form, config);

            setTimeout(() => {
                addMessage('bot', `Your complaint has been successfully registered! ID: ${data.complaintID}. You earned +10 reward points!`);
            }, 1000);
        } catch (error) {
            setTimeout(() => {
                addMessage('bot', `Failed to submit: ${error.response?.data?.message || 'Server error'}`);
            }, 1000);
        }
    };

    return (
        <div className="max-w-2xl mx-auto h-[80vh] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-blue-600 text-white p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    🤖
                </div>
                <div>
                    <h2 className="font-bold text-lg">CivicFix Assistant</h2>
                    <p className="text-blue-100 text-sm">Online</p>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] rounded-2xl p-4 ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-sm'}`}>
                            <p>{msg.text}</p>
                            {msg.attachment === 'image_preview' && formData.image && (
                                <img src={URL.createObjectURL(formData.image)} alt="Preview" className="mt-2 rounded-lg w-full h-32 object-cover" />
                            )}
                            {msg.attachment === 'map_snapshot' && (
                                <div className="mt-2 bg-slate-100 rounded-lg p-2 text-sm flex items-center gap-2 text-slate-700">
                                    <MapPin size={16} /> Location pinned
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {/* Interactive Input Areas based on Step */}
                {step === 1 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => handleCategorySelect(cat)}
                                className="bg-white border border-blue-200 text-blue-700 px-4 py-2 rounded-full hover:bg-blue-50 transition-colors text-sm font-medium"
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}

                {step === 2 && (
                    <div className="bg-white border border-slate-200 p-3 rounded-2xl shadow-sm mt-4">
                        <div className="h-48 w-full rounded-xl overflow-hidden mb-3">
                            <MapContainer center={[28.6139, 77.2090]} zoom={11} style={{ height: '100%', width: '100%' }}>
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                <LocationPicker
                                    position={formData.location}
                                    setPosition={(pos) => setFormData({ ...formData, location: pos })}
                                    setAddress={(addr) => setFormData({ ...formData, address: addr })}
                                />
                            </MapContainer>
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Or type address manually..."
                                className="flex-1 px-3 py-2 border rounded-lg text-sm"
                                value={formData.address}
                                onChange={e => setFormData({ ...formData, address: e.target.value })}
                            />
                            <button
                                onClick={handleLocationSubmit}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="flex gap-3 mt-4">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            ref={fileInputRef}
                            className="hidden"
                        />
                        <button
                            onClick={() => fileInputRef.current.click()}
                            className="flex-1 bg-white border border-slate-200 flex items-center justify-center gap-2 py-3 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                            <ImageIcon size={20} className="text-blue-600" /> Upload Photo
                        </button>
                        <button
                            onClick={handleSkipImage}
                            className="flex-1 bg-white border border-slate-200 text-slate-500 py-3 rounded-xl hover:bg-slate-50"
                        >
                            Skip
                        </button>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Text Input Footer for Description */}
            {step === 4 && (
                <form
                    className="p-4 bg-white border-t flex gap-2"
                    onSubmit={(e) => { e.preventDefault(); submitComplaint(e.target.desc.value); }}
                >
                    <input
                        type="text"
                        name="desc"
                        placeholder="Type description or just submit..."
                        className="flex-1 px-4 py-3 bg-slate-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 border-none"
                    />
                    <button
                        type="submit"
                        className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-colors"
                    >
                        <Send size={20} />
                    </button>
                </form>
            )}

            {step === 5 && (
                <div className="p-4 bg-white border-t text-center text-slate-500 text-sm">
                    Chat ended. <button onClick={() => navigate('/track')} className="text-blue-600 font-semibold hover:underline">Track your complaint</button>.
                </div>
            )}
        </div>
    );
};

export default ChatComplaint;
