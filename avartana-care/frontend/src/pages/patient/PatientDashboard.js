import React, { useEffect, useState } from 'react';
import { Calendar, Pill, Activity, Bell, Clock, Star, Sparkles } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { StatCard, ProgressBar, Card, Badge, LoadingState, StatusBadge, DoshaTag } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { appointmentsAPI, notificationsAPI, aiAPI } from '../../services/api';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { path: '/patient/dashboard', label: 'Dashboard', icon: Activity },
  { path: '/patient/appointments', label: 'Appointments', icon: Calendar },
  { path: '/patient/prescriptions', label: 'Prescriptions', icon: Pill },
  { path: '/patient/progress', label: 'Therapy Progress', icon: Activity },
  { path: '/patient/notifications', label: 'Notifications', icon: Bell },
];

export default function PatientDashboard() {
  const { user } = useAuth();
  const [upcoming, setUpcoming] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [aiRec, setAiRec] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [apptRes, notifRes] = await Promise.all([
          appointmentsAPI.getUpcoming(),
          notificationsAPI.getAll()
        ]);
        setUpcoming(apptRes.data.appointments || []);
        setNotifications(notifRes.data.notifications?.slice(0, 4) || []);

        // AI recommendations
        if (user?.patientProfile?.dosha) {
          const aiRes = await aiAPI.recommend({ dosha: user.patientProfile.dosha });
          setAiRec(aiRes.data.recommendations);
        }
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const profile = user?.patientProfile || {};
  const progress = profile.therapyProgress || 0;

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });

  if (loading) return <DashboardLayout navItems={NAV_ITEMS} role="patient"><LoadingState message="Loading your dashboard..." /></DashboardLayout>;

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="patient">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Namaste, {user?.name?.split(' ')[0]} 🙏</h1>
        <div className="flex items-center gap-2 mt-1">
          <p className="text-gray-500 text-sm">Your wellness journey continues</p>
          {profile.dosha && <DoshaTag dosha={profile.dosha} />}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Therapy Progress" value={`${progress}%`} subtitle="Sessions completed" icon={Activity} color="emerald" />
        <StatCard title="Upcoming Sessions" value={upcoming.length} subtitle="Scheduled" icon={Calendar} color="blue" />
        <StatCard title="Days in Treatment" value="9" subtitle="of 14 days" icon={Clock} color="amber" />
        <StatCard title="Prescriptions" value="2" subtitle="Active" icon={Pill} color="teal" />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Therapy Progress */}
        <div className="lg:col-span-2 space-y-5">
          <Card title="Therapy Progress" subtitle={profile.currentTherapy?.name || 'Current Treatment'}>
            <div className="space-y-5">
              <ProgressBar value={progress} label="Overall Progress" color="emerald" />
              <ProgressBar value={64} label="Diet Compliance" color="teal" />
              <ProgressBar value={85} label="Meditation Sessions" color="blue" />
              <ProgressBar value={45} label="Lifestyle Score" color="amber" />

              {progress >= 100 ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
                  <Star className="w-5 h-5 text-emerald-600" />
                  <p className="text-emerald-700 text-sm font-medium">Congratulations! Therapy completed successfully!</p>
                </div>
              ) : (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-blue-700 text-sm">{100 - progress}% remaining — Keep going! You're doing great.</p>
                </div>
              )}
            </div>
          </Card>

          {/* Upcoming Appointments */}
          <Card title="Upcoming Sessions" subtitle="Your scheduled therapy sessions">
            {upcoming.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">No upcoming sessions scheduled</p>
            ) : (
              <div className="space-y-3">
                {upcoming.map(appt => (
                  <div key={appt._id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm">{appt.therapy?.name || appt.type}</p>
                      <p className="text-gray-500 text-xs">{appt.doctor?.name} • {formatDate(appt.date)} • {appt.startTime}</p>
                    </div>
                    <StatusBadge status={appt.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right sidebar */}
        <div className="space-y-5">
          {/* AI Recommendations */}
          {aiRec && (
            <Card title="AI Insights" subtitle="Personalized for your dosha">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-violet-500" />
                  <span className="text-xs text-violet-600 font-medium">Powered by Avartana AI</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Recommended Therapies</p>
                  <div className="flex flex-wrap gap-1.5">
                    {aiRec.therapyRecommendations?.map(t => <Badge key={t} color="emerald">{t}</Badge>)}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Diet Tips</p>
                  <ul className="space-y-1.5">
                    {aiRec.dietaryPlan?.slice(0, 3).map((d, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                        <span className="text-emerald-500 mt-0.5">✓</span>{d}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-violet-50 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-violet-700 font-medium">Wellness Score</span>
                    <span className="text-xs text-violet-600">{100 - aiRec.riskScore}/100</span>
                  </div>
                  <div className="w-full bg-violet-100 rounded-full h-2">
                    <div className="h-2 rounded-full bg-violet-500" style={{ width: `${100 - aiRec.riskScore}%` }} />
                  </div>
                </div>
                <p className="text-xs text-gray-400 italic">{aiRec.disclaimer}</p>
              </div>
            </Card>
          )}

          {/* Notifications */}
          <Card title="Recent Alerts" subtitle="Latest updates">
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-3">No notifications</p>
              ) : notifications.map(n => (
                <div key={n._id} className={`p-3 rounded-xl border transition-all ${n.isRead ? 'bg-gray-50 border-gray-100' : 'bg-emerald-50 border-emerald-200'}`}>
                  <div className="flex items-start gap-2">
                    {!n.isRead && <span className="w-2 h-2 bg-emerald-500 rounded-full mt-1.5 flex-shrink-0" />}
                    <div>
                      <p className="text-xs font-semibold text-gray-800">{n.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Doctor Info */}
          {user?.patientProfile?.assignedDoctor && (
            <Card title="Your Doctor">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                  {user.patientProfile.assignedDoctor.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{user.patientProfile.assignedDoctor.name}</p>
                  <p className="text-gray-400 text-xs">{user.patientProfile.assignedDoctor.doctorProfile?.specialization}</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
