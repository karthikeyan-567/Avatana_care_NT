import React, { useEffect, useState } from 'react';
import { Calendar, Users, CheckSquare, Pill, Activity, Plus, X } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { Card, LoadingState, StatusBadge, Avatar, DoshaTag, Badge, Button, Modal, Input, Select, EmptyState, ProgressBar } from '../../components/common/UI';
import { appointmentsAPI, usersAPI, attendanceAPI, prescriptionsAPI, therapiesAPI } from '../../services/api';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { path: '/doctor/dashboard', label: 'Dashboard', icon: Activity },
  { path: '/doctor/appointments', label: 'Appointments', icon: Calendar },
  { path: '/doctor/patients', label: 'My Patients', icon: Users },
  { path: '/doctor/attendance', label: 'Attendance', icon: CheckSquare },
  { path: '/doctor/prescriptions', label: 'Prescriptions', icon: Pill },
];

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtShort = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

// ============ PATIENTS ============
export const DoctorPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [progressVal, setProgressVal] = useState(0);

  useEffect(() => {
    usersAPI.getDoctorPatients()
      .then(r => setPatients(r.data.patients || []))
      .catch(() => toast.error('Failed to load patients'))
      .finally(() => setLoading(false));
  }, []);

  const openPatient = (p) => { setSelected(p); setProgressVal(p.patientProfile?.therapyProgress || 0); };

  const updateProgress = async () => {
    setUpdating(true);
    try {
      await usersAPI.update(selected._id, { patientProfile: { ...selected.patientProfile, therapyProgress: progressVal } });
      setPatients(prev => prev.map(p => p._id === selected._id ? { ...p, patientProfile: { ...p.patientProfile, therapyProgress: progressVal } } : p));
      toast.success('Progress updated!');
      setSelected(null);
    } catch { toast.error('Failed to update'); }
    finally { setUpdating(false); }
  };

  if (loading) return <DashboardLayout navItems={NAV_ITEMS} role="doctor"><LoadingState /></DashboardLayout>;

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="doctor">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Patients ({patients.length})</h1>
      {patients.length === 0 ? (
        <Card><EmptyState icon={Users} title="No patients assigned" description="Patients assigned to you will appear here" /></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {patients.map(p => (
            <div key={p._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-5 cursor-pointer" onClick={() => openPatient(p)}>
              <div className="flex items-center gap-3 mb-4">
                <Avatar name={p.name} color="blue" size="lg" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 truncate">{p.name}</p>
                  <p className="text-xs text-gray-400">{p.email}</p>
                  {p.patientProfile?.dosha && <DoshaTag dosha={p.patientProfile.dosha} />}
                </div>
              </div>
              <div className="space-y-3">
                <ProgressBar value={p.patientProfile?.therapyProgress || 0} label="Therapy Progress" color="blue" />
                {p.patientProfile?.currentTherapy && (
                  <p className="text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                    Current: <span className="font-medium text-gray-700">{p.patientProfile.currentTherapy.name}</span>
                  </p>
                )}
                <div className="flex flex-wrap gap-1">
                  {p.patientProfile?.medicalHistory?.slice(0, 2).map(h => <Badge key={h} color="gray">{h}</Badge>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Patient Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.name || ''} size="md">
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-gray-400 text-xs">Email</p><p className="font-medium">{selected.email}</p></div>
              <div><p className="text-gray-400 text-xs">Phone</p><p className="font-medium">{selected.phone || '—'}</p></div>
              <div><p className="text-gray-400 text-xs">Blood Group</p><p className="font-medium">{selected.patientProfile?.bloodGroup || '—'}</p></div>
              <div><p className="text-gray-400 text-xs">Gender</p><p className="font-medium">{selected.patientProfile?.gender || '—'}</p></div>
              <div><p className="text-gray-400 text-xs">Dosha</p>{selected.patientProfile?.dosha ? <DoshaTag dosha={selected.patientProfile.dosha} /> : '—'}</div>
              <div><p className="text-gray-400 text-xs">Address</p><p className="font-medium text-xs">{selected.patientProfile?.address || '—'}</p></div>
            </div>
            {selected.patientProfile?.medicalHistory?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Medical History</p>
                <div className="flex flex-wrap gap-1">{selected.patientProfile.medicalHistory.map(h => <Badge key={h} color="amber">{h}</Badge>)}</div>
              </div>
            )}
            {selected.patientProfile?.allergies?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Allergies</p>
                <div className="flex flex-wrap gap-1">{selected.patientProfile.allergies.map(a => <Badge key={a} color="red">{a}</Badge>)}</div>
              </div>
            )}
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Update Therapy Progress</p>
              <div className="flex items-center gap-3">
                <input type="range" min="0" max="100" value={progressVal} onChange={e => setProgressVal(Number(e.target.value))} className="flex-1 accent-blue-500" />
                <span className="text-sm font-bold text-blue-600 w-10 text-right">{progressVal}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
                <div className="h-2 rounded-full bg-blue-500 transition-all" style={{ width: `${progressVal}%` }} />
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
              <Button onClick={updateProgress} loading={updating}>Update Progress</Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

// ============ ATTENDANCE ============
export const DoctorAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [month] = useState(new Date().getMonth() + 1);
  const [year] = useState(new Date().getFullYear());

  const load = () => {
    attendanceAPI.getAll({ month, year })
      .then(r => setAttendance(r.data.attendance || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markToday = async (status) => {
    setMarking(true);
    try {
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
      await attendanceAPI.mark({ date: now.toISOString(), status, checkIn: status === 'present' ? timeStr : undefined });
      toast.success(`Marked ${status} for today`);
      load();
    } catch { toast.error('Failed to mark'); }
    finally { setMarking(false); }
  };

  const today = new Date().toDateString();
  const todayRecord = attendance.find(a => new Date(a.date).toDateString() === today);
  const presentDays = attendance.filter(a => a.status === 'present' || a.status === 'half-day').length;
  const absentDays = attendance.filter(a => a.status === 'absent').length;

  if (loading) return <DashboardLayout navItems={NAV_ITEMS} role="doctor"><LoadingState /></DashboardLayout>;

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="doctor">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Attendance</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center">
          <p className="text-3xl font-bold text-emerald-600">{presentDays}</p>
          <p className="text-sm text-emerald-700 font-medium">Present</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center">
          <p className="text-3xl font-bold text-red-600">{absentDays}</p>
          <p className="text-sm text-red-700 font-medium">Absent</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-center">
          <p className="text-3xl font-bold text-blue-600">{attendance.length > 0 ? Math.round((presentDays / attendance.length) * 100) : 0}%</p>
          <p className="text-sm text-blue-700 font-medium">Rate</p>
        </div>
      </div>

      {/* Today's mark */}
      <div className={`rounded-2xl p-5 mb-6 border ${todayRecord ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="font-bold text-gray-800">Today — {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            {todayRecord
              ? <p className="text-sm text-emerald-700 mt-0.5">Status: <strong className="capitalize">{todayRecord.status}</strong>{todayRecord.checkIn && ` • Check-in: ${todayRecord.checkIn}`}{todayRecord.checkOut && ` • Check-out: ${todayRecord.checkOut}`}</p>
              : <p className="text-sm text-amber-700 mt-0.5">Attendance not yet marked</p>}
          </div>
          {!todayRecord && (
            <div className="flex gap-2 flex-wrap">
              <Button onClick={() => markToday('present')} loading={marking} size="sm">✓ Present</Button>
              <Button onClick={() => markToday('half-day')} loading={marking} size="sm" variant="secondary">½ Half Day</Button>
              <Button onClick={() => markToday('absent')} loading={marking} size="sm" variant="danger">✗ Absent</Button>
            </div>
          )}
        </div>
      </div>

      {/* Attendance list */}
      <Card title="This Month's Record">
        {attendance.length === 0 ? <EmptyState icon={CheckSquare} title="No records" description="Attendance records will appear here" /> : (
          <div className="space-y-2">
            {attendance.map(a => (
              <div key={a._id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${a.status === 'present' ? 'bg-emerald-500' : a.status === 'half-day' ? 'bg-amber-500' : a.status === 'leave' ? 'bg-violet-500' : 'bg-red-500'}`} />
                  <div>
                    <p className="text-sm font-medium text-gray-800">{fmtShort(a.date)} — {new Date(a.date).toLocaleDateString('en-IN', { weekday: 'long' })}</p>
                    {(a.checkIn || a.checkOut) && <p className="text-xs text-gray-400">{a.checkIn && `In: ${a.checkIn}`}{a.checkIn && a.checkOut && ' • '}{a.checkOut && `Out: ${a.checkOut}`}</p>}
                  </div>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
};

// ============ APPOINTMENTS ============
export const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    appointmentsAPI.getAll()
      .then(r => setAppointments(r.data.appointments || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status, notes) => {
    setUpdating(id);
    try {
      const res = await appointmentsAPI.update(id, { status, sessionNotes: notes });
      setAppointments(prev => prev.map(a => a._id === id ? res.data.appointment : a));
      toast.success(`Appointment marked as ${status}`);
    } catch { toast.error('Failed to update'); }
    finally { setUpdating(null); }
  };

  if (loading) return <DashboardLayout navItems={NAV_ITEMS} role="doctor"><LoadingState /></DashboardLayout>;

  const today = appointments.filter(a => new Date(a.date).toDateString() === new Date().toDateString());
  const upcoming = appointments.filter(a => new Date(a.date) > new Date() && a.status === 'scheduled');
  const past = appointments.filter(a => a.status === 'completed' || new Date(a.date) < new Date());

  const AppointmentCard = ({ a }) => (
    <div className="flex flex-col sm:flex-row gap-4 p-4 border border-gray-100 rounded-2xl hover:border-blue-200 transition-all">
      <div className="flex items-center gap-3 flex-1">
        <Avatar name={a.patient?.name} color="blue" size="md" />
        <div>
          <p className="font-semibold text-gray-800 text-sm">{a.patient?.name}</p>
          <p className="text-xs text-gray-500">{a.therapy?.name || a.type} • {fmt(a.date)} at {a.startTime}–{a.endTime}</p>
          {a.patient?.patientProfile?.dosha && <DoshaTag dosha={a.patient.patientProfile.dosha} />}
          {a.notes && <p className="text-xs text-gray-400 mt-1 italic">"{a.notes}"</p>}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
        <StatusBadge status={a.status} />
        {(a.status === 'scheduled' || a.status === 'confirmed') && (
          <>
            <Button size="sm" variant="primary" loading={updating === a._id} onClick={() => updateStatus(a._id, 'completed')}>Complete</Button>
            <Button size="sm" variant="secondary" loading={updating === a._id} onClick={() => updateStatus(a._id, 'in-progress')}>In Progress</Button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="doctor">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Appointments</h1>
      <div className="space-y-6">
        {today.length > 0 && (
          <Card title={`Today (${today.length})`} subtitle="Sessions scheduled for today">
            <div className="space-y-3">{today.map(a => <AppointmentCard key={a._id} a={a} />)}</div>
          </Card>
        )}
        {upcoming.length > 0 && (
          <Card title={`Upcoming (${upcoming.length})`} subtitle="Future sessions">
            <div className="space-y-3">{upcoming.map(a => <AppointmentCard key={a._id} a={a} />)}</div>
          </Card>
        )}
        {past.length > 0 && (
          <Card title="Past Sessions">
            <div className="space-y-3">{past.slice(0, 10).map(a => <AppointmentCard key={a._id} a={a} />)}</div>
          </Card>
        )}
        {appointments.length === 0 && <Card><EmptyState icon={Calendar} title="No appointments" /></Card>}
      </div>
    </DashboardLayout>
  );
};

// ============ PRESCRIPTIONS ============
export const DoctorPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [therapies, setTherapies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    patient: '', medicines: [{ name: '', dosage: '', frequency: '', duration: '', timing: 'after-meal', notes: '' }],
    dietaryAdvice: '', lifestyleAdvice: '', restrictions: '', followUpDate: '', notes: ''
  });

  useEffect(() => {
    Promise.all([
      prescriptionsAPI.getAll(),
      usersAPI.getDoctorPatients(),
      therapiesAPI.getAll()
    ]).then(([pRes, patRes, thRes]) => {
      setPrescriptions(pRes.data.prescriptions || []);
      setPatients(patRes.data.patients || []);
      setTherapies(thRes.data.therapies || []);
    }).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const addMedicine = () => setForm(f => ({ ...f, medicines: [...f.medicines, { name: '', dosage: '', frequency: '', duration: '', timing: 'after-meal', notes: '' }] }));
  const removeMedicine = (i) => setForm(f => ({ ...f, medicines: f.medicines.filter((_, idx) => idx !== i) }));
  const updateMed = (i, field, val) => setForm(f => ({ ...f, medicines: f.medicines.map((m, idx) => idx === i ? { ...m, [field]: val } : m) }));

  const handleSave = async () => {
    if (!form.patient) return toast.error('Select a patient');
    if (!form.medicines[0].name) return toast.error('Add at least one medicine');
    setSaving(true);
    try {
      const payload = {
        patient: form.patient,
        medicines: form.medicines.filter(m => m.name),
        dietaryAdvice: form.dietaryAdvice.split('\n').filter(Boolean),
        lifestyleAdvice: form.lifestyleAdvice.split('\n').filter(Boolean),
        restrictions: form.restrictions.split('\n').filter(Boolean),
        followUpDate: form.followUpDate || undefined,
        notes: form.notes
      };
      const res = await prescriptionsAPI.create(payload);
      setPrescriptions(prev => [res.data.prescription, ...prev]);
      setShowModal(false);
      toast.success('Prescription created!');
      setForm({ patient: '', medicines: [{ name: '', dosage: '', frequency: '', duration: '', timing: 'after-meal', notes: '' }], dietaryAdvice: '', lifestyleAdvice: '', restrictions: '', followUpDate: '', notes: '' });
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <DashboardLayout navItems={NAV_ITEMS} role="doctor"><LoadingState /></DashboardLayout>;

  return (
    <DashboardLayout navItems={NAV_ITEMS} role="doctor">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Prescriptions</h1>
        <Button onClick={() => setShowModal(true)}><Plus className="w-4 h-4" /> New Prescription</Button>
      </div>

      {prescriptions.length === 0 ? (
        <Card><EmptyState icon={Pill} title="No prescriptions" description="Create prescriptions for your patients" action={<Button onClick={() => setShowModal(true)}>Create First Prescription</Button>} /></Card>
      ) : (
        <div className="space-y-4">
          {prescriptions.map(p => (
            <Card key={p._id} title={`Prescription for ${p.patient?.name}`} subtitle={`Created ${fmt(p.createdAt)}`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Medicines ({p.medicines?.length})</p>
                  <div className="space-y-2">
                    {p.medicines?.map((m, i) => (
                      <div key={i} className="flex items-start gap-2 p-2 bg-blue-50 rounded-lg">
                        <Pill className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-gray-800">{m.name}</p>
                          <p className="text-xs text-gray-500">{m.dosage} • {m.frequency} • {m.duration}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  {p.dietaryAdvice?.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Diet</p>
                      <div className="flex flex-wrap gap-1">{p.dietaryAdvice.slice(0,3).map((d,i) => <Badge key={i} color="emerald">{d}</Badge>)}</div>
                    </div>
                  )}
                  {p.restrictions?.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Restrictions</p>
                      <div className="flex flex-wrap gap-1">{p.restrictions.slice(0,3).map((r,i) => <Badge key={i} color="red">{r}</Badge>)}</div>
                    </div>
                  )}
                  {p.followUpDate && <p className="text-xs text-amber-700 bg-amber-50 rounded-lg px-2 py-1">📅 Follow-up: {fmt(p.followUpDate)}</p>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* New Prescription Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Prescription" size="lg">
        <div className="space-y-5">
          <Select label="Patient *" value={form.patient} onChange={e => setForm(f => ({ ...f, patient: e.target.value }))}>
            <option value="">Select patient</option>
            {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
          </Select>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-700">Medicines *</p>
              <button onClick={addMedicine} className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"><Plus className="w-3 h-3" /> Add</button>
            </div>
            <div className="space-y-3">
              {form.medicines.map((med, i) => (
                <div key={i} className="bg-gray-50 rounded-xl p-3 space-y-2 relative">
                  {i > 0 && <button onClick={() => removeMedicine(i)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500"><X className="w-3.5 h-3.5" /></button>}
                  <div className="grid grid-cols-2 gap-2">
                    <Input placeholder="Medicine name *" value={med.name} onChange={e => updateMed(i, 'name', e.target.value)} />
                    <Input placeholder="Dosage (e.g., 5g)" value={med.dosage} onChange={e => updateMed(i, 'dosage', e.target.value)} />
                    <Input placeholder="Frequency (Twice daily)" value={med.frequency} onChange={e => updateMed(i, 'frequency', e.target.value)} />
                    <Input placeholder="Duration (30 days)" value={med.duration} onChange={e => updateMed(i, 'duration', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Select value={med.timing} onChange={e => updateMed(i, 'timing', e.target.value)}>
                      <option value="before-meal">Before Meal</option>
                      <option value="after-meal">After Meal</option>
                      <option value="with-meal">With Meal</option>
                      <option value="bedtime">Bedtime</option>
                    </Select>
                    <Input placeholder="Notes (optional)" value={med.notes} onChange={e => updateMed(i, 'notes', e.target.value)} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Dietary Advice (one per line)</label>
              <textarea rows={3} value={form.dietaryAdvice} onChange={e => setForm(f => ({ ...f, dietaryAdvice: e.target.value }))} placeholder="Warm foods only&#10;No cold drinks" className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 resize-none" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Restrictions (one per line)</label>
              <textarea rows={3} value={form.restrictions} onChange={e => setForm(f => ({ ...f, restrictions: e.target.value }))} placeholder="No caffeine&#10;Avoid spicy food" className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 resize-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Follow-up Date" type="date" value={form.followUpDate} onChange={e => setForm(f => ({ ...f, followUpDate: e.target.value }))} />
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Notes</label>
              <textarea rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 resize-none" />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2 border-t">
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving} className="bg-blue-600 hover:bg-blue-700">Save Prescription</Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default DoctorPatients;
