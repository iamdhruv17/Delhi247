import { Link, useNavigate } from 'react-router-dom';
import { Home, MessageSquare, MapPin, User, ShieldAlert, LogOut } from 'lucide-react';

const Navbar = () => {
    const navigate = useNavigate();
    // Using simple local storage for MVP auth state
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-sm sticky top-0 z-50">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="bg-blue-600 text-white p-2 rounded-lg">
                            <ShieldAlert size={24} />
                        </div>
                        <span className="font-bold text-xl tracking-tight text-slate-900">CivicFix</span>
                    </Link>

                    <div className="hidden md:flex space-x-8">
                        <NavLink to="/" icon={<Home size={18} />} text="Home" />
                        <NavLink to="/report" icon={<MessageSquare size={18} />} text="Report Issue" />
                        <NavLink to="/track" icon={<MapPin size={18} />} text="Track" />

                        {userInfo ? (
                            <>
                                <NavLink to="/profile" icon={<User size={18} />} text="Profile" />
                                {userInfo.role === 'admin' && (
                                    <NavLink to="/admin" icon={<ShieldAlert size={18} />} text="Admin" />
                                )}
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 text-slate-600 hover:text-red-600 font-medium transition-colors"
                                >
                                    <LogOut size={18} />
                                    <span>Logout</span>
                                </button>
                            </>
                        ) : (
                            <Link to="/login" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

const NavLink = ({ to, icon, text }) => (
    <Link to={to} className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium transition-colors">
        {icon}
        <span>{text}</span>
    </Link>
);

export default Navbar;
