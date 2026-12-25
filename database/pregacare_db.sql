-- ============================================================================
-- PregaCare – Pregnancy Wellness and Health Monitoring
-- Complete MySQL Workbench Schema & Seed Script
-- Database: pregacare_db
-- ============================================================================

CREATE DATABASE IF NOT EXISTS pregacare_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pregacare_db;

-- Drop tables in reverse dependency order for clean re-execution if desired
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS medication_reminders;
DROP TABLE IF EXISTS medications;
DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS mental_health_logs;
DROP TABLE IF EXISTS symptom_logs;
DROP TABLE IF EXISTS health_records;
DROP TABLE IF EXISTS pregnancies;
DROP TABLE IF EXISTS weekly_guides;
DROP TABLE IF EXISTS doctors;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. USERS TABLE (Authentication & Role-Based Access Control)
CREATE TABLE users (
  user_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('patient', 'admin') NOT NULL DEFAULT 'patient',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_active (is_active)
) ENGINE=InnoDB;

-- 2. PATIENTS TABLE (1-to-1 with users for patient demographic & emergency profile)
CREATE TABLE patients (
  patient_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL UNIQUE,
  date_of_birth DATE NULL,
  phone VARCHAR(30) NULL,
  blood_group VARCHAR(10) NULL,
  emergency_contact_name VARCHAR(120) NULL,
  emergency_contact_phone VARCHAR(30) NULL,
  address VARCHAR(255) NULL,
  medical_notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_patients_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 3. DOCTORS TABLE (Healthcare providers directory managed by Admins)
CREATE TABLE doctors (
  doctor_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  specialization VARCHAR(120) NOT NULL,
  hospital_clinic VARCHAR(160) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  available_days VARCHAR(120) NOT NULL,
  consultation_hours VARCHAR(80) NOT NULL,
  bio TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_doctors_specialization (specialization),
  INDEX idx_doctors_active (is_active)
) ENGINE=InnoDB;

-- 4. PREGNANCIES TABLE (1-to-1 active pregnancy profile per patient with LMP & EDD)
CREATE TABLE pregnancies (
  pregnancy_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id INT UNSIGNED NOT NULL UNIQUE,
  lmp_date DATE NOT NULL,
  estimated_due_date DATE NOT NULL,
  current_week TINYINT UNSIGNED NOT NULL DEFAULT 1,
  trimester TINYINT UNSIGNED NOT NULL DEFAULT 1,
  pre_pregnancy_weight_kg DECIMAL(5,2) NULL,
  gravida TINYINT UNSIGNED NOT NULL DEFAULT 1,
  para TINYINT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('active', 'completed', 'archived') NOT NULL DEFAULT 'active',
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pregnancies_patient
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT chk_pregnancy_week CHECK (current_week BETWEEN 0 AND 45),
  CONSTRAINT chk_pregnancy_trimester CHECK (trimester BETWEEN 1 AND 3)
) ENGINE=InnoDB;

-- 5. HEALTH_RECORDS TABLE (1-to-many maternal vital signs & measurements)
CREATE TABLE health_records (
  record_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id INT UNSIGNED NOT NULL,
  record_date DATE NOT NULL,
  weight_kg DECIMAL(5,2) NOT NULL,
  systolic_bp SMALLINT UNSIGNED NOT NULL,
  diastolic_bp SMALLINT UNSIGNED NOT NULL,
  blood_sugar_mg_dl DECIMAL(5,1) NULL,
  heart_rate_bpm SMALLINT UNSIGNED NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_health_patient
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT chk_weight_positive CHECK (weight_kg > 20 AND weight_kg < 300),
  CONSTRAINT chk_bp_range CHECK (systolic_bp BETWEEN 50 AND 260 AND diastolic_bp BETWEEN 30 AND 160),
  CONSTRAINT chk_sugar_range CHECK (blood_sugar_mg_dl IS NULL OR blood_sugar_mg_dl BETWEEN 20 AND 600),
  INDEX idx_health_patient_date (patient_id, record_date)
) ENGINE=InnoDB;

-- 6. SYMPTOM_LOGS TABLE (1-to-many pregnancy symptom tracking)
CREATE TABLE symptom_logs (
  symptom_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id INT UNSIGNED NOT NULL,
  log_date DATE NOT NULL,
  symptom_name VARCHAR(120) NOT NULL,
  severity ENUM('mild', 'moderate', 'severe') NOT NULL DEFAULT 'mild',
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_symptoms_patient
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  INDEX idx_symptoms_patient_date (patient_id, log_date),
  INDEX idx_symptoms_severity (severity)
) ENGINE=InnoDB;

-- 6B. MENTAL_HEALTH_LOGS TABLE (1-to-many daily emotional & stress check-ins)
CREATE TABLE mental_health_logs (
  checkin_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id INT UNSIGNED NOT NULL,
  check_in_date DATE NOT NULL,
  mood ENUM('calm', 'happy', 'tired', 'anxious', 'overwhelmed') NOT NULL DEFAULT 'calm',
  stress_level ENUM('low', 'moderate', 'high') NOT NULL DEFAULT 'low',
  sleep_hours DECIMAL(4,1) NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_mental_health_patient
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT chk_sleep_hours CHECK (sleep_hours IS NULL OR (sleep_hours >= 0 AND sleep_hours <= 24)),
  INDEX idx_mental_health_patient_date (patient_id, check_in_date),
  INDEX idx_mental_health_stress (stress_level)
) ENGINE=InnoDB;

-- 7. APPOINTMENTS TABLE (Connects patients and doctors)
CREATE TABLE appointments (
  appointment_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id INT UNSIGNED NOT NULL,
  doctor_id INT UNSIGNED NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  reason VARCHAR(255) NOT NULL,
  status ENUM('scheduled', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled',
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointments_patient
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_appointments_doctor
    FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX idx_appointments_patient_date (patient_id, appointment_date),
  INDEX idx_appointments_doctor_date (doctor_id, appointment_date),
  INDEX idx_appointments_status (status)
) ENGINE=InnoDB;

-- 8. MEDICATIONS TABLE (1-to-many patient prescriptions & supplements)
CREATE TABLE medications (
  medication_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id INT UNSIGNED NOT NULL,
  medication_name VARCHAR(150) NOT NULL,
  dosage VARCHAR(80) NOT NULL,
  frequency VARCHAR(80) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  prescribed_by VARCHAR(120) NULL,
  instructions TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_medications_patient
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  INDEX idx_medications_patient (patient_id, is_active)
) ENGINE=InnoDB;

-- 9. MEDICATION_REMINDERS TABLE (1-to-many reminder schedules per medication)
CREATE TABLE medication_reminders (
  reminder_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  medication_id INT UNSIGNED NOT NULL,
  reminder_time TIME NOT NULL,
  days_of_week VARCHAR(60) NOT NULL DEFAULT 'Daily',
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_reminders_medication
    FOREIGN KEY (medication_id) REFERENCES medications(medication_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  INDEX idx_reminders_medication (medication_id, is_enabled)
) ENGINE=InnoDB;

-- 10. WEEKLY_GUIDES TABLE (Educational pregnancy wellness content, weeks 1-40)
CREATE TABLE weekly_guides (
  guide_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  week_number TINYINT UNSIGNED NOT NULL UNIQUE,
  trimester TINYINT UNSIGNED NOT NULL,
  baby_size_comparison VARCHAR(80) NOT NULL,
  baby_length_cm DECIMAL(5,2) NOT NULL,
  baby_weight_g DECIMAL(7,2) NOT NULL,
  baby_development TEXT NOT NULL,
  maternal_changes TEXT NOT NULL,
  wellness_tips TEXT NOT NULL,
  nutrition_advice TEXT NOT NULL,
  when_to_consult_doctor TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_guide_week CHECK (week_number BETWEEN 1 AND 40),
  CONSTRAINT chk_guide_trimester CHECK (trimester BETWEEN 1 AND 3)
) ENGINE=InnoDB;

-- ============================================================================
-- SEED DATA: DOCTORS DIRECTORY
-- ============================================================================
INSERT INTO doctors (full_name, specialization, hospital_clinic, email, phone, available_days, consultation_hours, bio) VALUES
('Dr. Sarah Jenkins, MD', 'Obstetrics & Gynecology', 'Bloom Maternal Care Center', 'sarah.jenkins@pregacare-clinic.edu', '+1-555-201-4401', 'Mon, Tue, Thu, Fri', '09:00 AM - 04:00 PM', 'Senior obstetrician specializing in routine prenatal care, gentle birth planning, and maternal wellness monitoring.'),
('Dr. Ananya Sen, MD', 'Maternal-Fetal Medicine', 'University Women''s Hospital', 'ananya.sen@pregacare-clinic.edu', '+1-555-201-4402', 'Mon, Wed, Fri', '10:00 AM - 05:00 PM', 'Specialist in high-risk pregnancy evaluation, gestational blood pressure tracking, and fetal ultrasound guidance.'),
('Dr. Priya Nair, MD', 'Prenatal Nutrition & Gestational Care', 'Harmony Perinatal Clinic', 'priya.nair@pregacare-clinic.edu', '+1-555-201-4403', 'Tue, Thu, Sat', '09:30 AM - 03:30 PM', 'Focuses on gestational diabetes management, micronutrient balance, and trimester-specific maternal nutrition.'),
('Dr. Elena Rostova, MD', 'Perinatal Internal Medicine', 'St. Clara Maternal Institute', 'elena.rostova@pregacare-clinic.edu', '+1-555-201-4404', 'Mon, Wed, Thu', '08:30 AM - 02:30 PM', 'Experienced in managing maternal cardiovascular health, thyroid wellness, and anemia prevention during pregnancy.'),
('Dr. Kavita Sharma, MS (OBG)', 'Obstetrics & Postpartum Wellness', 'Grace Family Medical Pavilion', 'kavita.sharma@pregacare-clinic.edu', '+1-555-201-4405', 'Tue, Wed, Fri, Sat', '11:00 AM - 06:00 PM', 'Dedicated to holistic prenatal guidance, trimester education, and smooth recovery planning.');

-- ============================================================================
-- SEED DATA: WEEKLY WELLNESS GUIDES (Weeks 1 - 40)
-- ============================================================================
INSERT INTO weekly_guides (week_number, trimester, baby_size_comparison, baby_length_cm, baby_weight_g, baby_development, maternal_changes, wellness_tips, nutrition_advice, when_to_consult_doctor) VALUES
(1, 1, 'Microscopic cluster', 0.01, 0.01, 'Weeks 1–2 mark menstrual preparation before ovulation and conception according to standard LMP pregnancy dating.', 'Normal menstrual phase as the uterine lining prepares for a new cycle.', 'Begin logging your Last Menstrual Period (LMP) and establish a calm daily routine.', 'Start daily folic acid (400 mcg) as recommended by healthcare guidelines and stay well hydrated.', 'Consult a clinician if you have irregular cycles or pre-existing medical conditions.'),
(2, 1, 'Microscopic egg', 0.01, 0.01, 'Ovulation occurs around the end of week 2; fertilization takes place shortly after.', 'Hormonal shifts prepare the body for potential implantation.', 'Avoid tobacco, alcohol, and unapproved medications while tracking cycle milestones.', 'Include folate-rich leafy greens, lentils, and whole grains in daily meals.', 'Discuss any regular prescriptions with your physician before conception or early pregnancy.'),
(3, 1, 'Pinhead', 0.02, 0.01, 'The fertilized cell divides rapidly into a blastocyst and begins traveling toward the uterus.', 'Early progesterone rise begins supporting the uterine lining.', 'Prioritize 7–9 hours of restful sleep and gentle stress reduction.', 'Focus on iron-rich foods paired with vitamin C to support early blood volume.', 'Seek medical advice if you experience sharp one-sided pelvic pain.'),
(4, 1, 'Poppy seed', 0.20, 0.05, 'Implantation completes and the amniotic sac and placenta begin forming.', 'Mild cramping or light spotting can occur; fatigue and breast tenderness may begin.', 'Take a home pregnancy test if a period is missed and schedule an initial prenatal visit.', 'Maintain steady hydration and small, balanced meals to support energy.', 'Contact a healthcare provider promptly for heavy bleeding or severe cramping.'),
(5, 1, 'Sesame seed', 0.30, 0.10, 'The neural tube—precursor to the brain and spinal cord—starts forming alongside early cardiac cells.', 'Morning sickness, heightened sense of smell, and frequent urination may start.', 'Rest when fatigued and avoid overheating in saunas or hot tubs.', 'Eat small carbohydrate-protein snacks like whole-grain crackers before getting out of bed.', 'Notify a clinician if nausea prevents keeping fluids down for 24 hours.'),
(6, 1, 'Lentil', 0.60, 0.20, 'Primitive heartbeat activity begins and facial buds for eyes and ears emerge.', 'Hormonal fluctuations may cause mood sensitivity and mild bloating.', 'Use PregaCare symptom logging to note triggers for nausea or fatigue.', 'Choose ginger tea, vitamin B6-rich bananas, and easily digestible proteins.', 'Seek medical care for dizziness, fainting, or persistent vomiting.'),
(7, 1, 'Blueberry', 1.30, 0.50, 'Arm and leg buds elongate and major organ foundations continue rapid growth.', 'Increased blood flow and subtle uterine expansion may cause mild pelvic fullness.', 'Take short, gentle walks to support circulation and digestion.', 'Include calcium-rich dairy or fortified plant alternatives and lean proteins.', 'Report fever above 38°C (100.4°F) or painful urination to your doctor.'),
(8, 1, 'Kidney bean', 1.60, 1.00, 'Webbed fingers and toes begin forming and nerve pathways branch throughout the body.', 'Breast fullness increases and clothing may feel slightly snug around the waist.', 'Wear a supportive bra and schedule your first comprehensive prenatal blood panel.', 'Prioritize omega-3 DHA sources such as pasteurized walnuts, chia seeds, or low-mercury fish.', 'Contact your provider if you notice vaginal bleeding or severe abdominal pain.'),
(9, 1, 'Grape', 2.30, 2.00, 'Basic body structure is in place; muscles begin tiny involuntary movements.', 'Blood volume rises noticeably; tiredness remains common in late week 9.', 'Elevate feet briefly after standing and avoid skipping meals.', 'Eat iron-rich beans, spinach, and citrus fruits to prevent early pregnancy anemia.', 'Seek prompt care for sudden severe headaches or persistent dehydration.'),
(10, 1, 'Kumquat', 3.10, 4.00, 'Vital organs including kidneys, liver, and brain are formed and beginning to function.', 'Visible veins may appear on skin due to increased maternal blood circulation.', 'Discuss first-trimester screening options with your obstetric care team.', 'Stay hydrated with 8–10 glasses of water and fiber-rich fruit to ease constipation.', 'Consult your doctor before taking any over-the-counter pain or cold medicine.'),
(11, 1, 'Fig', 4.10, 7.00, 'Fingers and toes separate fully; tooth buds and nail beds begin developing.', 'Nausea often begins stabilizing as the placenta assumes hormone production.', 'Practice gentle prenatal stretching and maintain posture awareness.', 'Pair complex carbohydrates with protein to stabilize blood sugar levels.', 'Report persistent pelvic pressure or unusual discharge to your clinician.'),
(12, 1, 'Lime', 5.40, 14.00, 'Reflexes develop and bone tissue begins hardening at the close of the first trimester.', 'Uterus rises slightly above the pelvic bone; energy levels often start returning.', 'Review your blood pressure and weight logs ahead of your end-of-trimester checkup.', 'Include iodine, choline, and vitamin D sources through eggs and fortified foods.', 'Contact your obstetrician for any acute bleeding or severe cramps.'),
(13, 2, 'Peach', 7.40, 23.00, 'Vocal cords begin forming and tiny fingerprints appear as the second trimester begins.', 'Fatigue and nausea typically ease; appetite often improves.', 'Begin moderate, low-impact prenatal movement if cleared by your clinician.', 'Increase protein intake slightly to support steady fetal and placental growth.', 'Check with your doctor if heartburn or dizziness interferes with daily routines.'),
(14, 2, 'Lemon', 8.70, 43.00, 'Facial muscles practice expressions and fine lanugo hair starts covering the skin.', 'Round ligament twinges may occur as the uterus grows upward.', 'Change positions slowly when standing from seated or lying positions.', 'Choose high-fiber vegetables, oats, and plenty of water to support bowel regularity.', 'Seek care if cramping becomes rhythmic or accompanied by fluid leakage.'),
(15, 2, 'Apple', 10.10, 70.00, 'Light sensitivity develops behind fused eyelids and bones continue absorbing calcium.', 'Nasal congestion or mild gum sensitivity can appear due to higher blood flow.', 'Use a soft toothbrush and keep routine dental hygiene appointments.', 'Boost calcium and vitamin D intake via yogurt, tofu, almonds, and safe sunlight.', 'Inform your clinician if you notice swelling in your hands or face.'),
(16, 2, 'Avocado', 11.60, 100.00, 'Limb movements strengthen and the circulatory system pumps blood efficiently.', 'A small baby bump becomes more visible and energy often peaks.', 'Begin sleeping on your side, ideally the left side, with a supportive pillow.', 'Include magnesium-rich pumpkin seeds and whole grains to ease leg cramps.', 'Contact your provider for persistent lower back pain with fever.'),
(17, 2, 'Turnip', 13.00, 140.00, 'Adipose (fat) stores begin developing under the skin and hearing structures mature.', 'Skin stretching on the abdomen may feel mildly itchy.', 'Keep skin moisturized and wear breathable cotton layers.', 'Eat balanced snacks containing healthy fats like avocado and olive oil.', 'Consult your doctor if itching is intense on palms or soles of feet.'),
(18, 2, 'Bell pepper', 14.20, 190.00, 'Ears reach their final position and subtle fetal movements (quickening) may first be felt.', 'Mild drops in blood pressure can cause brief lightheadedness.', 'Stay hydrated before standing and schedule your mid-pregnancy anatomy ultrasound.', 'Focus on potassium-rich foods like sweet potatoes and bananas.', 'Report blurred vision, fainting, or severe headaches immediately.'),
(19, 2, 'Mango', 15.30, 240.00, 'Protective vernix caseosa begins coating the skin and sensory brain regions develop rapidly.', 'Mild backache may arise as your center of gravity shifts forward.', 'Wear supportive flat footwear and avoid prolonged standing.', 'Continue prenatal vitamins alongside iron-rich lentils and dark leafy greens.', 'Contact your doctor for painful calf swelling or shortness of breath at rest.'),
(20, 2, 'Banana', 16.40, 300.00, 'Halfway milestone reached; swallowing reflexes and sleep-wake cycles strengthen.', 'Uterine fundus reaches navel height; skin pigmentation changes may appear.', 'Use broad-spectrum mineral sunscreen outdoors and track weekly weight trends.', 'Maintain steady protein (70–75g/day general target) and colorful produce.', 'Seek clinical evaluation if you experience sudden fluid gushes or contractions.'),
(21, 2, 'Carrot', 26.70, 360.00, 'Digestive system practices absorbing amniotic fluid and eyebrows become visible.', 'Mild ankle puffiness at day''s end can occur from normal fluid retention.', 'Elevate legs in the evening and avoid tight socks or bands.', 'Limit ultra-processed high-sodium snacks while drinking water consistently.', 'Notify your clinician if swelling appears suddenly in the face or around the eyes.'),
(22, 2, 'Papaya', 27.80, 430.00, 'Grip strength and touch perception grow sharper; eyes are formed though irises lack pigment.', 'Occasional painless Braxton Hicks tightening may begin as practice contractions.', 'Learn the difference between irregular practice tightenings and regular labor contractions.', 'Choose zinc-rich chickpeas, seeds, and whole grains for tissue growth.', 'Call your provider if contractions happen more than 4 times per hour.'),
(23, 2, 'Grapefruit', 28.90, 500.00, 'Lungs practice breathing movements and inner ear balance matures.', 'Appetite increases and mild heartburn may follow large meals.', 'Eat 5–6 smaller meals daily and stay upright for 45 minutes after eating.', 'Pair whole grains with lean protein to keep afternoon blood glucose steady.', 'Report decreased fetal movement patterns once kick awareness is established.'),
(24, 2, 'Ear of corn', 30.00, 600.00, 'Taste buds form and air sacs (alveoli) begin branching inside developing lungs.', 'Gestational diabetes glucose screening is commonly scheduled around weeks 24–28.', 'Keep blood sugar and blood pressure readings updated in PregaCare.', 'Favor low-glycemic carbohydrates such as quinoa, oats, berries, and legumes.', 'Contact your care team promptly for excessive thirst or visual disturbances.'),
(25, 2, 'Rutabaga', 34.60, 660.00, 'Capillaries fill beneath the skin and spine structures continue strengthening.', 'Lower back stiffness or sciatic twinges may occur when resting.', 'Use a pillow between knees when sleeping on your side.', 'Maintain adequate hydration and fiber to prevent pregnancy hemorrhoids.', 'Seek medical advice for persistent pelvic pressure or bleeding.'),
(26, 2, 'Scallion bunch', 35.60, 760.00, 'Eyes begin opening briefly and brain wave responses to sound become measurable.', 'Mild insomnia or vivid dreams may interrupt sleep.', 'Establish a screen-free wind-down routine with warm herbal tea approved for pregnancy.', 'Include vitamin C and iron-rich foods together for optimal hemoglobin support.', 'Consult your doctor if blood pressure rises to 140/90 mmHg or higher.'),
(27, 2, 'Cauliflower', 36.60, 875.00, 'Final week of the second trimester; lungs and nervous system mature rapidly.', 'Shortness of breath during stairs can appear as the diaphragm lifts slightly.', 'Take stairs at an unhurried pace and sit with tall posture.', 'Keep calcium and omega-3 intake steady as fetal brain growth accelerates.', 'Report severe upper abdominal pain or sudden headache to your clinician immediately.'),
(28, 3, 'Eggplant', 37.60, 1000.00, 'Third trimester begins; rapid eye movement (REM) sleep starts and weight gain accelerates.', 'Prenatal visits typically move to every two weeks; pelvic heaviness increases.', 'Ask your clinician about routine fetal movement counting and Rh/Tdap guidance.', 'Eat nutrient-dense snacks like Greek yogurt with berries and nuts.', 'Contact your provider if fetal kicks drop noticeably below normal baseline.'),
(29, 3, 'Butternut squash', 38.60, 1150.00, 'Bones absorb substantial calcium daily while muscles and lungs keep maturing.', 'Heartburn, leg cramps, and varicose veins may become more noticeable.', 'Perform gentle ankle circles and calf stretches before bed.', 'Prioritize calcium, magnesium, and protein across small balanced meals.', 'Seek urgent care for sudden leg pain, redness, or warmth in one calf.'),
(30, 3, 'Cabbage', 39.90, 1320.00, 'Brain folds deepen to expand neural surface area and temperature regulation develops.', 'Fatigue may return as carrying extra weight increases daily effort.', 'Rest mid-afternoon when possible and keep medication reminders active.', 'Choose iron-rich meals and hydrating foods such as cucumber and citrus.', 'Notify your doctor for persistent painful contractions or vaginal fluid loss.'),
(31, 3, 'Coconut', 41.10, 1500.00, 'All five senses are active and rapid fat layering smooths the baby''s skin.', 'Frequent urination returns as the uterus presses gently on the bladder.', 'Hydrate earlier in the day and avoid caffeine late in the afternoon.', 'Keep healthy fats (walnuts, flax, olive oil) in daily meals for brain maturation.', 'Seek medical review if urination burns or is accompanied by fever.'),
(32, 3, 'Jicama', 42.40, 1700.00, 'Toenails and fingernails reach fingertips; practice breathing motions continue.', 'Braxton Hicks contractions may become slightly stronger yet remain irregular.', 'Prepare your hospital bag checklist and organize emergency contacts.', 'Eat small iron- and protein-packed meals to maintain stamina.', 'Call your obstetrician if contractions become regular and progressively stronger.'),
(33, 3, 'Pineapple', 43.70, 1920.00, 'Immune antibodies pass from mother to baby and skull bones stay flexible for delivery.', 'Pelvic joint looseness (relaxin effect) can cause mild hip discomfort.', 'Use warm compresses on sore lower-back muscles and avoid heavy lifting.', 'Include vitamin K-rich greens and steady hydration.', 'Report sudden blood pressure spikes, vision spots, or severe epigastric pain.'),
(34, 3, 'Cantaloupe', 45.00, 2150.00, 'Central nervous system and lungs continue final surfactant maturation.', 'Ankle swelling and fatigue can increase; baby may begin settling lower.', 'Rest on your side and monitor blood pressure regularly in PregaCare.', 'Focus on easily digestible complex carbs, yogurt, soups, and lean proteins.', 'Contact your provider for reduced baby movement or fluid leakage.'),
(35, 3, 'Honeydew melon', 46.20, 2380.00, 'Kidneys are fully developed and liver begins processing basic waste products.', 'Heartburn may ease slightly if baby drops lower into the pelvis ("lightening").', 'Confirm transportation plans and clinic after-hours contact numbers.', 'Eat small, frequent nutritious portions to avoid post-meal fullness.', 'Seek immediate evaluation for vaginal bleeding or severe abdominal pain.'),
(36, 3, 'Romaine lettuce head', 47.40, 2620.00, 'Fat pads fill out cheeks and sucking muscles are strong and coordinated.', 'Weekly prenatal visits typically begin; pelvic pressure increases.', 'Review birth preferences and postpartum medication plans with your doctor.', 'Stay hydrated and enjoy fiber-rich fruits to keep digestion comfortable.', 'Contact your doctor if contractions occur every 5–10 minutes consistently.'),
(37, 3, 'Swiss chard bunch', 48.60, 2860.00, 'Considered early term; organs are ready to function outside the womb with ongoing weight gain.', 'Cervical changes and increased pelvic pressure may begin.', 'Keep your hospital bag and printed health summary accessible.', 'Maintain steady hydration and light, energy-giving snacks.', 'Call your care team promptly if your water breaks or bleeding occurs.'),
(38, 3, 'Leek', 49.80, 3080.00, 'Vocal cords, reflexes, and grasp strength are well developed; vernix begins shedding.', 'Sleep may feel fragmented due to frequent bathroom trips and hip discomfort.', 'Practice calm breathing exercises and rest whenever possible.', 'Include dates, whole grains, and warm broths for gentle nourishment.', 'Report any noticeable decrease in baby movements right away.'),
(39, 3, 'Mini watermelon', 50.70, 3290.00, 'Full term reached; brain and lungs continue adding finishing maturity every day.', 'Irregular pelvic tightenings and lower back pressure are common.', 'Stay calm, monitor contraction timing if needed, and keep appointments.', 'Keep light, nourishing snacks and water within easy reach.', 'Go for evaluation when contractions follow your doctor''s 5-1-1 guideline or membranes rupture.'),
(40, 3, 'Small pumpkin', 51.20, 3460.00, 'Estimated due week reached; baby is ready for birth with full-term reflexes and fat stores.', 'Watch closely for signs of active labor such as regular painful contractions or water breaking.', 'Remember that the Estimated Delivery Date (EDD) is an estimate—many healthy births happen between 38 and 41 weeks.', 'Stay hydrated and nourished with light meals.', 'Follow your obstetrician''s instructions for labor admission or post-dates monitoring.');
