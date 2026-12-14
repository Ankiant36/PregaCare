import React, { useEffect, useMemo, useState } from 'react';
import { Save } from 'lucide-react';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';
import { useAuth } from '../services/authContext';
import { calculatePregnancyMetrics } from '../services/localStore';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function PregnancyProfilePage() {
  const { refreshUser } = useAuth();
  const [personal, setPersonal] = useState({
    full_name: '',
    date_of_birth: '',
    phone: '',
    blood_group: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    address: '',
    medical_notes: '',
  });
  const [pregnancy, setPregnancy] = useState({
    lmp_date: '',
    pre_pregnancy_weight_kg: '',
    gravida: 1,
    para: 0,
    status: 'active',
    notes: '',
  });
  const [pregnancyCalc, setPregnancyCalc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [savingPregnancy, setSavingPregnancy] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: 'info', text: '' });

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const [prof, pregRes] = await Promise.all([
          api.getProfile(),
          api.getPregnancy(),
        ]);
        if (prof) {
          setPersonal({
            full_name: prof.full_name || '',
            date_of_birth: prof.date_of_birth || '',
            phone: prof.phone || '',
            blood_group: prof.blood_group || '',
            emergency_contact_name: prof.emergency_contact_name || '',
            emergency_contact_phone: prof.emergency_contact_phone || '',
            address: prof.address || '',
            medical_notes: prof.medical_notes || '',
          });
        }
        if (pregRes?.pregnancy) {
          const p = pregRes.pregnancy;
          setPregnancy({
            lmp_date: p.lmp_date || '',
            pre_pregnancy_weight_kg: p.pre_pregnancy_weight_kg ?? '',
            gravida: p.gravida ?? 1,
            para: p.para ?? 0,
            status: p.status || 'active',
            notes: p.notes || '',
          });
          setPregnancyCalc(p);
        }
      } catch (err) {
        setStatusMsg({ type: 'error', text: err.message });
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  const handleSavePersonal = async (e) => {
    e.preventDefault();
    setSavingPersonal(true);
    setStatusMsg({ type: 'info', text: '' });
    try {
      await api.updateProfile({
        ...personal,
        date_of_birth: personal.date_of_birth || null,
        phone: personal.phone || null,
        blood_group: personal.blood_group || null,
        emergency_contact_name: personal.emergency_contact_name || null,
        emergency_contact_phone: personal.emergency_contact_phone || null,
        address: personal.address || null,
        medical_notes: personal.medical_notes || null,
      });
      await refreshUser();
      setStatusMsg({ type: 'success', text: 'Personal profile saved.' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSavingPersonal(false);
    }
  };

  const handleSavePregnancy = async (e) => {
    e.preventDefault();
    setSavingPregnancy(true);
    setStatusMsg({ type: 'info', text: '' });
    try {
      const res = await api.savePregnancy({
        lmp_date: pregnancy.lmp_date,
        pre_pregnancy_weight_kg: pregnancy.pre_pregnancy_weight_kg
          ? Number(pregnancy.pre_pregnancy_weight_kg)
          : null,
        gravida: Number(pregnancy.gravida) || 1,
        para: Number(pregnancy.para) || 0,
        status: pregnancy.status,
        notes: pregnancy.notes || null,
      });
      setPregnancyCalc(res.pregnancy);
      setStatusMsg({
        type: 'success',
        text: 'Pregnancy profile saved and estimated dates updated.',
      });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSavingPregnancy(false);
    }
  };

  const liveCalc = useMemo(() => {
    if (pregnancy.lmp_date) {
      try {
        return calculatePregnancyMetrics(pregnancy.lmp_date);
      } catch {
        return pregnancyCalc;
      }
    }
    return pregnancyCalc;
  }, [pregnancy.lmp_date, pregnancyCalc]);

  if (loading) {
    return <div className="h-64 pc-card animate-pulse bg-[#F7F3FA]" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#9D4E7B]">Maternal Profile</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
          Personal &amp; Pregnancy Profile
        </h1>
      </div>

      <StatusNotice
        type={statusMsg.type}
        message={statusMsg.text}
        onDismiss={() => setStatusMsg({ type: 'info', text: '' })}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Personal & Emergency Information */}
        <section className="lg:col-span-7 pc-card p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#24192C]">
            Personal &amp; Emergency Details
          </h2>
          <form onSubmit={handleSavePersonal} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={personal.full_name}
                  onChange={(e) =>
                    setPersonal((p) => ({ ...p, full_name: e.target.value }))
                  }
                  className="pc-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={personal.date_of_birth}
                  onChange={(e) =>
                    setPersonal((p) => ({ ...p, date_of_birth: e.target.value }))
                  }
                  className="pc-input font-mono-nums"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Blood Group
                </label>
                <select
                  value={personal.blood_group}
                  onChange={(e) =>
                    setPersonal((p) => ({ ...p, blood_group: e.target.value }))
                  }
                  className="pc-input"
                >
                  <option value="">Select</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={personal.phone}
                  onChange={(e) =>
                    setPersonal((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="pc-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Emergency Contact Name
                </label>
                <input
                  type="text"
                  value={personal.emergency_contact_name}
                  onChange={(e) =>
                    setPersonal((p) => ({
                      ...p,
                      emergency_contact_name: e.target.value,
                    }))
                  }
                  className="pc-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Emergency Contact Phone
                </label>
                <input
                  type="tel"
                  value={personal.emergency_contact_phone}
                  onChange={(e) =>
                    setPersonal((p) => ({
                      ...p,
                      emergency_contact_phone: e.target.value,
                    }))
                  }
                  className="pc-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Home Address
                </label>
                <input
                  type="text"
                  value={personal.address}
                  onChange={(e) =>
                    setPersonal((p) => ({ ...p, address: e.target.value }))
                  }
                  className="pc-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Allergies / Background Notes
                </label>
                <textarea
                  rows={3}
                  value={personal.medical_notes}
                  onChange={(e) =>
                    setPersonal((p) => ({ ...p, medical_notes: e.target.value }))
                  }
                  placeholder="Optional allergies or maternal health notes for reference"
                  className="pc-input"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPersonal}
              className="pc-btn-primary"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{savingPersonal ? 'Saving...' : 'Save Personal Profile'}</span>
            </button>
          </form>
        </section>

        {/* Pregnancy Profile Form */}
        <section className="lg:col-span-5 pc-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#24192C]">
              Pregnancy Profile
            </h2>
            <p className="mt-1 text-xs text-[#5C4C68]">
              Enter your Last Menstrual Period (LMP) date to automatically calculate your
              pregnancy week, trimester, and estimated delivery date.
            </p>
          </div>

          <form onSubmit={handleSavePregnancy} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Last Menstrual Period (LMP) Date *
              </label>
              <input
                type="date"
                required
                value={pregnancy.lmp_date}
                onChange={(e) =>
                  setPregnancy((p) => ({ ...p, lmp_date: e.target.value }))
                }
                className="pc-input font-mono-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Gravida (Pregnancies)
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={pregnancy.gravida}
                  onChange={(e) =>
                    setPregnancy((p) => ({ ...p, gravida: e.target.value }))
                  }
                  className="pc-input font-mono-nums"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Para (Prior Births)
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={pregnancy.para}
                  onChange={(e) =>
                    setPregnancy((p) => ({ ...p, para: e.target.value }))
                  }
                  className="pc-input font-mono-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Pre-Pregnancy Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={30}
                  max={200}
                  value={pregnancy.pre_pregnancy_weight_kg}
                  onChange={(e) =>
                    setPregnancy((p) => ({
                      ...p,
                      pre_pregnancy_weight_kg: e.target.value,
                    }))
                  }
                  placeholder="e.g., 58.5"
                  className="pc-input font-mono-nums"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Profile Status
                </label>
                <select
                  value={pregnancy.status}
                  onChange={(e) =>
                    setPregnancy((p) => ({ ...p, status: e.target.value }))
                  }
                  className="pc-input"
                >
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Pregnancy Care Notes
              </label>
              <textarea
                rows={3}
                value={pregnancy.notes}
                onChange={(e) =>
                  setPregnancy((p) => ({ ...p, notes: e.target.value }))
                }
                placeholder="Notes for your prenatal care plan"
                className="pc-input"
              />
            </div>

            <button
              type="submit"
              disabled={savingPregnancy}
              className="pc-btn-primary w-full"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>
                {savingPregnancy ? 'Saving...' : 'Save Pregnancy Profile'}
              </span>
            </button>
          </form>

          {liveCalc ? (
            <div className="pc-surface-subtle p-4 text-xs space-y-1.5">
              <p className="font-semibold text-[#24192C]">
                {pregnancyCalc && pregnancyCalc.lmp_date === liveCalc.lmp_date
                  ? 'Calculated Estimate (Saved)'
                  : 'Automatic Calculation Preview'}
              </p>
              <p className="font-mono-nums text-[#5C4C68]">
                Week {liveCalc.current_week} (Day {liveCalc.current_day_in_week}) · Trimester{' '}
                {liveCalc.trimester}
              </p>
              <p className="font-mono-nums text-[#5C4C68]">
                Estimated Delivery Date: {liveCalc.estimated_due_date}
              </p>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
