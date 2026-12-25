// Simple browser-side temporary data store for the interactive frontend demonstration.
// Keeps registered patient accounts, pregnancy profile, health records, symptoms,
// appointments, medications, and reference directories in browser state + localStorage.

const STORAGE_KEY = 'pregacare_frontend_demo_v1';

const REFERENCE_DOCTORS = [
  {
    doctor_id: 1,
    full_name: 'Dr. Sarah Jenkins, MD',
    specialization: 'Obstetrics & Gynecology',
    hospital_clinic: 'Bloom Maternal Care Center',
    email: 'sarah.jenkins@pregacare-clinic.edu',
    phone: '+1-555-201-4401',
    available_days: 'Mon, Tue, Thu, Fri',
    consultation_hours: '09:00 AM - 04:00 PM',
    bio: 'Senior obstetrician specializing in routine prenatal care, gentle birth planning, and maternal wellness monitoring.',
    is_active: 1,
  },
  {
    doctor_id: 2,
    full_name: 'Dr. Ananya Sen, MD',
    specialization: 'Maternal-Fetal Medicine',
    hospital_clinic: "University Women's Hospital",
    email: 'ananya.sen@pregacare-clinic.edu',
    phone: '+1-555-201-4402',
    available_days: 'Mon, Wed, Fri',
    consultation_hours: '10:00 AM - 05:00 PM',
    bio: 'Specialist in high-risk pregnancy evaluation, gestational blood pressure tracking, and fetal ultrasound guidance.',
    is_active: 1,
  },
  {
    doctor_id: 3,
    full_name: 'Dr. Priya Nair, MD',
    specialization: 'Prenatal Nutrition & Gestational Care',
    hospital_clinic: 'Harmony Perinatal Clinic',
    email: 'priya.nair@pregacare-clinic.edu',
    phone: '+1-555-201-4403',
    available_days: 'Tue, Thu, Sat',
    consultation_hours: '09:30 AM - 03:30 PM',
    bio: 'Focuses on gestational diabetes management, micronutrient balance, and trimester-specific maternal nutrition.',
    is_active: 1,
  },
  {
    doctor_id: 4,
    full_name: 'Dr. Elena Rostova, MD',
    specialization: 'Perinatal Internal Medicine',
    hospital_clinic: 'St. Clara Maternal Institute',
    email: 'elena.rostova@pregacare-clinic.edu',
    phone: '+1-555-201-4404',
    available_days: 'Mon, Wed, Thu',
    consultation_hours: '08:30 AM - 02:30 PM',
    bio: 'Experienced in managing maternal cardiovascular health, thyroid wellness, and anemia prevention during pregnancy.',
    is_active: 1,
  },
  {
    doctor_id: 5,
    full_name: 'Dr. Kavita Sharma, MS (OBG)',
    specialization: 'Obstetrics & Postpartum Wellness',
    hospital_clinic: 'Grace Family Medical Pavilion',
    email: 'kavita.sharma@pregacare-clinic.edu',
    phone: '+1-555-201-4405',
    available_days: 'Tue, Wed, Fri, Sat',
    consultation_hours: '11:00 AM - 06:00 PM',
    bio: 'Dedicated to holistic prenatal guidance, trimester education, and smooth recovery planning.',
    is_active: 1,
  },
];

const WEEK_SIZES = [
  ['Microscopic cluster', 0.01, 0.01],
  ['Microscopic egg', 0.01, 0.01],
  ['Pinhead', 0.02, 0.01],
  ['Poppy seed', 0.2, 0.05],
  ['Sesame seed', 0.3, 0.1],
  ['Lentil', 0.6, 0.2],
  ['Blueberry', 1.3, 0.5],
  ['Kidney bean', 1.6, 1.0],
  ['Grape', 2.3, 2.0],
  ['Kumquat', 3.1, 4.0],
  ['Fig', 4.1, 7.0],
  ['Lime', 5.4, 14.0],
  ['Peach', 7.4, 23.0],
  ['Lemon', 8.7, 43.0],
  ['Apple', 10.1, 70.0],
  ['Avocado', 11.6, 100.0],
  ['Turnip', 13.0, 140.0],
  ['Bell pepper', 14.2, 190.0],
  ['Mango', 15.3, 240.0],
  ['Banana', 16.4, 300.0],
  ['Carrot', 26.7, 360.0],
  ['Papaya', 27.8, 430.0],
  ['Grapefruit', 28.9, 500.0],
  ['Ear of corn', 30.0, 600.0],
  ['Rutabaga', 34.6, 660.0],
  ['Scallion bunch', 35.6, 760.0],
  ['Cauliflower', 36.6, 875.0],
  ['Eggplant', 37.6, 1000.0],
  ['Butternut squash', 38.6, 1150.0],
  ['Cabbage', 39.9, 1320.0],
  ['Coconut', 41.1, 1500.0],
  ['Jicama', 42.4, 1700.0],
  ['Pineapple', 43.7, 1920.0],
  ['Cantaloupe', 45.0, 2150.0],
  ['Honeydew melon', 46.2, 2380.0],
  ['Romaine lettuce head', 47.4, 2620.0],
  ['Swiss chard bunch', 48.6, 2860.0],
  ['Leek', 49.8, 3080.0],
  ['Mini watermelon', 50.7, 3290.0],
  ['Small pumpkin', 51.2, 3460.0],
];

const WEEKLY_GUIDES = WEEK_SIZES.map(([size, len, wt], idx) => {
  const week = idx + 1;
  const trimester = week <= 12 ? 1 : week <= 27 ? 2 : 3;
  return {
    guide_id: week,
    week_number: week,
    trimester,
    baby_size_comparison: size,
    baby_length_cm: len,
    baby_weight_g: wt,
    baby_development: `In week ${week}, fetal organs, sensory pathways, and physical structures continue steady development appropriate for trimester ${trimester}.`,
    maternal_changes:
      trimester === 1
        ? 'Early hormonal adjustments, mild fatigue, and uterine preparation are common during the first trimester.'
        : trimester === 2
        ? 'Energy often improves as the baby bump grows steadily and fetal movements become noticeable.'
        : 'Increased pelvic fullness, Braxton Hicks tightenings, and more frequent prenatal checkups characterize the third trimester.',
    wellness_tips:
      'Maintain restful sleep, gentle movement approved by your doctor, and consistent health record tracking.',
    nutrition_advice:
      'Prioritize folate, iron, calcium, protein, omega-3 DHA, and steady daily hydration across balanced meals.',
    when_to_consult_doctor:
      'Contact your obstetrician promptly for severe headaches, sudden swelling, visual changes, bleeding, fever, or decreased fetal movement.',
  };
});

function createInitialState() {
  return {
    nextUserId: 1,
    nextPatientId: 1,
    nextDoctorId: 6,
    nextRecordId: 1,
    nextSymptomId: 1,
    nextAppointmentId: 1,
    nextMedicationId: 1,
    nextReminderId: 1,
    nextMentalHealthId: 1,
    users: [],
    doctors: [...REFERENCE_DOCTORS],
    pregnancies: [],
    health_records: [],
    symptom_logs: [],
    appointments: [],
    medications: [],
    medication_reminders: [],
    mental_health_logs: [],
  };
}

let memoryStore = createInitialState();

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users)) {
        if (!Array.isArray(parsed.mental_health_logs)) {
          parsed.mental_health_logs = [];
        }
        if (typeof parsed.nextMentalHealthId !== 'number') {
          parsed.nextMentalHealthId = 1;
        }
        memoryStore = parsed;
        return memoryStore;
      }
    }
  } catch {
    // Fallback to in-memory state if localStorage is unavailable
  }
  return memoryStore;
}

function saveState(state) {
  memoryStore = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted environments
  }
}

export function calculatePregnancyMetrics(lmpStr) {
  const lmp = new Date(`${lmpStr}T00:00:00`);
  if (!lmpStr || Number.isNaN(lmp.getTime())) {
    throw new Error('Please enter a valid Last Menstrual Period (LMP) date.');
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const edd = new Date(lmp);
  edd.setDate(edd.getDate() + 280);

  const daysElapsed = Math.max(0, Math.floor((today - lmp) / 86400000));
  const currentWeek = Math.max(1, Math.min(42, Math.floor(daysElapsed / 7) + 1));
  const dayInWeek = daysElapsed % 7;
  const trimester = currentWeek <= 12 ? 1 : currentWeek <= 27 ? 2 : 3;
  const trimesterLabel =
    trimester === 1
      ? 'First Trimester (Weeks 1–12)'
      : trimester === 2
      ? 'Second Trimester (Weeks 13–27)'
      : 'Third Trimester (Weeks 28–40)';
  const progressPercent = Number(
    Math.min(100, Math.max(0, (daysElapsed / 280) * 100)).toFixed(1)
  );
  const daysRemaining = Math.max(0, Math.ceil((edd - today) / 86400000));

  return {
    lmp_date: lmpStr,
    estimated_due_date: edd.toISOString().slice(0, 10),
    current_week: currentWeek,
    current_day_in_week: dayInWeek,
    days_elapsed: daysElapsed,
    days_remaining: daysRemaining,
    progress_percent: progressPercent,
    trimester,
    trimester_label: trimesterLabel,
    disclaimer:
      "Estimated delivery date and gestational age are calculated from LMP using Naegele's standard 280-day formula for informational tracking only.",
  };
}

function requireAuthUser(state, token) {
  if (!token || !token.startsWith('session-')) {
    throw new Error('Please sign in to continue.');
  }
  const userId = Number(token.replace('session-', ''));
  const user = state.users.find((u) => u.user_id === userId);
  if (!user) {
    throw new Error('Session expired. Please sign in again.');
  }
  return user;
}

export function executeLocalRequest(path, options = {}, token = null) {
  const state = loadState();
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};

  if (path === '/api/auth/register' && method === 'POST') {
    const email = (body.email || '').toLowerCase().trim();
    if (!body.full_name || body.full_name.trim().length < 2) {
      throw new Error('Please enter your full name.');
    }
    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    if (!body.password || body.password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }
    if (state.users.some((u) => u.email === email)) {
      throw new Error('An account with this email already exists.');
    }

    const user_id = state.nextUserId++;
    const patient_id = state.nextPatientId++;
    const newUser = {
      user_id,
      patient_id,
      full_name: body.full_name.trim(),
      email,
      password: body.password,
      role: 'patient',
      is_active: 1,
      date_of_birth: body.date_of_birth || null,
      phone: body.phone || null,
      blood_group: body.blood_group || null,
      emergency_contact_name: null,
      emergency_contact_phone: null,
      address: null,
      medical_notes: null,
      created_at: new Date().toISOString(),
    };
    state.users.push(newUser);
    saveState(state);

    return {
      access_token: `session-${user_id}`,
      token_type: 'bearer',
      user: {
        user_id,
        patient_id,
        full_name: newUser.full_name,
        email: newUser.email,
        role: 'patient',
      },
    };
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const email = (body.email || '').toLowerCase().trim();
    const found = state.users.find((u) => u.email === email);
    if (!found) {
      throw new Error(
        body.expected_role === 'admin'
          ? 'No administrator account is registered with this email.'
          : 'No patient account found for this email. Please register first.'
      );
    }
    if (found.password !== body.password) {
      throw new Error('Incorrect email or password.');
    }
    if (!found.is_active) {
      throw new Error('This account is currently deactivated.');
    }
    if (body.expected_role && found.role !== body.expected_role) {
      throw new Error(`This account does not have ${body.expected_role} access.`);
    }

    return {
      access_token: `session-${found.user_id}`,
      token_type: 'bearer',
      user: {
        user_id: found.user_id,
        patient_id: found.patient_id,
        full_name: found.full_name,
        email: found.email,
        role: found.role,
      },
    };
  }

  const user = requireAuthUser(state, token);

  if (path === '/api/auth/me') {
    return {
      user_id: user.user_id,
      patient_id: user.patient_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    };
  }

  if (path === '/api/patients/profile') {
    if (method === 'PUT') {
      Object.assign(user, {
        full_name: body.full_name,
        date_of_birth: body.date_of_birth,
        phone: body.phone,
        blood_group: body.blood_group,
        emergency_contact_name: body.emergency_contact_name,
        emergency_contact_phone: body.emergency_contact_phone,
        address: body.address,
        medical_notes: body.medical_notes,
      });
      saveState(state);
    }
    return { ...user };
  }

  if (path === '/api/patients/dashboard') {
    const pid = user.patient_id;
    const preg = state.pregnancies.find((p) => p.patient_id === pid);
    const pregSummary = preg ? { ...preg, ...calculatePregnancyMetrics(preg.lmp_date) } : null;
    const guide = pregSummary
      ? WEEKLY_GUIDES.find((g) => g.week_number === Math.min(40, pregSummary.current_week))
      : null;

    const recentRecords = state.health_records
      .filter((r) => r.patient_id === pid)
      .slice()
      .sort((a, b) => (b.record_date > a.record_date ? 1 : -1))
      .slice(0, 5);

    const upcomingAppts = state.appointments
      .filter((a) => a.patient_id === pid && a.status === 'scheduled')
      .map((a) => {
        const doc = state.doctors.find((d) => d.doctor_id === Number(a.doctor_id));
        return {
          ...a,
          doctor_name: doc?.full_name || 'Specialist',
          specialization: doc?.specialization || '',
          hospital_clinic: doc?.hospital_clinic || '',
        };
      })
      .sort((a, b) => (a.appointment_date > b.appointment_date ? 1 : -1));

    const medReminders = state.medications
      .filter((m) => m.patient_id === pid && m.is_active)
      .flatMap((m) =>
        state.medication_reminders
          .filter((r) => r.medication_id === m.medication_id && r.is_enabled)
          .map((r) => ({ ...m, ...r }))
      );

    const latestMentalHealth =
      (state.mental_health_logs || [])
        .filter((m) => m.patient_id === pid)
        .slice()
        .sort((a, b) => (b.check_in_date > a.check_in_date ? 1 : b.checkin_id - a.checkin_id))[0] ||
      null;

    return {
      patient_name: user.full_name,
      patient_id: pid,
      pregnancy: pregSummary,
      weekly_guide: guide,
      recent_health_records: recentRecords,
      upcoming_appointments: upcomingAppts,
      medication_reminders: medReminders,
      latest_mental_health: latestMentalHealth,
    };
  }

  if (path === '/api/pregnancies') {
    const pid = user.patient_id;
    if (method === 'PUT' || method === 'POST') {
      const calc = calculatePregnancyMetrics(body.lmp_date);
      let existing = state.pregnancies.find((p) => p.patient_id === pid);
      if (existing) {
        Object.assign(existing, body, calc);
      } else {
        existing = {
          pregnancy_id: state.pregnancies.length + 1,
          patient_id: pid,
          ...body,
          ...calc,
        };
        state.pregnancies.push(existing);
      }
      saveState(state);
      return { pregnancy: { ...existing, ...calc } };
    }
    if (method === 'DELETE') {
      state.pregnancies = state.pregnancies.filter((p) => p.patient_id !== pid);
      saveState(state);
      return { message: 'Pregnancy profile removed.' };
    }
    const found = state.pregnancies.find((p) => p.patient_id === pid);
    return {
      pregnancy: found ? { ...found, ...calculatePregnancyMetrics(found.lmp_date) } : null,
    };
  }

  if (path.startsWith('/api/health-records')) {
    const pid = user.patient_id;
    const parts = path.split('/').filter(Boolean);
    const id = parts[2] ? Number(parts[2]) : null;

    if (method === 'GET') {
      return {
        records: state.health_records
          .filter((r) => r.patient_id === pid)
          .slice()
          .sort((a, b) => (b.record_date > a.record_date ? 1 : b.record_id - a.record_id)),
      };
    }
    if (method === 'POST') {
      if (Number(body.diastolic_bp) >= Number(body.systolic_bp)) {
        throw new Error('Diastolic blood pressure must be lower than systolic blood pressure.');
      }
      const rec = {
        record_id: state.nextRecordId++,
        patient_id: pid,
        ...body,
        created_at: new Date().toISOString(),
      };
      state.health_records.push(rec);
      saveState(state);
      return { record: rec };
    }
    if (method === 'PUT' && id) {
      if (Number(body.diastolic_bp) >= Number(body.systolic_bp)) {
        throw new Error('Diastolic blood pressure must be lower than systolic blood pressure.');
      }
      const target = state.health_records.find(
        (r) => r.record_id === id && r.patient_id === pid
      );
      if (!target) throw new Error('Health record not found.');
      Object.assign(target, body);
      saveState(state);
      return { record: target };
    }
    if (method === 'DELETE' && id) {
      state.health_records = state.health_records.filter(
        (r) => !(r.record_id === id && r.patient_id === pid)
      );
      saveState(state);
      return { message: 'Health record deleted.' };
    }
  }

  if (path.startsWith('/api/symptoms')) {
    const pid = user.patient_id;
    const parts = path.split('/').filter(Boolean);
    const id = parts[2] ? Number(parts[2]) : null;

    if (method === 'GET') {
      return {
        symptoms: state.symptom_logs
          .filter((s) => s.patient_id === pid)
          .slice()
          .sort((a, b) => (b.log_date > a.log_date ? 1 : b.symptom_id - a.symptom_id)),
      };
    }
    if (method === 'POST') {
      const sym = {
        symptom_id: state.nextSymptomId++,
        patient_id: pid,
        ...body,
        created_at: new Date().toISOString(),
      };
      state.symptom_logs.push(sym);
      saveState(state);
      return { symptom: sym };
    }
    if (method === 'PUT' && id) {
      const target = state.symptom_logs.find(
        (s) => s.symptom_id === id && s.patient_id === pid
      );
      if (!target) throw new Error('Symptom log not found.');
      Object.assign(target, body);
      saveState(state);
      return { symptom: target };
    }
    if (method === 'DELETE' && id) {
      state.symptom_logs = state.symptom_logs.filter(
        (s) => !(s.symptom_id === id && s.patient_id === pid)
      );
      saveState(state);
      return { message: 'Symptom deleted.' };
    }
  }

  if (path.startsWith('/api/mental-health')) {
    const pid = user.patient_id;
    const parts = path.split('/').filter(Boolean);
    const id = parts[2] ? Number(parts[2]) : null;

    if (method === 'GET') {
      return {
        check_ins: (state.mental_health_logs || [])
          .filter((m) => m.patient_id === pid)
          .slice()
          .sort((a, b) => (b.check_in_date > a.check_in_date ? 1 : b.checkin_id - a.checkin_id)),
      };
    }
    if (method === 'POST') {
      const entry = {
        checkin_id: state.nextMentalHealthId++,
        patient_id: pid,
        check_in_date: body.check_in_date || new Date().toISOString().slice(0, 10),
        mood: body.mood || 'calm',
        stress_level: body.stress_level || 'low',
        sleep_hours: body.sleep_hours !== '' && body.sleep_hours != null ? Number(body.sleep_hours) : null,
        notes: body.notes || null,
        created_at: new Date().toISOString(),
      };
      state.mental_health_logs.push(entry);
      saveState(state);
      return { check_in: entry };
    }
    if (method === 'DELETE' && id) {
      state.mental_health_logs = state.mental_health_logs.filter(
        (m) => !(m.checkin_id === id && m.patient_id === pid)
      );
      saveState(state);
      return { message: 'Emotional check-in deleted.' };
    }
  }

  if (path.startsWith('/api/doctors')) {
    const cleanPath = path.split('?')[0];
    const parts = cleanPath.split('/').filter(Boolean);
    const id = parts[2] ? Number(parts[2]) : null;
    const includeInactive = path.includes('include_inactive=true');

    if (method === 'GET') {
      return {
        doctors: includeInactive
          ? state.doctors
          : state.doctors.filter((d) => d.is_active),
      };
    }
    if (method === 'POST') {
      const doc = {
        doctor_id: state.nextDoctorId++,
        ...body,
        is_active: body.is_active ? 1 : 0,
      };
      state.doctors.push(doc);
      saveState(state);
      return { doctor: doc };
    }
    if (method === 'PUT' && id) {
      const target = state.doctors.find((d) => d.doctor_id === id);
      if (target) Object.assign(target, body, { is_active: body.is_active ? 1 : 0 });
      saveState(state);
      return { doctor: target };
    }
    if (method === 'DELETE' && id) {
      state.doctors = state.doctors.filter((d) => d.doctor_id !== id);
      saveState(state);
      return { message: 'Doctor removed from directory.' };
    }
  }

  if (path.startsWith('/api/appointments')) {
    const pid = user.patient_id;
    const parts = path.split('/').filter(Boolean);
    const id = parts[2] ? Number(parts[2]) : null;

    if (method === 'GET') {
      const list = state.appointments
        .filter((a) => a.patient_id === pid)
        .map((a) => {
          const doc = state.doctors.find((d) => d.doctor_id === Number(a.doctor_id));
          return {
            ...a,
            doctor_name: doc?.full_name || 'Specialist',
            specialization: doc?.specialization || '',
            hospital_clinic: doc?.hospital_clinic || '',
          };
        })
        .sort((a, b) => (b.appointment_date > a.appointment_date ? 1 : b.appointment_id - a.appointment_id));
      return { appointments: list };
    }
    if (method === 'POST') {
      const appt = {
        appointment_id: state.nextAppointmentId++,
        patient_id: pid,
        ...body,
        status: 'scheduled',
        created_at: new Date().toISOString(),
      };
      state.appointments.push(appt);
      saveState(state);
      return { appointment: appt };
    }
    if (method === 'PUT' && id) {
      const target = state.appointments.find(
        (a) => a.appointment_id === id && a.patient_id === pid
      );
      if (!target) throw new Error('Appointment not found.');
      Object.assign(target, body);
      saveState(state);
      return { appointment: target };
    }
    if (method === 'DELETE' && id) {
      state.appointments = state.appointments.filter(
        (a) => !(a.appointment_id === id && a.patient_id === pid)
      );
      saveState(state);
      return { message: 'Appointment deleted.' };
    }
  }

  if (path.startsWith('/api/medications')) {
    const pid = user.patient_id;
    const parts = path.split('/').filter(Boolean);

    if (parts[2] === 'reminders' && parts[3]) {
      const remId = Number(parts[3]);
      if (method === 'PUT') {
        const rem = state.medication_reminders.find((r) => r.reminder_id === remId);
        if (rem) Object.assign(rem, body, { is_enabled: body.is_enabled ? 1 : 0 });
        saveState(state);
        return { reminder: rem };
      }
      if (method === 'DELETE') {
        state.medication_reminders = state.medication_reminders.filter(
          (r) => r.reminder_id !== remId
        );
        saveState(state);
        return { message: 'Reminder deleted.' };
      }
    }

    if (parts[2] && parts[3] === 'reminders' && method === 'POST') {
      const medId = Number(parts[2]);
      const rem = {
        reminder_id: state.nextReminderId++,
        medication_id: medId,
        ...body,
        is_enabled: body.is_enabled ? 1 : 0,
      };
      state.medication_reminders.push(rem);
      saveState(state);
      return { reminder: rem };
    }

    const medId = parts[2] ? Number(parts[2]) : null;
    if (method === 'GET') {
      const meds = state.medications
        .filter((m) => m.patient_id === pid)
        .map((m) => ({
          ...m,
          reminders: state.medication_reminders.filter(
            (r) => r.medication_id === m.medication_id
          ),
        }))
        .reverse();
      return { medications: meds };
    }
    if (method === 'POST') {
      const newMedId = state.nextMedicationId++;
      const med = {
        medication_id: newMedId,
        patient_id: pid,
        medication_name: body.medication_name,
        dosage: body.dosage,
        frequency: body.frequency,
        start_date: body.start_date,
        end_date: body.end_date,
        prescribed_by: body.prescribed_by,
        instructions: body.instructions,
        is_active: body.is_active ? 1 : 0,
        created_at: new Date().toISOString(),
      };
      state.medications.push(med);
      (body.reminders || []).forEach((r) => {
        state.medication_reminders.push({
          reminder_id: state.nextReminderId++,
          medication_id: newMedId,
          ...r,
          is_enabled: r.is_enabled ? 1 : 0,
        });
      });
      saveState(state);
      return { medication: med };
    }
    if (method === 'PUT' && medId) {
      const target = state.medications.find(
        (m) => m.medication_id === medId && m.patient_id === pid
      );
      if (target) Object.assign(target, body, { is_active: body.is_active ? 1 : 0 });
      saveState(state);
      return { medication: target };
    }
    if (method === 'DELETE' && medId) {
      state.medications = state.medications.filter((m) => m.medication_id !== medId);
      state.medication_reminders = state.medication_reminders.filter(
        (r) => r.medication_id !== medId
      );
      saveState(state);
      return { message: 'Medication deleted.' };
    }
  }

  if (path.startsWith('/api/wellness/guides')) {
    return {
      guides: WEEKLY_GUIDES,
      medical_disclaimer:
        'Educational Content Only: PregaCare wellness guides provide general prenatal information and do not constitute medical diagnosis or replace consultation with a licensed obstetrician or healthcare provider.',
    };
  }

  if (path.startsWith('/api/admin/') && user.role === 'admin') {
    const patients = state.users.filter((u) => u.role === 'patient');
    if (path === '/api/admin/overview') {
      return {
        metrics: {
          total_patients: patients.length,
          active_pregnancies: state.pregnancies.filter((p) => p.status === 'active').length,
          active_doctors: state.doctors.filter((d) => d.is_active).length,
          scheduled_appointments: state.appointments.filter((a) => a.status === 'scheduled').length,
          total_health_records: state.health_records.length,
          total_symptom_logs: state.symptom_logs.length,
        },
      };
    }
    if (path === '/api/admin/patients') {
      return {
        patients: patients.map((p) => {
          const preg = state.pregnancies.find((pr) => pr.patient_id === p.patient_id);
          const calc = preg ? calculatePregnancyMetrics(preg.lmp_date) : null;
          return {
            ...p,
            current_week: calc?.current_week || null,
            trimester: calc?.trimester || null,
            health_record_count: state.health_records.filter((r) => r.patient_id === p.patient_id).length,
            appointment_count: state.appointments.filter((a) => a.patient_id === p.patient_id).length,
          };
        }),
      };
    }
    if (path === '/api/admin/appointments') {
      return {
        appointments: state.appointments.map((a) => {
          const pat = patients.find((p) => p.patient_id === a.patient_id);
          const doc = state.doctors.find((d) => d.doctor_id === Number(a.doctor_id));
          return {
            ...a,
            patient_name: pat?.full_name || 'Patient',
            patient_email: pat?.email || '',
            doctor_name: doc?.full_name || 'Specialist',
            specialization: doc?.specialization || '',
          };
        }),
      };
    }
    if (path === '/api/admin/activity') {
      return { activity: [] };
    }
  }

  return {};
}
