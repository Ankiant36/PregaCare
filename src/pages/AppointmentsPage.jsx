import React, { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, Pencil, Trash2, XCircle } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';
import { APPOINTMENT_STATUS_STYLES } from '../styles/theme';

export default function AppointmentsPage({ preselectedDoctorId = '' }) {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    doctor_id: preselectedDoctorId ? String(preselectedDoctorId) : '',
    appointment_date: new Date().toISOString().slice(0, 10),
    appointment_time: '10:00',
    reason: '',
    notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ type: 'info', text: '' });

  useEffect(() => {
    if (preselectedDoctorId) {
      setForm((f) => ({ ...f, doctor_id: String(preselectedDoctorId) }));
    }
  }, [preselectedDoctorId]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [apptRes, docRes] = await Promise.all([
        api.listAppointments(),
        api.listDoctors(false),
      ]);
      setAppointments(apptRes.appointments || []);
      const activeDocs = docRes.doctors || [];
      setDoctors(activeDocs);
      setForm((prev) => ({
        ...prev,
        doctor_id:
          prev.doctor_id || (activeDocs[0] ? String(activeDocs[0].doctor_id) : ''),
      }));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      doctor_id: doctors[0] ? String(doctors[0].doctor_id) : '',
      appointment_date: new Date().toISOString().slice(0, 10),
      appointment_time: '10:00',
      reason: '',
      notes: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice({ type: 'info', text: '' });

    const payload = {
      doctor_id: Number(form.doctor_id),
      appointment_date: form.appointment_date,
      appointment_time:
        form.appointment_time.length === 5
          ? `${form.appointment_time}:00`
          : form.appointment_time,
      reason: form.reason.trim(),
      notes: form.notes.trim() || null,
    };

    try {
      if (editingId) {
        await api.updateAppointment(editingId, payload);
        setNotice({ type: 'success', text: 'Appointment updated.' });
      } else {
        await api.bookAppointment(payload);
        setNotice({ type: 'success', text: 'Appointment booked and confirmed.' });
      }
      resetForm();
      await loadAll();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (appt) => {
    setEditingId(appt.appointment_id);
    setForm({
      doctor_id: String(appt.doctor_id),
      appointment_date: appt.appointment_date,
      appointment_time: String(appt.appointment_time).slice(0, 5),
      reason: appt.reason,
      notes: appt.notes || '',
    });
  };

  const handleCancelAppointment = async (id) => {
    try {
      await api.updateAppointment(id, { status: 'cancelled' });
      setNotice({ type: 'success', text: 'Appointment marked as cancelled.' });
      await loadAll();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteAppointment(id);
      setNotice({ type: 'success', text: 'Appointment deleted.' });
      if (editingId === id) resetForm();
      await loadAll();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const filtered =
    filterStatus === 'all'
      ? appointments
      : appointments.filter((a) => a.status === filterStatus);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#9D4E7B]">Visit Coordination</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
          Appointments
        </h1>
      </div>

      <StatusNotice
        type={notice.type}
        message={notice.text}
        onDismiss={() => setNotice({ type: 'info', text: '' })}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 pc-card p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#24192C]">
            {editingId ? 'Reschedule / Update Appointment' : 'Book New Appointment'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Select Doctor *
              </label>
              <select
                required
                value={form.doctor_id}
                onChange={(e) => setForm((f) => ({ ...f, doctor_id: e.target.value }))}
                className="pc-input"
              >
                <option value="" disabled>
                  Choose a specialist
                </option>
                {doctors.map((d) => (
                  <option key={d.doctor_id} value={d.doctor_id}>
                    {d.full_name} — {d.specialization}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.appointment_date}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, appointment_date: e.target.value }))
                  }
                  className="pc-input font-mono-nums"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Time *
                </label>
                <input
                  type="time"
                  required
                  value={form.appointment_time}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, appointment_time: e.target.value }))
                  }
                  className="pc-input font-mono-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Reason for Visit *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={form.reason}
                onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                placeholder="e.g., Routine 2nd Trimester Prenatal Checkup"
                className="pc-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Questions / Notes
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Topics to discuss with your doctor"
                className="pc-input"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={submitting || doctors.length === 0}
                className="pc-btn-primary flex-1"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Saving...'
                    : editingId
                    ? 'Save Changes'
                    : 'Confirm Appointment'}
                </span>
              </button>
              {editingId ? (
                <button type="button" onClick={resetForm} className="pc-btn-secondary">
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </section>

        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-[#24192C]">
              Appointment History
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F3FA] border border-[#EADFF0]">
              {['all', 'scheduled', 'completed', 'cancelled'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium capitalize cursor-pointer whitespace-nowrap ${
                    filterStatus === st
                      ? 'bg-white text-[#9D4E7B] border border-[#EADFF0]'
                      : 'text-[#5C4C68] hover:text-[#24192C]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="h-48 pc-card animate-pulse bg-[#F7F3FA]" />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No Appointments Found"
              description="Book an appointment with a specialist from the form on the left."
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((appt) => {
                const badge =
                  APPOINTMENT_STATUS_STYLES[appt.status] ||
                  APPOINTMENT_STATUS_STYLES.scheduled;
                return (
                  <article key={appt.appointment_id} className="pc-card p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-[#24192C]">
                          {appt.doctor_name}
                        </h3>
                        <p className="text-xs text-[#5C4C68]">
                          {appt.specialization} · {appt.hospital_clinic}
                        </p>
                      </div>
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-xs font-medium ${badge.classes}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <div className="text-sm text-[#24192C]">
                      <p className="font-medium">{appt.reason}</p>
                      {appt.notes ? (
                        <p className="mt-1 text-xs text-[#5C4C68]">{appt.notes}</p>
                      ) : null}
                    </div>

                    <div className="pt-3 border-t border-[#F2EAF6] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="font-mono-nums text-[#5C4C68]">
                        {appt.appointment_date} at{' '}
                        {String(appt.appointment_time).slice(0, 5)}
                      </span>
                      <div className="flex items-center gap-3">
                        {appt.status === 'scheduled' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleEdit(appt)}
                              className="inline-flex items-center gap-1 font-medium text-[#7C5BA6] hover:underline cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleCancelAppointment(appt.appointment_id)
                              }
                              className="inline-flex items-center gap-1 font-medium text-amber-800 hover:underline cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          </>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => handleDelete(appt.appointment_id)}
                          className="inline-flex items-center gap-1 font-medium text-rose-700 hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
