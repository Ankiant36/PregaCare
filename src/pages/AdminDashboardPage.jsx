import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Pencil, Plus, Trash2, UserCheck, UserX } from 'lucide-react';
import MetricTile from '../components/MetricTile';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';
import { APPOINTMENT_STATUS_STYLES, SEVERITY_STYLES } from '../styles/theme';

const EMPTY_DOC_FORM = {
  full_name: '',
  specialization: '',
  hospital_clinic: '',
  email: '',
  phone: '',
  available_days: 'Mon, Wed, Fri',
  consultation_hours: '09:00 AM - 04:00 PM',
  bio: '',
  is_active: true,
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('patients');
  const [overview, setOverview] = useState(null);
  const [patients, setPatients] = useState([]);
  const [selectedPatientData, setSelectedPatientData] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [activity, setActivity] = useState([]);
  const [docForm, setDocForm] = useState(EMPTY_DOC_FORM);
  const [editingDocId, setEditingDocId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: 'info', text: '' });

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, pat, doc, appt, act] = await Promise.all([
        api.adminOverview(),
        api.adminPatients(),
        api.listDoctors(true),
        api.adminAppointments(),
        api.adminActivity(),
      ]);
      setOverview(ov.metrics);
      setPatients(pat.patients || []);
      setDoctors(doc.doctors || []);
      setAppointments(appt.appointments || []);
      setActivity(act.activity || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleTogglePatientStatus = async (patient) => {
    try {
      await api.adminSetPatientStatus(patient.patient_id, !patient.is_active);
      setNotice({
        type: 'success',
        text: `Updated account status for ${patient.full_name}.`,
      });
      await loadAdminData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleInspectPatient = async (patientId) => {
    try {
      const data = await api.adminPatientRecords(patientId);
      setSelectedPatientData(data);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleSaveDoctor = async (e) => {
    e.preventDefault();
    try {
      if (editingDocId) {
        await api.updateDoctor(editingDocId, docForm);
        setNotice({ type: 'success', text: 'Doctor record updated.' });
      } else {
        await api.createDoctor(docForm);
        setNotice({ type: 'success', text: 'New doctor added to directory.' });
      }
      setEditingDocId(null);
      setDocForm(EMPTY_DOC_FORM);
      await loadAdminData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleDeleteDoctor = async (doctorId) => {
    try {
      const res = await api.deleteDoctor(doctorId);
      setNotice({ type: 'success', text: res.message || 'Doctor updated.' });
      await loadAdminData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleAppointmentStatus = async (appointmentId, status) => {
    try {
      await api.adminUpdateAppointment(appointmentId, { status });
      setNotice({ type: 'success', text: `Appointment marked ${status}.` });
      await loadAdminData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#7C5BA6]">System Administration</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
          PregaCare Admin Dashboard
        </h1>
      </div>

      <StatusNotice
        type={notice.type}
        message={notice.text}
        onDismiss={() => setNotice({ type: 'info', text: '' })}
      />

      {overview ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricTile
            label="Registered Patients"
            value={overview.total_patients}
            detail={`${overview.active_pregnancies} active pregnancy profiles`}
          />
          <MetricTile
            label="Active Doctors"
            value={overview.active_doctors}
            detail={`${overview.scheduled_appointments} scheduled appointments`}
          />
          <MetricTile
            label="Clinical Records Stored"
            value={overview.total_health_records + overview.total_symptom_logs}
            detail={`${overview.total_health_records} vitals · ${overview.total_symptom_logs} symptom logs`}
          />
        </div>
      ) : null}

      {/* Admin Module Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F7F3FA] border border-[#EADFF0] w-fit">
        {[
          { id: 'patients', label: 'Registered Patients' },
          { id: 'doctors', label: 'Doctor Management' },
          { id: 'appointments', label: 'Appointments' },
          { id: 'activity', label: 'System Activity' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-[#9D4E7B] border border-[#EADFF0]'
                : 'text-[#5C4C68] hover:text-[#24192C]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-56 pc-card animate-pulse bg-[#F7F3FA]" />
      ) : null}

      {/* TAB 1: REGISTERED PATIENTS */}
      {!loading && activeTab === 'patients' ? (
        <div className="space-y-5">
          <div className="pc-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF7FC] border-b border-[#EADFF0] text-xs text-[#7D6D89]">
                  <tr>
                    <th className="py-3 px-4 font-medium">Patient</th>
                    <th className="py-3 px-4 font-medium">Pregnancy</th>
                    <th className="py-3 px-4 font-medium text-right">Health Logs</th>
                    <th className="py-3 px-4 font-medium text-right">Appointments</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EAF6]">
                  {patients.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 px-4 text-center text-[#5C4C68]">
                        No patients registered yet. Registered patient records will appear
                        here.
                      </td>
                    </tr>
                  ) : (
                    patients.map((pat) => (
                      <tr key={pat.patient_id} className="hover:bg-[#FAF7FC]">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#24192C]">{pat.full_name}</p>
                          <p className="text-xs text-[#7D6D89]">{pat.email}</p>
                        </td>
                        <td className="py-3 px-4 font-mono-nums text-xs text-[#5C4C68]">
                          {pat.current_week
                            ? `Week ${pat.current_week} · Trimester ${pat.trimester}`
                            : 'Not set'}
                        </td>
                        <td className="py-3 px-4 font-mono-nums text-right text-[#24192C]">
                          {pat.health_record_count}
                        </td>
                        <td className="py-3 px-4 font-mono-nums text-right text-[#24192C]">
                          {pat.appointment_count}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium ${
                              pat.is_active
                                ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                                : 'text-rose-800 bg-rose-50 border-rose-200'
                            }`}
                          >
                            {pat.is_active ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleInspectPatient(pat.patient_id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#7C5BA6] hover:underline mr-3 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View Records
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTogglePatientStatus(pat)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#9D4E7B] hover:underline cursor-pointer"
                          >
                            {pat.is_active ? (
                              <>
                                <UserX className="h-3.5 w-3.5" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5" />
                                Activate
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {selectedPatientData ? (
            <div className="pc-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#24192C]">
                    Patient Record Summary: {selectedPatientData.patient.full_name}
                  </h2>
                  <p className="text-xs text-[#5C4C68]">
                    {selectedPatientData.patient.email} · Blood Group:{' '}
                    {selectedPatientData.patient.blood_group || 'Unspecified'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPatientData(null)}
                  className="pc-btn-secondary !py-1 !px-3 !text-xs"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="pc-surface-subtle p-4 space-y-1">
                  <p className="font-semibold text-[#24192C]">Pregnancy Profile</p>
                  {selectedPatientData.pregnancy ? (
                    <>
                      <p className="font-mono-nums text-[#5C4C68]">
                        LMP: {selectedPatientData.pregnancy.lmp_date}
                      </p>
                      <p className="font-mono-nums text-[#5C4C68]">
                        Est. Due: {selectedPatientData.pregnancy.estimated_due_date}
                      </p>
                      <p className="font-mono-nums text-[#5C4C68]">
                        Week {selectedPatientData.pregnancy.current_week} · Trimester{' '}
                        {selectedPatientData.pregnancy.trimester}
                      </p>
                    </>
                  ) : (
                    <p className="text-[#7D6D89]">No pregnancy profile recorded.</p>
                  )}
                </div>

                <div className="pc-surface-subtle p-4 space-y-1.5">
                  <p className="font-semibold text-[#24192C]">Latest Health Vitals</p>
                  {selectedPatientData.health_records.slice(0, 3).map((r) => (
                    <p key={r.record_id} className="font-mono-nums text-[#5C4C68]">
                      {r.record_date}: {r.weight_kg} kg · {r.systolic_bp}/
                      {r.diastolic_bp} · {r.blood_sugar_mg_dl} mg/dL
                    </p>
                  ))}
                  {selectedPatientData.health_records.length === 0 ? (
                    <p className="text-[#7D6D89]">No health readings.</p>
                  ) : null}
                </div>

                <div className="pc-surface-subtle p-4 space-y-1.5">
                  <p className="font-semibold text-[#24192C]">Recent Symptoms</p>
                  {selectedPatientData.symptoms.slice(0, 3).map((s) => {
                    const sev = SEVERITY_STYLES[s.severity] || SEVERITY_STYLES.mild;
                    return (
                      <p key={s.symptom_id} className="text-[#5C4C68]">
                        <span className="font-mono-nums">{s.log_date}</span>:{' '}
                        {s.symptom_name} ({sev.label})
                      </p>
                    );
                  })}
                  {selectedPatientData.symptoms.length === 0 ? (
                    <p className="text-[#7D6D89]">No symptom entries.</p>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* TAB 2: DOCTOR MANAGEMENT */}
      {!loading && activeTab === 'doctors' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 pc-card p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#24192C]">
              {editingDocId ? 'Update Doctor' : 'Add Doctor'}
            </h2>
            <form onSubmit={handleSaveDoctor} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name (e.g., Dr. Maya Patel, MD)"
                value={docForm.full_name}
                onChange={(e) =>
                  setDocForm((f) => ({ ...f, full_name: e.target.value }))
                }
                className="pc-input"
              />
              <input
                type="text"
                required
                placeholder="Specialization"
                value={docForm.specialization}
                onChange={(e) =>
                  setDocForm((f) => ({ ...f, specialization: e.target.value }))
                }
                className="pc-input"
              />
              <input
                type="text"
                required
                placeholder="Hospital / Clinic"
                value={docForm.hospital_clinic}
                onChange={(e) =>
                  setDocForm((f) => ({ ...f, hospital_clinic: e.target.value }))
                }
                className="pc-input"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={docForm.email}
                  onChange={(e) => setDocForm((f) => ({ ...f, email: e.target.value }))}
                  className="pc-input"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone"
                  value={docForm.phone}
                  onChange={(e) => setDocForm((f) => ({ ...f, phone: e.target.value }))}
                  className="pc-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Available Days"
                  value={docForm.available_days}
                  onChange={(e) =>
                    setDocForm((f) => ({ ...f, available_days: e.target.value }))
                  }
                  className="pc-input"
                />
                <input
                  type="text"
                  required
                  placeholder="Hours"
                  value={docForm.consultation_hours}
                  onChange={(e) =>
                    setDocForm((f) => ({ ...f, consultation_hours: e.target.value }))
                  }
                  className="pc-input"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Short Bio"
                value={docForm.bio}
                onChange={(e) => setDocForm((f) => ({ ...f, bio: e.target.value }))}
                className="pc-input"
              />
              <label className="flex items-center gap-2 text-xs text-[#24192C]">
                <input
                  type="checkbox"
                  checked={docForm.is_active}
                  onChange={(e) =>
                    setDocForm((f) => ({ ...f, is_active: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#9D4E7B]"
                />
                <span>Active in Directory</span>
              </label>

              <div className="flex items-center gap-2">
                <button type="submit" className="pc-btn-primary flex-1">
                  <Plus className="h-4 w-4" />
                  <span>{editingDocId ? 'Update Doctor' : 'Add Doctor'}</span>
                </button>
                {editingDocId ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDocId(null);
                      setDocForm(EMPTY_DOC_FORM);
                    }}
                    className="pc-btn-secondary"
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          </section>

          <section className="lg:col-span-7 pc-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF7FC] border-b border-[#EADFF0] text-xs text-[#7D6D89]">
                  <tr>
                    <th className="py-3 px-4 font-medium">Doctor</th>
                    <th className="py-3 px-4 font-medium">Clinic</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EAF6]">
                  {doctors.map((doc) => (
                    <tr key={doc.doctor_id} className="hover:bg-[#FAF7FC]">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#24192C]">{doc.full_name}</p>
                        <p className="text-xs text-[#5C4C68]">{doc.specialization}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5C4C68]">
                        {doc.hospital_clinic}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium ${
                            doc.is_active
                              ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                              : 'text-[#5C4C68] bg-[#F7F3FA] border-[#EADFF0]'
                          }`}
                        >
                          {doc.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDocId(doc.doctor_id);
                            setDocForm({
                              full_name: doc.full_name,
                              specialization: doc.specialization,
                              hospital_clinic: doc.hospital_clinic,
                              email: doc.email,
                              phone: doc.phone,
                              available_days: doc.available_days,
                              consultation_hours: doc.consultation_hours,
                              bio: doc.bio || '',
                              is_active: Boolean(doc.is_active),
                            });
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#7C5BA6] hover:underline mr-3 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDoctor(doc.doctor_id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 3: APPOINTMENTS */}
      {!loading && activeTab === 'appointments' ? (
        <div className="pc-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF7FC] border-b border-[#EADFF0] text-xs text-[#7D6D89]">
                <tr>
                  <th className="py-3 px-4 font-medium">Patient</th>
                  <th className="py-3 px-4 font-medium">Doctor</th>
                  <th className="py-3 px-4 font-medium">Schedule</th>
                  <th className="py-3 px-4 font-medium">Reason</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EAF6]">
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-[#5C4C68]">
                      No appointments booked in the system yet.
                    </td>
                  </tr>
                ) : (
                  appointments.map((appt) => {
                    const badge =
                      APPOINTMENT_STATUS_STYLES[appt.status] ||
                      APPOINTMENT_STATUS_STYLES.scheduled;
                    return (
                      <tr key={appt.appointment_id} className="hover:bg-[#FAF7FC]">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#24192C]">
                            {appt.patient_name}
                          </p>
                          <p className="text-xs text-[#7D6D89]">{appt.patient_email}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#24192C]">{appt.doctor_name}</p>
                          <p className="text-xs text-[#7D6D89]">{appt.specialization}</p>
                        </td>
                        <td className="py-3 px-4 font-mono-nums text-xs text-[#5C4C68]">
                          {appt.appointment_date} {String(appt.appointment_time).slice(0, 5)}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#5C4C68]">{appt.reason}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${badge.classes}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <select
                            aria-label={`Status for appointment ${appt.appointment_id}`}
                            value={appt.status}
                            onChange={(e) =>
                              handleAppointmentStatus(appt.appointment_id, e.target.value)
                            }
                            className="rounded-lg border border-[#DCCDE5] bg-white px-2 py-1 text-xs"
                          >
                            <option value="scheduled">Scheduled</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* TAB 4: SYSTEM ACTIVITY */}
      {!loading && activeTab === 'activity' ? (
        <div className="pc-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#24192C]">
            Recent System Activity
          </h2>
          {activity.length === 0 ? (
            <p className="text-sm text-[#5C4C68]">
              No patient registrations or clinical activity recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-[#F2EAF6]">
              {activity.map((item, idx) => (
                <li
                  key={`${item.event_type}-${idx}`}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-semibold text-[#9D4E7B]">
                      {item.event_type}
                    </span>{' '}
                    <span className="text-[#24192C]">· {item.actor_name}</span>
                    <p className="text-xs text-[#5C4C68]">{item.description}</p>
                  </div>
                  <span className="font-mono-nums text-xs text-[#7D6D89] whitespace-nowrap">
                    {String(item.event_time).replace('T', ' ').slice(0, 19)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
