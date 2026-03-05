import { Link } from 'react-router-dom';
import { MessageSquare, Award, Activity, Map } from 'lucide-react';

const Home = () => {
    return (
        <div className="max-w-5xl mx-auto">
            {/* Hero Section */}
            <div className="text-center py-16 md:py-24 px-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl mb-16">
                <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight">
                    Report Civic Issues <br />
                    <span className="text-blue-600">Earn Rewards.</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10">
                    Help make our city better. Report potholes, garbage, broken streetlights, or water leakage through our simple interface and earn points for your civic duty.
                </p>
                <Link
                    to="/report"
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
                >
                    <MessageSquare size={24} />
                    Report an Issue Now
                </Link>
            </div>

            {/* Features Section */}
            <h2 className="text-3xl font-bold text-center mb-12">How it Works</h2>
            <div className="grid md:grid-cols-3 gap-8">
                <FeatureCard
                    icon={<MessageSquare className="text-blue-600" size={32} />}
                    title="1. Chat to Report"
                    description="Use our guided chat interface to quickly submit your complaint with photos and location details."
                />
                <FeatureCard
                    icon={<Activity className="text-indigo-600" size={32} />}
                    title="2. Track Progress"
                    description="Monitor the real-time status of your complaint as authorities review, assign, and resolve it."
                />
                <FeatureCard
                    icon={<Award className="text-yellow-600" size={32} />}
                    title="3. Earn Rewards"
                    description="Get points for submitting valid issues (+10) and bonus points when they are resolved (+10)."
                />
            </div>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }) => (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
        <div className="bg-slate-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-3">{title}</h3>
        <p className="text-slate-600 leading-relaxed">{description}</p>
    </div>
);

export default Home;
