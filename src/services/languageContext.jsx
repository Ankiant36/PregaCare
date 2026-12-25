import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const LANG_STORAGE_KEY = 'pregacare_language';

const TRANSLATIONS = {
  en: {
    brandShort: 'PregaCare',
    brandFull: 'PregaCare – Pregnancy Wellness and Health Monitoring',
    langSwitchLabel: 'বাংলা',
    // Navigation
    nav_dashboard: 'Patient Dashboard',
    nav_profile: 'Pregnancy Profile',
    nav_tracker: 'Pregnancy Tracker',
    nav_health: 'Health Records',
    nav_symptoms: 'Symptom Tracker',
    nav_mentalHealth: 'Mental Health',
    nav_doctors: 'Doctor Directory',
    nav_appointments: 'Appointments',
    nav_medications: 'Medications',
    nav_wellness: 'Wellness Guide',
    nav_admin: 'Admin Dashboard',
    logOut: 'Log Out',
    rolePatient: 'Patient',
    roleAdmin: 'Administrator',
    footerDisclaimer:
      'Wellness tracking platform for informational use only. Not intended for clinical diagnosis or emergency medical care.',

    // Login & Register
    createPatientAccount: 'Create Patient Account',
    signInHeading: 'Sign in to PregaCare',
    signInSubtitle: 'Select your account role and enter your registered credentials.',
    patientLoginTab: 'Patient Login',
    adminLoginTab: 'Admin Login',
    emailLabel: 'Email Address',
    emailPlaceholder: 'Enter your email address',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    signInPatientBtn: 'Sign In to Patient Portal',
    signInAdminBtn: 'Sign In as Administrator',
    signingInBtn: 'Signing in...',
    newPatientPrompt: 'New Patient? Register here',
    adminPortalLabel: 'Administrator Portal',
    portalTag: 'Maternal Care & Wellness Platform',
    portalDesc:
      'Track weekly pregnancy milestones, monitor blood pressure and weight trends, care for your emotional well-being, log symptoms, schedule doctor visits, and manage prenatal medications in one calm space.',
    backToLogin: 'Back to Login',
    registerHeading: 'Create Your Patient Account',
    fullNameLabel: 'Full Name *',
    confirmPasswordLabel: 'Confirm Password *',
    phoneLabel: 'Phone Number',
    dobLabel: 'Date of Birth',
    bloodGroupLabel: 'Blood Group',
    registerBtn: 'Register Patient Account',
    creatingAccountBtn: 'Creating Account...',
    alreadyRegistered: 'Already registered? Sign in',

    // Dashboard
    patientOverview: 'Patient Overview',
    welcome: 'Welcome',
    expectingMother: 'Expecting Mother',
    refresh: 'Refresh',
    addHealthRecord: 'Add Health Record',
    currentWeekLabel: 'Current Pregnancy Week',
    currentTrimesterLabel: 'Current Trimester',
    eddLabel: 'Estimated Delivery Date',
    progressLabel: 'Pregnancy Progress',
    timelineHeading: 'Gestational Progress Timeline',
    openWellnessGuide: 'Open Weekly Wellness Guide',
    recentHealthRecords: 'Recent Health Records',
    manageAll: 'Manage All',
    upcomingAppointments: 'Upcoming Appointments',
    bookView: 'Book / View',
    medicationReminders: 'Medication Reminders',
    manage: 'Manage',
    mentalHealthCardTitle: 'Emotional Wellness Snapshot',
    openMentalHealth: 'Open Mental Health',
    noMentalHealthYet: 'No emotional check-in logged yet. Take a calm moment to check how you feel today.',
    latestMood: 'Latest mood',
    stressLevel: 'Stress',

    // Instant Support Check-In
    supportEyebrow: 'Instant Care Guidance',
    supportTitle: 'How are you feeling right now?',
    supportSubtitle:
      'Choose what matches you best today so we can immediately guide you toward mental health support, a doctor consultation, or routine tracking.',
    supportChangeBtn: 'Change Selection',
    supportRecommendedLabel: 'Recommended Next Step',
    opt_mental_title: 'Stressed, anxious, or low',
    opt_mental_desc: 'Feeling worried, overwhelmed, lonely, or emotionally tired',
    opt_physical_title: 'Physical symptoms',
    opt_physical_desc: 'Nausea, back pain, fatigue, headache, or mild swelling',
    opt_urgent_title: 'Urgent warning signs',
    opt_urgent_desc: 'High BP, severe headache, bleeding, fever, or low movement',
    opt_doctor_title: 'Doctor checkup or questions',
    opt_doctor_desc: 'Want advice from a specialist or to book a prenatal visit',
    opt_good_title: 'Feeling calm & well',
    opt_good_desc: 'Ready to review progress and log routine wellness updates',

    rec_mental_badge: 'Mental Health Support Recommended',
    rec_mental_title: 'Take a gentle pause for your emotional well-being',
    rec_mental_body:
      'Pregnancy brings real emotional shifts and you do not have to carry stress alone. Try a short guided breathing exercise and record your mood check-in first. If anxious or low feelings last more than two weeks, please speak with your doctor or a qualified counselor.',
    rec_mental_cta1: 'Open Mental Health Support',
    rec_mental_cta2: 'Talk to a Doctor',

    rec_physical_badge: 'Doctor Guidance & Symptom Log',
    rec_physical_title: 'Record your symptoms and consider a doctor consultation',
    rec_physical_body:
      'Logging when a symptom started and how strong it feels helps your obstetrician give accurate advice. If the discomfort continues, worsens, or disrupts rest and eating, book a consultation.',
    rec_physical_cta1: 'Log Symptoms',
    rec_physical_cta2: 'Find a Doctor',

    rec_urgent_badge: 'Immediate Doctor Contact Needed',
    rec_urgent_title: 'Please contact your obstetrician or emergency care right away',
    rec_urgent_body:
      'Severe headaches, vision changes, bleeding, high fever, sudden swelling, elevated blood pressure (140/90 or higher), or noticeably reduced baby movement require prompt medical evaluation. Do not wait at home.',
    rec_urgent_cta1: 'View Doctor Directory',
    rec_urgent_cta2: 'Record BP / Vitals',

    rec_doctor_badge: 'Doctor Consultation Recommended',
    rec_doctor_title: 'Connect with a prenatal specialist for your visit',
    rec_doctor_body:
      'Browse the specialist directory to check consultation hours and book your next prenatal appointment. Bring your recent health logs and symptom notes along for a productive visit.',
    rec_doctor_cta1: 'Book Appointment',
    rec_doctor_cta2: 'Browse Doctors',

    rec_good_badge: 'Routine Wellness Tracking',
    rec_good_title: 'Great to hear you are feeling well today',
    rec_good_body:
      'Keep up your gentle routine with hydration, balanced meals, restful sleep, and regular tracking of your pregnancy milestones and vitals.',
    rec_good_cta1: 'Log Health Record',
    rec_good_cta2: 'Read Wellness Guide',
  },
  bn: {
    brandShort: 'PregaCare',
    brandFull: 'PregaCare – প্রেগন্যান্সি ওয়েলনেস ও হেলথ মনিটরিং',
    langSwitchLabel: 'English',
    // Navigation
    nav_dashboard: 'ড্যাশবোর্ড',
    nav_profile: 'প্রেগন্যান্সি প্রোফাইল',
    nav_tracker: 'প্রেগন্যান্সি ট্র্যাকার',
    nav_health: 'হেলথ রেকর্ডস',
    nav_symptoms: 'লক্ষণ ট্র্যাকার',
    nav_mentalHealth: 'মানসিক স্বাস্থ্য',
    nav_doctors: 'ডাক্তার তালিকা',
    nav_appointments: 'অ্যাপয়েন্টমেন্ট',
    nav_medications: 'ওষুধ ও রিমাইন্ডার',
    nav_wellness: 'ওয়েলনেস গাইড',
    nav_admin: 'অ্যাডমিন ড্যাশবোর্ড',
    logOut: 'লগ আউট',
    rolePatient: 'মা / রোগী',
    roleAdmin: 'অ্যাডমিনিস্ট্রেটর',
    footerDisclaimer:
      'এটি সাধারণ সচেতনতা ও ওয়েলনেস ট্র্যাকিং প্ল্যাটফর্ম। এটি চিকিৎসা রোগ নির্ণয় বা জরুরি চিকিৎসার বিকল্প নয়।',

    // Login & Register
    createPatientAccount: 'নতুন অ্যাকাউন্ট খুলুন',
    signInHeading: 'PregaCare-এ সাইন ইন করুন',
    signInSubtitle: 'আপনার ভূমিকা নির্বাচন করে নিবন্ধিত ইমেইল ও পাসওয়ার্ড দিন।',
    patientLoginTab: 'মা / রোগী লগইন',
    adminLoginTab: 'অ্যাডমিন লগইন',
    emailLabel: 'ইমেইল ঠিকানা',
    emailPlaceholder: 'আপনার ইমেইল লিখুন',
    passwordLabel: 'পাসওয়ার্ড',
    passwordPlaceholder: 'আপনার পাসওয়ার্ড লিখুন',
    signInPatientBtn: 'পেশেন্ট পোর্টালে সাইন ইন',
    signInAdminBtn: 'অ্যাডমিন হিসেবে সাইন ইন',
    signingInBtn: 'সাইন ইন হচ্ছে...',
    newPatientPrompt: 'নতুন ব্যবহারকারী? এখানে রেজিস্ট্রেশন করুন',
    adminPortalLabel: 'অ্যাডমিনিস্ট্রেটর পোর্টাল',
    portalTag: 'মাতৃস্বাস্থ্য ও মানসিক যত্ন প্ল্যাটফর্ম',
    portalDesc:
      'সাপ্তাহিক গর্ভাবস্থার অগ্রগতি, রক্তচাপ ও ওজন, মানসিক স্বাস্থ্যের যত্ন, লক্ষণ লগ, ডাক্তার অ্যাপয়েন্টমেন্ট এবং ওষুধের সময়সূচি এক জায়গায় সহজে পরিচালনা করুন।',
    backToLogin: 'লগইনে ফিরে যান',
    registerHeading: 'আপনার পেশেন্ট অ্যাকাউন্ট তৈরি করুন',
    fullNameLabel: 'পূর্ণ নাম *',
    confirmPasswordLabel: 'পাসওয়ার্ড নিশ্চিত করুন *',
    phoneLabel: 'ফোন নম্বর',
    dobLabel: 'জন্মতারিখ',
    bloodGroupLabel: 'রক্তের গ্রুপ',
    registerBtn: 'অ্যাকাউন্ট রেজিস্টার করুন',
    creatingAccountBtn: 'অ্যাকাউন্ট তৈরি হচ্ছে...',
    alreadyRegistered: 'আগেই অ্যাকাউন্ট আছে? সাইন ইন করুন',

    // Dashboard
    patientOverview: 'ব্যক্তিগত ওভারভিউ',
    welcome: 'স্বাগতম',
    expectingMother: 'হবু মা',
    refresh: 'রিফ্রেশ',
    addHealthRecord: 'হেলথ রেকর্ড যোগ করুন',
    currentWeekLabel: 'বর্তমান গর্ভাবস্থার সপ্তাহ',
    currentTrimesterLabel: 'বর্তমান ট্রাইমেস্টার',
    eddLabel: 'সম্ভাব্য ডেলিভারির তারিখ',
    progressLabel: 'গর্ভাবস্থার অগ্রগতি',
    timelineHeading: 'সাপ্তাহিক অগ্রগতির টাইমলাইন',
    openWellnessGuide: 'সাপ্তাহিক ওয়েলনেস গাইড দেখুন',
    recentHealthRecords: 'সাম্প্রতিক হেলথ রেকর্ড',
    manageAll: 'সব দেখুন',
    upcomingAppointments: 'আসন্ন অ্যাপয়েন্টমেন্ট',
    bookView: 'বুক / দেখুন',
    medicationReminders: 'ওষুধের রিমাইন্ডার',
    manage: 'পরিচালনা',
    mentalHealthCardTitle: 'মানসিক স্বাস্থ্যের অবস্থা',
    openMentalHealth: 'মানসিক স্বাস্থ্য পেজ',
    noMentalHealthYet: 'এখনো কোনো মানসিক স্বাস্থ্য চেক-ইন করা হয়নি। আজ কেমন অনুভব করছেন লিখুন।',
    latestMood: 'সর্বশেষ মুড',
    stressLevel: 'মানসিক চাপ',

    // Instant Support Check-In
    supportEyebrow: 'তাৎক্ষণিক সহায়তা নির্দেশনা',
    supportTitle: 'এই মুহূর্তে আপনি কেমন অনুভব করছেন?',
    supportSubtitle:
      'আজকের অবস্থা নির্বাচন করুন—আমরা সাথে সাথেই জানিয়ে দেব আপনার মানসিক স্বাস্থ্য সাপোর্ট, ডাক্তারের পরামর্শ, নাকি সাধারণ ট্র্যাকিং প্রয়োজন।',
    supportChangeBtn: 'পছন্দ পরিবর্তন করুন',
    supportRecommendedLabel: 'প্রস্তাবিত পরবর্তী পদক্ষেপ',
    opt_mental_title: 'চাপ, দুশ্চিন্তা বা মন খারাপ',
    opt_mental_desc: 'অস্থিরতা, একাকীত্ব, অতিরিক্ত চিন্তা বা মানসিক ক্লান্তি',
    opt_physical_title: 'শারীরিক লক্ষণ বা অস্বস্তি',
    opt_physical_desc: 'বমিভাব, কোমর ব্যথা, ক্লান্তি, মাথাব্যথা বা হালকা ফোলা',
    opt_urgent_title: 'জরুরি সতর্কতামূলক লক্ষণ',
    opt_urgent_desc: 'উচ্চ রক্তচাপ, তীব্র মাথাব্যথা, রক্তপাত, জ্বর বা নড়াচড়া কম',
    opt_doctor_title: 'ডাক্তারের পরামর্শ বা চেকআপ',
    opt_doctor_desc: 'বিশেষজ্ঞের সাথে কথা বলা বা পরবর্তী ভিজিট বুক করতে চান',
    opt_good_title: 'ভালো ও শান্ত অনুভব করছি',
    opt_good_desc: 'অগ্রগতি দেখতে ও নিয়মিত স্বাস্থ্য তথ্য লিখতে চান',

    rec_mental_badge: 'মানসিক স্বাস্থ্য সাপোর্ট প্রয়োজন',
    rec_mental_title: 'আপনার মনের যত্ন নিতে একটু বিরতি নিন',
    rec_mental_body:
      'গর্ভাবস্থায় হরমোনের পরিবর্তনে দুশ্চিন্তা বা মন খারাপ হওয়া খুবই স্বাভাবিক। প্রথমে কয়েক মিনিটের শ্বাস-প্রশ্বাসের অনুশীলন করুন এবং আপনার মুড লিখে রাখুন। দুই সপ্তাহের বেশি মন খারাপ বা তীব্র দুশ্চিন্তা থাকলে অবশ্যই ডাক্তার বা কাউন্সেলরের সাথে কথা বলুন।',
    rec_mental_cta1: 'মানসিক স্বাস্থ্য সাপোর্ট খুলুন',
    rec_mental_cta2: 'ডাক্তারের সাথে কথা বলুন',

    rec_physical_badge: 'ডাক্তারের পরামর্শ ও লক্ষণ লগ',
    rec_physical_title: 'লক্ষণ লিখে রাখুন এবং প্রয়োজনে ডাক্তার দেখান',
    rec_physical_body:
      'কখন থেকে এবং কতটা তীব্র অস্বস্তি হচ্ছে তা লিখে রাখলে ডাক্তার সঠিক পরামর্শ দিতে পারবেন। লক্ষণ বাড়তে থাকলে বা ঘুম ও খাওয়ায় সমস্যা হলে দ্রুত কনসালটেশন বুক করুন।',
    rec_physical_cta1: 'লক্ষণ লিখুন',
    rec_physical_cta2: 'ডাক্তার খুঁজুন',

    rec_urgent_badge: 'অবিলম্বে ডাক্তারের সাথে যোগাযোগ করুন',
    rec_urgent_title: 'অনুগ্রহ করে দ্রুত আপনার ডাক্তার বা জরুরি বিভাগে যোগাযোগ করুন',
    rec_urgent_body:
      'তীব্র মাথাব্যথা, চোখে ঝাপসা দেখা, রক্তপাত, জ্বর, হঠাৎ ফোলাভাব, উচ্চ রক্তচাপ (১৪০/৯০ বা বেশি), অথবা শিশুর নড়াচড়া কমে গেলে অপেক্ষা না করে অবিলম্বে চিকিৎসকের পরামর্শ নিন।',
    rec_urgent_cta1: 'ডাক্তার তালিকা দেখুন',
    rec_urgent_cta2: 'রক্তচাপ / তথ্য লিখুন',

    rec_doctor_badge: 'ডাক্তারের কনসালটেশন প্রস্তাবিত',
    rec_doctor_title: 'আপনার প্রশ্নের জন্য বিশেষজ্ঞের অ্যাপয়েন্টমেন্ট নিন',
    rec_doctor_body:
      'ডাক্তার তালিকা থেকে পরামর্শের সময় দেখে আপনার পরবর্তী প্রিনাটাল অ্যাপয়েন্টমেন্ট বুক করুন। ভিজিটের সময় সাম্প্রতিক হেলথ রেকর্ড ও লক্ষণগুলো সাথে রাখলে সুবিধা হবে।',
    rec_doctor_cta1: 'অ্যাপয়েন্টমেন্ট বুক করুন',
    rec_doctor_cta2: 'ডাক্তার তালিকা দেখুন',

    rec_good_badge: 'নিয়মিত ওয়েলনেস ট্র্যাকিং',
    rec_good_title: 'আজ আপনি ভালো আছেন শুনে খুব ভালো লাগল',
    rec_good_body:
      'পর্যাপ্ত পানি, পুষ্টিকর খাবার, বিশ্রাম এবং নিয়মিত স্বাস্থ্য তথ্য ট্র্যাক করার অভ্যাস চালিয়ে যান।',
    rec_good_cta1: 'হেলথ রেকর্ড লিখুন',
    rec_good_cta2: 'ওয়েলনেস গাইড পড়ুন',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const toggleLanguage = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'bn' : 'en'));
  }, []);

  const setLanguage = useCallback((next) => {
    setLangState(next === 'bn' ? 'bn' : 'en');
  }, []);

  const t = useCallback(
    (key) => {
      return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}
