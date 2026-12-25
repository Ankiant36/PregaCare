import { executeLocalRequest } from './localStore';

let runtimeToken = null;

export function setAuthToken(token) {
  runtimeToken = token || null;
}

export function getAuthToken() {
  return runtimeToken;
}

async function request(path, options = {}) {
  return executeLocalRequest(path, options, runtimeToken);
}

export const api = {
  register: (payload) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/api/auth/me'),

  getDashboard: () => request('/api/patients/dashboard'),
  getProfile: () => request('/api/patients/profile'),
  updateProfile: (payload) =>
    request('/api/patients/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  getPregnancy: () => request('/api/pregnancies'),
  savePregnancy: (payload) =>
    request('/api/pregnancies', { method: 'PUT', body: JSON.stringify(payload) }),
  deletePregnancy: () => request('/api/pregnancies', { method: 'DELETE' }),

  listHealthRecords: () => request('/api/health-records'),
  createHealthRecord: (payload) =>
    request('/api/health-records', { method: 'POST', body: JSON.stringify(payload) }),
  updateHealthRecord: (id, payload) =>
    request(`/api/health-records/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteHealthRecord: (id) =>
    request(`/api/health-records/${id}`, { method: 'DELETE' }),

  listSymptoms: () => request('/api/symptoms'),
  createSymptom: (payload) =>
    request('/api/symptoms', { method: 'POST', body: JSON.stringify(payload) }),
  updateSymptom: (id, payload) =>
    request(`/api/symptoms/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSymptom: (id) => request(`/api/symptoms/${id}`, { method: 'DELETE' }),

  listMentalHealthCheckIns: () => request('/api/mental-health'),
  createMentalHealthCheckIn: (payload) =>
    request('/api/mental-health', { method: 'POST', body: JSON.stringify(payload) }),
  deleteMentalHealthCheckIn: (id) =>
    request(`/api/mental-health/${id}`, { method: 'DELETE' }),

  listDoctors: (includeInactive = false) =>
    request(`/api/doctors${includeInactive ? '?include_inactive=true' : ''}`),
  createDoctor: (payload) =>
    request('/api/doctors', { method: 'POST', body: JSON.stringify(payload) }),
  updateDoctor: (id, payload) =>
    request(`/api/doctors/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteDoctor: (id) => request(`/api/doctors/${id}`, { method: 'DELETE' }),

  listAppointments: () => request('/api/appointments'),
  bookAppointment: (payload) =>
    request('/api/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  updateAppointment: (id, payload) =>
    request(`/api/appointments/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAppointment: (id) =>
    request(`/api/appointments/${id}`, { method: 'DELETE' }),

  listMedications: () => request('/api/medications'),
  createMedication: (payload) =>
    request('/api/medications', { method: 'POST', body: JSON.stringify(payload) }),
  updateMedication: (id, payload) =>
    request(`/api/medications/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMedication: (id) =>
    request(`/api/medications/${id}`, { method: 'DELETE' }),
  addReminder: (medicationId, payload) =>
    request(`/api/medications/${medicationId}/reminders`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateReminder: (reminderId, payload) =>
    request(`/api/medications/reminders/${reminderId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteReminder: (reminderId) =>
    request(`/api/medications/reminders/${reminderId}`, { method: 'DELETE' }),

  listWellnessGuides: (trimester = null) =>
    request(`/api/wellness/guides${trimester ? `?trimester=${trimester}` : ''}`),

  adminOverview: () => request('/api/admin/overview'),
  adminPatients: () => request('/api/admin/patients'),
  adminSetPatientStatus: (patientId, isActive) =>
    request(`/api/admin/patients/${patientId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive }),
    }),
  adminPatientRecords: (patientId) =>
    request(`/api/admin/patients/${patientId}/records`),
  adminAppointments: () => request('/api/admin/appointments'),
  adminUpdateAppointment: (appointmentId, payload) =>
    request(`/api/admin/appointments/${appointmentId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminActivity: () => request('/api/admin/activity'),
};
