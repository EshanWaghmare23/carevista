# CareVista – AI-Powered Healthcare Assistance & Patient Care Management System

CareVista is a modern, intelligent, and responsive healthcare web application designed to help patients understand complex medical reports, manage doctor-provided instructions, organize medicine reminders, track their recovery, and access general healthcare information through an AI-powered healthcare assistant.

---

## 🌟 Key Features

1. **Patient Dashboard**
   - Centralized overview with welcome greetings, 4 primary stat cards (Total Reports, Active Reminders, Pending Tasks, Recovery Status).
   - Dynamic today's medicine checklist with 1-click dose recording.
   - Doctor's care checklist with real-time pending/completed toggles.
   - Recharts interactive recovery rating trends and symptom severity history.
   - Recent medical reports list and upcoming doctor appointments overview.

2. **Medical Report Explainer (OCR + AI)**
   - Upload PDF documents, JPG, JPEG, or PNG images with drag-and-drop.
   - Real-time client-side text extraction using **PDF.js** and **Tesseract.js** OCR.
   - Secure AI analysis with medical terminology glossary, parameter findings table, benchmark reference ranges, abnormal flag identification, doctor questions suggestions, and strict medical disclaimers.
   - Save reports to private records or print/export report explanations.

3. **AI Healthcare Assistant & Chatbot**
   - Accessible via a dedicated page and a persistent floating dashboard assistant.
   - Multilingual support across **English, Hindi (हिंदी), and Marathi (मराठी)**.
   - Context-aware conversation utilizing patient's uploaded reports and doctor instructions.
   - Built-in emergency keyword triage and urgent medical alert warnings.

4. **Doctor Instructions & Daily Care Checklist**
   - Categorization by **Medicine, Diet, Exercise, General Care, Follow-up, and Other**.
   - Interactive daily checklist to mark tasks as completed.
   - Priority indicators (Low, Medium, High, Urgent) and prescribing doctor tracking.

5. **Medicine Reminder Module**
   - Prescribed medicine name, dosage, frequency, start/end dates, intake notes.
   - Multi-dose reminder times array.
   - Active/paused status toggle and taken history logging.
   - In-app notification alerts + browser push notifications.

6. **Recovery Tracking & Symptom Diary**
   - Symptom diary logging: symptom name, severity (1-10 slider), body location, duration, and notes.
   - Daily patient-reported recovery rating (0-100% slider) + energy, sleep, and pain indicators.
   - Interactive Recharts visualization with timeline history.

7. **Health Records & Doctor Consultation Planner**
   - Unified search and filter across all diagnostic reports, medicine regimens, doctor instructions, and appointments.
   - Dedicated "Prepare Questions for Doctor Visit" agenda tool.
   - Export full patient health summary.

8. **Authentication & Privacy (Supabase + PostgreSQL RLS)**
   - Supabase Auth integration (email, password, remember session, password reset).
   - PostgreSQL Row Level Security (RLS) guaranteeing that patients can only access their own private data.
   - Immediate 1-click Demo Account mode for frictionless preview.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM, Lucide React Icons, Recharts
- **Multilingual Localization**: i18next & react-i18next (English, Hindi, Marathi)
- **Document Processing**: Tesseract.js (Optical Character Recognition) & PDF.js (PDF text extraction)
- **Backend & Database**: Supabase (PostgreSQL, Supabase Auth, Storage, Edge Functions)
- **AI Integration**: Google Gemini API (`gemini-1.5-flash`) via secure Edge Function or direct proxy

---

## 🚀 Getting Started

### 1. Installation
Navigate to the project directory and install dependencies:
```bash
cd carevista
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root (reference `.env.example`):
```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key

# AI Configuration (Optional if using Supabase Edge Function)
VITE_GEMINI_API_KEY=your-gemini-api-key
```

> **Note:** If environment variables are omitted initially, CareVista automatically runs with an intelligent, persistent local storage mock layer, allowing immediate end-to-end testing of all modules!

### 3. Database Setup (Supabase PostgreSQL)
1. Open your [Supabase Dashboard](https://supabase.com).
2. Go to the **SQL Editor** and execute the provided schema script located at:
   `supabase/schema.sql`
3. This creates:
   - `profiles` table with automatic user creation trigger
   - `medical_reports` table with private storage policies
   - `doctor_instructions`, `medicine_reminders`, `symptoms`, `recovery_tracking`, `chat_history`, `care_checklists`, and `appointments` tables
   - Row Level Security (RLS) policies on all tables
   - Storage bucket `medical_reports`

### 4. Deploying the Supabase Edge Function (Optional)
Deploy the secure AI processing edge function:
```bash
supabase functions deploy carevista-ai --no-verify-jwt
supabase secrets set GEMINI_API_KEY=your_gemini_api_key
```

### 5. Running the Application
Start the development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

To create an optimized production build:
```bash
npm run build
npm run preview
```

---

## 🏥 Clinical & Safety Disclaimers

- CareVista AI explanations are intended for patient health literacy and educational purposes only.
- CareVista AI **does not** independently diagnose diseases or prescribe medication dosages.
- Emergency triggers (such as severe chest pain, shortness of breath, acute stroke signs) immediately display urgent recommendations to call local emergency services (**112 / 108 / 911**).
