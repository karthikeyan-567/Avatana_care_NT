import React, { useEffect, useState } from 'react';
import { Calendar, Users, ClipboardList, CheckSquare, Pill, Activity, Bell } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { StatCard, Card, LoadingState, StatusBadge, Avatar, DoshaTag, Badge, Button } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { appointmentsAPI, usersAPI, attendanceAPI } from '../../services/api';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { path: '/doctor/dashboard', label: 'Dashboard', icon: Activity },
  { path: '/doctor/appointments', label: 'Appointments', icon: Calendar },
  { path: '/doctor/patients', label: 'My Patients', icon: Users },
  { path: '/doctor/attendance', label: 'Attendance', icon: CheckSquare },
  { path: '/doctor/prescriptions', label: 'Prescriptions', icon: Pill },
];

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [upcoming, setUpcoming] = useState([]);
  const [patients, setPatients] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [markingAttendance, setMarkingAttendance] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [apptRes, patientsRes, attRes] = await Promise.all([
          appointmentsAPI.getUpcoming(),
          usersAPI.getDoctorPatients(),
          attendanceAPI.getAll({ month: new Date().getMonth() + 1, year: new Date().getFullYear() })
        ]);
        setUpcoming(apptRes.data.appointments || []);
        setPatients(patientsRes.data.patients || []);
        const today = new Date().toDateString();
        const todayAtt = attRes.data.attendance?.find(a => new Date(a.date).toDateString() === today);
        setTodayAttendance(todayAtt);
      } catch (err) {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleMarkAttendance = async (status) => {
    setMarkingAttendance(true);
    try {
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
      const res = await attendanceAPI.mark({
        date: now.toISOString(),
        status,
        checkIn: status === 'present' ? timeStr : undefined
      });
      setTodayAttendance(res.data.attendance);
      toast.success(`Marked as ${status}`);
    } catch { toast.error('Failed to mark attendance'); }
    finally { setMarkingAttendance(false); }
  };

  if (loading) return <DashboardLayout navItems={NAV_ITEMS} role="doctor"><LoadingState /></DashboardLayout>;

  const profile = user?.doctorProfile || {};

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="doctor">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Good Morning, {user?.name?.split(' ').slice(0,2).join(' ')} 👨‍⚕️</h1>
        <p className="text-gray-500 text-sm mt-1">{profile.specialization} • {new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Attendance quick mark */}
      <div className={`rounded-2xl p-5 mb-6 border ${todayAttendance ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-gray-800">Today's Attendance</p>
            {todayAttendance ? (
              <p className="text-sm text-gray-600 mt-0.5">
                Status: <span className="font-bold text-emerald-700 capitalize">{todayAttendance.status}</span>
                {todayAttendance.checkIn && ` • Check-in: ${todayAttendance.checkIn}`}
              </p>
            ) : <p className="text-sm text-amber-700 mt-0.5">Not yet marked for today</p>}
          </div>
          {!todayAttendance && (
            <div className="flex gap-2">
              <Button onClick={() => handleMarkAttendance('present')} loading={markingAttendance} size="sm" variant="primary">Present</Button>
              <Button onClick={() => handleMarkAttendance('absent')} loading={markingAttendance} size="sm" variant="danger">Absent</Button>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="My Patients" value={patients.length} subtitle="Active patients" icon={Users} color="blue" />
        <StatCard title="Today's Sessions" value={upcoming.filter(a => new Date(a.date).toDateString() === new Date().toDateString()).length} subtitle="Scheduled today" icon={Calendar} color="emerald" />
        <StatCard title="This Week" value={upcoming.length} subtitle="Upcoming sessions" icon={ClipboardList} color="amber" />
        <StatCard title="Experience" value={`${profile.experience || 0}yr`} subtitle={profile.qualification} icon={Activity} color="teal" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Appointments */}
        <div className="lg:col-span-2">
          <Card title="Today's Schedule" subtitle="Upcoming patient sessions">
            {upcoming.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">No upcoming appointments</p>
            ) : (
              <div className="space-y-3">
                {upcoming.map(a => (
                  <div key={a._id} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:border-blue-200 hover:bg-blue-50/30 transition-all">
                    <Avatar name={a.patient?.name} color="blue" size="md" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm">{a.patient?.name}</p>
                      <p className="text-gray-500 text-xs">{a.therapy?.name || a.type} • {fmt(a.date)} at {a.startTime}</p>
                      {a.patient?.patientProfile?.dosha && <DoshaTag dosha={a.patient.patientProfile.dosha} />}
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Patient list */}
        <div>
          <Card title="My Patients" subtitle={`${patients.length} assigned`}>
            <div className="space-y-3">
              {patients.slice(0, 6).map(p => (
                <div key={p._id} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors">
                  <Avatar name={p.name} color="blue" size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      {p.patientProfile?.dosha && <DoshaTag dosha={p.patientProfile.dosha} />}
                    </div>
                  </div>
                  <div className="w-12 text-right">
                    <p className="text-xs text-gray-500">{p.patientProfile?.therapyProgress || 0}%</p>
                    <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                      <div className="h-1.5 rounded-full bg-blue-500" style={{ width: `${p.patientProfile?.therapyProgress || 0}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
