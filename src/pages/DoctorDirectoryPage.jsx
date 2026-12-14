import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, Mail, MapPin, Phone, Search } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';
import { useAuth } from '../services/authContext';

export default function DoctorDirectoryPage({ onBookWithDoctor }) {
  const { isPatient } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await api.listDoctors(false);
        setDoctors(res.doctors || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return doctors;
    return doctors.filter(
      (d) =>
        d.full_name.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q) ||
        d.hospital_clinic.toLowerCase().includes(q)
    );
  }, [doctors, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9D4E7B]">Healthcare Specialists</p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
            Doctor Directory
          </h1>
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7D6D89]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor, specialty, or clinic..."
            aria-label="Search doctors"
            className="pc-input !pl-9"
          />
        </div>
      </div>

      <StatusNotice type="error" message={error} onDismiss={() => setError('')} />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-52 pc-card animate-pulse bg-[#F7F3FA]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Matching Doctors Found"
          description="Try clearing your search filter or ask an administrator to add doctors to the directory."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((doc, idx) => (
            <article key={doc.doctor_id} className="pc-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  {idx === 0 ? (
                    <img
                      src="/src/assets/images/pregacare_doctor_portrait_1797226730150.jpg"
                      alt={doc.full_name}
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 rounded-xl object-cover border border-[#EADFF0] shrink-0"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-xl bg-[#F7F3FA] border border-[#EADFF0] flex items-center justify-center font-display text-lg font-semibold text-[#9D4E7B] shrink-0">
                      {doc.full_name
                        .replace(/^Dr\.\s*/i, '')
                        .split(' ')
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join('')}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold text-[#24192C]">
                      {doc.full_name}
                    </h2>
                    <p className="text-sm font-medium text-[#9D4E7B]">
                      {doc.specialization}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5C4C68]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7D6D89]" />
                      <span className="truncate">{doc.hospital_clinic}</span>
                    </p>
                  </div>
                </div>

                {doc.bio ? (
                  <p className="text-sm text-[#5C4C68] leading-relaxed">{doc.bio}</p>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-[#F2EAF6] text-xs text-[#5C4C68]">
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#7D6D89] shrink-0" />
                    <span className="font-mono-nums">{doc.phone}</span>
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="h-3.5 w-3.5 text-[#7D6D89] shrink-0" />
                    <span className="truncate">{doc.email}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#7D6D89] shrink-0" />
                    <span>{doc.available_days}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#7D6D89] shrink-0" />
                    <span className="font-mono-nums">{doc.consultation_hours}</span>
                  </p>
                </div>
              </div>

              {isPatient && onBookWithDoctor ? (
                <div>
                  <button
                    type="button"
                    onClick={() => onBookWithDoctor(doc.doctor_id)}
                    className="pc-btn-primary w-full"
                  >
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    <span>Book Appointment</span>
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
