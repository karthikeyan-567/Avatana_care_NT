import React, { useEffect, useState } from 'react';
import { Calendar, Pill, Activity, Bell, CheckCircle } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { Card, LoadingState, StatusBadge, Badge, EmptyState, Button } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { appointmentsAPI, prescriptionsAPI, notificationsAPI } from '../../services/api';
import toast from 'react-hot-toast';

// ── Shared nav for all patient pages ────────────────────────────────────────
const NAV_ITEMS = [
  { path: '/patient/dashboard',     label: 'Dashboard',        icon: Activity },
  { path: '/patient/appointments',  label: 'Appointments',     icon: Calendar },
  { path: '/patient/prescriptions', label: 'Prescriptions',    icon: Pill     },
  { path: '/patient/progress',      label: 'Therapy Progress', icon: Activity },
  { path: '/patient/notifications', label: 'Notifications',    icon: Bell     },
];

const fmt = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// ============================================================
// 1. APPOINTMENTS
// ============================================================
export const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentsAPI
      .getAll()
      .then((r) => setAppointments(r.data.appointments || []))
      .catch(() => toast.error('Failed to load appointments'))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <DashboardLayout navItems={NAV_ITEMS} role="patient">
        <LoadingState />
      </DashboardLayout>
    );

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="patient">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Appointments</h1>
      <Card>
        {appointments.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No appointments yet"
            description="Your scheduled therapy sessions will appear here"
          />
        ) : (
          <div className="space-y-3">
            {appointments.map((a) => (
              <div
                key={a._id}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 border border-gray-100 rounded-2xl hover:border-emerald-200 hover:bg-emerald-50/30 transition-all"
              >
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">{a.therapy?.name || a.type}</p>
                  <p className="text-sm text-gray-500">
                    {a.doctor?.name} &bull; {fmt(a.date)} at {a.startTime}
                  </p>
                  {a.notes && <p className="text-xs text-gray-400 mt-1 italic">{a.notes}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Badge color="blue">{a.type}</Badge>
                  <StatusBadge status={a.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
};

// ============================================================
// 2. PRESCRIPTIONS
// ============================================================
export const PatientPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    prescriptionsAPI
      .getAll()
      .then((r) => setPrescriptions(r.data.prescriptions || []))
      .catch(() => toast.error('Failed to load prescriptions'))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <DashboardLayout navItems={NAV_ITEMS} role="patient">
        <LoadingState />
      </DashboardLayout>
    );

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="patient">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Prescriptions</h1>

      {prescriptions.length === 0 ? (
        <Card>
          <EmptyState
            icon={Pill}
            title="No prescriptions yet"
            description="Prescriptions from your doctor will appear here"
          />
        </Card>
      ) : (
        <div className="space-y-5">
          {prescriptions.map((p) => (
            <Card
              key={p._id}
              title={`Prescription — ${fmt(p.createdAt)}`}
              subtitle={`By ${p.doctor?.name}`}
              action={
                <Button variant="outline" size="sm" onClick={() => window.print()}>
                  Download PDF
                </Button>
              }
            >
              {p.medicines?.length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    Medicines
                  </p>
                  <div className="space-y-2">
                    {p.medicines.map((m, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-blue-50 rounded-xl">
                        <div className="w-7 h-7 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Pill className="w-3.5 h-3.5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800 text-sm">{m.name}</p>
                          <p className="text-xs text-gray-500">
                            {m.dosage} &bull; {m.frequency} &bull; {m.duration} &bull;{' '}
                            {m.timing?.replace(/-/g, ' ')}
                          </p>
                          {m.notes && (
                            <p className="text-xs text-gray-400 italic mt-0.5">Note: {m.notes}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {p.dietaryAdvice?.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Dietary Advice
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {p.dietaryAdvice.map((d, i) => <Badge key={i} color="emerald">{d}</Badge>)}
                  </div>
                </div>
              )}

              {p.restrictions?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Restrictions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {p.restrictions.map((r, i) => <Badge key={i} color="red">{r}</Badge>)}
                  </div>
                </div>
              )}

              {p.followUpDate && (
                <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2 mt-4">
                  📅 Follow-up: {fmt(p.followUpDate)}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

// ============================================================
// 3. THERAPY PROGRESS
// ============================================================
export const PatientProgress = () => {
  const { user } = useAuth(); // ✅ proper hook — no require() hack
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    appointmentsAPI
      .getAll({ status: 'completed' })
      .then((r) => setAppointments(r.data.appointments || []))
      .catch(() => {});
  }, []);

  const progress = user?.patientProfile?.therapyProgress || 0;

  const bars = [
    { label: 'Overall Therapy',  value: progress, bg: 'bg-emerald-500' },
    { label: 'Diet Compliance',  value: 64,        bg: 'bg-teal-500'   },
    { label: 'Meditation',       value: 85,        bg: 'bg-blue-500'   },
    { label: 'Sleep Quality',    value: 72,        bg: 'bg-violet-500' },
    { label: 'Lifestyle Score',  value: 45,        bg: 'bg-amber-500'  },
  ];

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="patient">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Therapy Progress</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Metrics */}
        <Card title="Progress Metrics">
          <div className="space-y-5">
            {bars.map((b) => (
              <div key={b.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-600 font-medium">{b.label}</span>
                  <span className="text-gray-500 font-bold">{b.value}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full ${b.bg} transition-all duration-1000`}
                    style={{ width: `${b.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5">
            {progress >= 100 ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <p className="text-emerald-700 text-sm font-medium">
                  Congratulations! Therapy completed successfully!
                </p>
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <p className="text-blue-700 text-sm">
                  {100 - progress}% remaining — keep up the great work! 💪
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Completed sessions */}
        <Card title="Completed Sessions">
          <div className="space-y-3">
            {appointments.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">
                No completed sessions yet
              </p>
            ) : (
              appointments.slice(0, 6).map((a) => (
                <div key={a._id} className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <Activity className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {a.therapy?.name || 'Session'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {fmt(a.date)} at {a.startTime}
                    </p>
                  </div>
                  <StatusBadge status="completed" />
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

// ============================================================
// 4. NOTIFICATIONS
// ============================================================
export const PatientNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationsAPI
      .getAll()
      .then((r) => setNotifications(r.data.notifications || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    try {
      await notificationsAPI.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      toast.error('Failed to mark as read');
    }
  };

  const markAllRead = async () => {
    try {
      await notificationsAPI.markRead('all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('All marked as read');
    } catch {
      toast.error('Failed');
    }
  };

  if (loading)
    return (
      <DashboardLayout navItems={NAV_ITEMS} role="patient">
        <LoadingState />
      </DashboardLayout>
    );

  const typeColors = {
    appointment: 'blue', prescription: 'emerald', therapy: 'teal',
    alert: 'red', system: 'gray', reminder: 'amber',
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="patient">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-500 mt-0.5">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            Mark all as read
          </Button>
        )}
      </div>

      <Card>
        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="Your alerts and reminders will appear here"
          />
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => !n.isRead && markRead(n._id)}
                className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all hover:shadow-sm
                  ${n.isRead
                    ? 'bg-gray-50 border-gray-100 opacity-70'
                    : 'bg-white border-emerald-200 shadow-sm'
                  }`}
              >
                <div
                  className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                    n.isRead ? 'bg-gray-300' : 'bg-emerald-500'
                  }`}
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <p className="font-semibold text-gray-800 text-sm">{n.title}</p>
                    <Badge color={typeColors[n.type] || 'gray'}>{n.type}</Badge>
                    {n.priority === 'high' && <Badge color="red">High</Badge>}
                  </div>
                  <p className="text-gray-500 text-sm">{n.message}</p>
                  <p className="text-gray-400 text-xs mt-1">
                    {new Date(n.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
};
