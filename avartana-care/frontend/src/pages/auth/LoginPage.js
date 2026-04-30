import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Leaf, Eye, EyeOff, ArrowRight } from 'lucide-react';

const DEMO_CREDENTIALS = [
  { role: 'patient', email: 'patient@avartanacare.com', password: 'Patient@123', label: 'Patient' },
  { role: 'doctor',  email: 'doctor@avartanacare.com',  password: 'Doctor@123',  label: 'Doctor'  },
  { role: 'admin',   email: 'admin@avartanacare.com',   password: 'Admin@123',   label: 'Admin'   },
];

export default function LoginPage() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [showPw,     setShowPw]     = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [activeRole, setActiveRole] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success('Welcome back, ' + user.name.split(' ')[0] + '!');
      navigate('/' + user.role + '/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (cred) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setActiveRole(cred.role);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-10 flex flex-col justify-between text-white">
          <div>
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Leaf className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-bold text-xl">Avartana Care</h1>
                <p className="text-emerald-200 text-xs">Ayurvedic Therapy Platform</p>
              </div>
            </div>
            <h2 className="text-3xl font-bold mb-4 leading-tight">Ancient wisdom,<br />modern care</h2>
            <p className="text-emerald-100 text-sm leading-relaxed">
              Holistic Ayurvedic therapy management — from diagnosis to healing, all in one unified platform.
            </p>
          </div>
          {/* <div className="space-y-3 mt-8">
            <p className="text-emerald-200 text-xs font-semibold uppercase tracking-wider">Quick Demo Access</p>
            {DEMO_CREDENTIALS.map(cred => (
              <button key={cred.role} type="button" onClick={() => fillDemo(cred)}
                className={'
                w-full flex items-center gap-3 p-3 rounded-xl border text-sm font-medium transition-all ' +
                  (activeRole === cred.role ? 'bg-white text-emerald-700 border-white' : 'border-white/30 text-white hover:bg-white/10')}>
                <span className={'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ' +
                  (cred.role === 'patient' ? 'bg-emerald-400' : cred.role === 'doctor' ? 'bg-blue-400' : 'bg-violet-400')}>
                  {cred.label[0]}
                </span>
                <div className="text-left">
                  <p className="font-semibold leading-tight">{cred.label}</p>
                  <p className="text-xs opacity-75">{cred.email}</p>
                </div>
              </button>
            ))}
          </div> */}
        </div>

        <div className="p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-1">Sign In</h2>
          <p className="text-gray-400 text-sm mb-8">Enter your credentials to access your dashboard</p>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com" autoComplete="email" required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" autoComplete="current-password" required
                  className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-gray-50" />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
              {loading
                ? (<><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Signing in…</>)
                : (<>Sign In <ArrowRight className="w-4 h-4" /></>)}
            </button>
          </form>
          <p className="text-center text-sm text-gray-400 mt-6">
            New patient? <Link to="/register" className="text-emerald-600 font-medium hover:underline">Create account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
