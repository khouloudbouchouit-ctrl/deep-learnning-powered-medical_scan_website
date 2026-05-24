# MediScanAI — Chest X-Ray AI Diagnostic & Patient Management Platform

MediScanAI is a full-stack, clinical-grade medical platform that combines robust patient management, interactive scheduling, secure electronic medical folders, and an integrated **on-device Artificial Intelligence Diagnostic Core** to classify chest X-ray scans. 

Developed as a unified clinic portal, the platform serves two distinct user profiles: **Patients** (who schedule appointments, view digital folders, run AI scans, and request support) and **Clinical Administrators / Laboratory Technicians** (who coordinate appointments, manage doctors, upload medical records, review interactive analytical dashboards, and run diagnoses).

---

## 🛠 Tech Stack

### 💻 Frontend (Client Portal)
- **Framework**: `Next.js 15.2.4` (utilizing React 19)
- **Language**: `TypeScript` (for strict compile-time safety)
- **Styling**: `TailwindCSS 3.4.17` & `Vanilla CSS`
- **Animations**: `Framer Motion` (for premium micro-interactions)
- **Data Visualization**: `Recharts` (interactive clinical analytics)
- **Mapping**: `React Leaflet` & `Leaflet` (doctor locator)
- **Form Management & Validation**: `React Hook Form` & `Zod`
- **PDF Exporters**: `jsPDF` & `pdf-lib` (offline digital record downloading)

### ⚙️ Backend (REST API Server)
- **Framework**: `Django 4.1.7` & `Django REST Framework (DRF)`
- **Database**: `SQLite3` (local workspace-contained storage)
- **Media Engine**: `Pillow` (clinical image processing)
- **Authentication**: Stateless `PyJWT` (JSON Web Token authentication system)
- **Email Forwarding**: SMTP mail routing (automated email verifications & PDF forwarding)

### 🧠 On-Device AI Diagnostic Engine
- **Framework**: `TensorFlow` & `Keras`
- **Computer Vision**: `OpenCV (cv2)` & `NumPy`
- **Model Architecture**: Deep Convolutional Neural Network stored as `Ai_model2.keras` (81.8 MB)
- **Preprocessing Pipeline**: CLAHE (Contrast Limited Adaptive Histogram Equalization), Bilinear Resizing to `224x224`, and standard `1.0 / 255.0` intensity normalization.

---

## 📁 Repository Structure

The codebase is organized as a unified monorepo containing both full-stack projects:

```
medscan-ai/
├── backend/                             # Django REST API Backend
│   ├── backend/                         # Project Configuration Module
│   │   ├── settings.py                  # Core system settings & SMTP configs
│   │   ├── urls.py                      # Main router redirection (points to /api/)
│   │   └── wsgi.py / asgi.py
│   ├── core/                            # Primary Web Application Module
│   │   ├── migrations/                  # SQLite DB migrations
│   │   ├── tools/
│   │   │   ├── Ai_model2.keras          # Trained neural network model (81.8 MB) [Git LFS Tracked]
│   │   │   └── ai_tools.py              # Computer vision pre-processing & inference logic
│   │   ├── admin.py / apps.py
│   │   ├── authentication.py            # Custom JWT extraction & validation middleware
│   │   ├── models.py                    # Database schemas (Appointments, AI scans, Records, Doctors)
│   │   ├── serializers.py               # Complex DRF serialization classes
│   │   ├── urls.py                      # REST endpoints mapping
│   │   └── views.py                     # API logic handlers (Appointments, Support, Scanning)
│   ├── media/                           # User-uploaded clinical scans (chest X-rays)
│   ├── static/ & templates/             # Administrative default static pages
│   ├── db.sqlite3                       # Local SQLite database
│   ├── manage.py                        # Django execution utility
│   └── requirments.txt                  # Python dependencies (includes TF & OpenCV)
│
├── frontend/                            # Next.js Client Application
│   ├── app/                             # App Router Pages
│   │   ├── forgot-password/             # Account credentials retrieval
│   │   ├── login/                       # Secure sign-in page
│   │   ├── signup/                      # Account registration portal
│   │   ├── verify/                      # OTP account activation portal
│   │   ├── reset-password/              # Password change gateway
│   │   ├── patient/                     # Patient Dashboard Area
│   │   │   ├── ai-analysis/             # Chest X-ray scans launcher & predictions explorer
│   │   │   ├── appointments/            # Request scheduling & history cancellation
│   │   │   ├── medical-folder/          # Access digital folders & download clinical documents
│   │   │   ├── premium/                 # Stripe/Mock system to upload custom folders
│   │   │   ├── settings/ & profile/     # Password modifications & avatar uploader
│   │   │   └── support/                 # Request helper tickets
│   │   ├── lab/                         # Admin / Lab Technician Portal
│   │   │   ├── analytics/               # Recharts interactive statistical boards
│   │   │   ├── appointments/            # Manage patient slots (Accept, Reject, Finish, Walk-in)
│   │   │   ├── medical-folder/          # Upload records & trigger AI scans directly
│   │   │   ├── doctors/                 # Registry management for consultant directories
│   │   │   └── support/                 # Answer patient messages
│   │   ├── globals.css                  # Next.js theme stylesheet
│   │   └── layout.tsx / page.tsx
│   ├── components/                      # Reusable React & Shadcn elements
│   ├── hooks/ & lib/                    # React hooks and custom helper libraries
│   ├── utils/
│   │   ├── api.ts                       # Typed fetch requests interacting with Django Server
│   │   ├── auth.ts                      # JWT local storage manager
│   │   └── auth-context.tsx             # Context provider managing session state
│   ├── package.json                     # Frontend dependencies & npm scripts
│   ├── tailwind.config.ts               # Custom design variables & components
│   └── tsconfig.json                    # Compiler instructions
│
├── .gitattributes                       # Git LFS specifications
├── .gitignore                           # Master exclusion list
└── .env.example                         # Environment configuration blueprint
```

---

## 🚀 Core Features

### 👤 Patient Experience
1. **Verifiable Authentication**: Self-signup with standard OTP email code verifications.
2. **Intelligent Appointment Booker**: Select clinical test types, pick desired dates, filter by currently available slots, and track request statuses (Pending, Accepted, Rejected, Completed).
3. **Electronic Health Folder**: View uploaded medical folders containing chest X-ray imagery, clinician notes, and laboratory details. Securely download copies as custom PDFs.
4. **On-Demand AI Chest Scanning**: Request an instant artificial intelligence diagnostic run on any folder item to identify signs of Pneumonia or Lung Opacities.
5. **Direct Ticketing Service**: Submit public questions or private inquiries directly to the support desk.
6. **Premium Class Services**: Mock upgrade system allowing premium subscribers to bypass clinic visits and upload custom medical records directly for instant diagnostic checks.

### 🏥 Clinical Admin & Laboratory Assistant Experience
1. **Interactive Administrative Dashboard**: View real-time platform statistics (Total Patients, Scheduled Appointments, Successful Diagnoses, Active Tickets).
2. **Unified Appointment Manager**: Check in-flow queues, accept or reject scheduled appointments, check-in "Walk-in" patients on the fly, and mark appointments as Completed or Missed.
3. **Medical Record Uploader**: Attach new medical records (Chest X-ray uploads + descriptions + categories) to finished appointments. This triggers an automated email with the X-ray attachment to the patient.
4. **Instant AI Diagnostic Run**: Initiate the neural network scan directly upon upload to retrieve predictive diagnostics.
5. **Roster Coordination**: Add, delete, or update specialized clinical doctors in the referral directory.
6. **Support Helpdesk**: View, respond, or resolve queries submitted by patients.
7. **Analytical Center**: Visual charts rendering daily appointment numbers, case ratios, and diagnostic trends.

---

## 🧠 AI Diagnostic Pipeline Details

The integrated TensorFlow diagnostic model operates completely on-device in the backend environment:

1. **Pre-processing (`backend/core/tools/ai_tools.py`)**:
   - Input chest X-ray image is loaded via Pillow.
   - Decoded into a grayscale array using OpenCV.
   - Passed through **CLAHE** (Contrast Limited Adaptive Histogram Equalization) with a clip limit of `2.0` to normalize contrast and highlight lung tissue structures.
   - Resized to `224x224` pixels to fit the network's input tensor.
   - Scaled down: pixel values divided by `255.0` to place values in the `[0, 1.0]` range.
   - Reshaped with batch and channel dimensions: `(1, 224, 224, 1)`.

2. **Inference (`ai_scan()`)**:
   - On first call, the backend lazily loads `Ai_model2.keras` (to ensure management commands start quickly).
   - Generates confidence levels across three classes: `Normal`, `Pneumonia`, and `Lung_Opacity`.
   - **Low Confidence Safeguard**: If the maximum prediction probability is lower than a `0.70` threshold, the diagnostic outputs **"Uncertain"** and recommends standard clinical examinations.

3. **Clinician Referrals**:
   - If the output is determined to be abnormal (`Pneumonia` or `Lung_Opacity`), the platform automatically suggests matching medical professionals (e.g. Pulmonologists) from the Doctor Registry database for instant patient follow-up.

---

## 🔑 Environment Variables

To run the application safely, rename the root `.env.example` to `.env` or set these parameters in your host system:

### Backend Configuration
```ini
SECRET_KEY=your-django-secret-key-goes-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# SMTP Configuration (For verification codes & emailing PDF reports)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-gmail-app-password
```

### Frontend Configuration
```ini
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 📦 Installation & Setup

Ensure `Python 3.9+` and `Node.js 18+` are installed.

### 1. Backend API Server Setup

1. Open a terminal inside the `/backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   # Windows PowerShell
   python -m venv .venv
   .venv\Scripts\activate

   # macOS / Linux
   python3 -m venv .venv
   source .venv/bin/activate
   ```
3. Install required packages (ensure TensorFlow and OpenCV are pulled):
   ```bash
   pip install -r requirments.txt
   ```
4. Run migrations to initialize the SQLite database:
   ```bash
   python manage.py migrate
   ```
5. Create a clinical admin superuser account:
   ```bash
   python manage.py createsuperuser
   ```
6. Start the API Development server on port 8000:
   ```bash
   python manage.py runserver
   ```
   The backend API is now running at `http://localhost:8000`.

### 2. Frontend Next.js Client Setup

1. Open a new terminal inside the `/frontend` folder:
   ```bash
   cd frontend
   ```
2. Install npm packages (supports pnpm, npm, or yarn):
   ```bash
   pnpm install
   # or
   npm install
   ```
3. Run the client development server:
   ```bash
   pnpm run dev
   # or
   npm run dev
   ```
   Open **http://localhost:3000** in your browser to access the MediScanAI platform.

---

## 🔌 Django API Endpoints Documentation

All routes are served under the `/api/` prefix of the backend server.

### 🔑 User Authentication & Settings
- `POST /api/signup/` — Registers a new user.
- `POST /api/verify_signup/` — Submits the email OTP verification code.
- `POST /api/resend_code/` — Re-sends the OTP verification code.
- `POST /api/login/` — Authenticates user, returning a stateless JWT.
- `GET /api/my_profile/` — Retrieves current user's profile details.
- `PUT /api/update_profile/` — Updates details (name, etc.).
- `POST /api/change_profile_picture/` — Uploads an avatar image.
- `POST /api/change_email/` — Modifies current account's active email.
- `POST /api/change_password/` — Modifies current account's password.
- `POST /api/reset_password/` — Triggers a forgot-password reset code.
- `POST /api/verify_reset_password/` — Validates the password reset token.
- `GET /api/settings/` — Retrieves system setting definitions.
- `POST /api/upgrade_premuim/` — Processes upgrades to premium patient accounts.

### 📅 Appointment Scheduling
- `POST /api/patients_appointments/` — Creates an appointment slot request (Patient).
- `GET /api/patients_appointments/` — Lists all scheduled appointments (Patient).
- `DELETE /api/patients_appointments/` — Cancels or deletes a booking (Patient).
- `POST /api/cancel_appointments/` — Cancels an accepted appointment slot (Patient).
- `GET /api/filterd_appointments/` — Filters slots by type or date range.
- `POST /api/walkin_appointments/` — Registers an offline walk-in patient slot (Admin/Lab).
- `GET /api/manage_appointment_demands/` — Lists active clinic queues (Admin/Lab).
- `POST /api/manage_appointment_demands/` — Approves a pending booking demand (Admin/Lab).
- `DELETE /api/manage_appointment_demands/` — Rejects a booking demand (Admin/Lab).
- `POST /api/finish_appointment/` — Marks an appointment as Finished/Consulted (Admin/Lab).
- `POST /api/miss_appointments/` — Marks an appointment slot as Missed/Absent (Admin/Lab).

### 📁 Electronic Health Folders & AI Diagnostics
- `POST /api/create_record/` — Attaches a medical record to a finished appointment (Admin/Lab). Triggers email PDF.
- `GET /api/get_records/` — Lists all medical record folders available (Patient & Admin).
- `GET /api/get_record_image/<int:id>/` — Fetches secure binary data for record X-ray files.
- `POST /api/create_uploaded_record/` — Direct folder upload gateway (Premium Patients only).
- `POST /api/ai_scan/` — Triggers the neural network model on a medical record file and saves results.
- `GET /api/ai_scan/` — Fetches scan prediction histories.

### 👨‍⚕️ Clinician & Doctor Management
- `GET /api/manage_doctors/` — Fetches active medical directories.
- `POST /api/manage_doctors/` — Registers a new referral clinician (Admin/Lab).
- `PUT /api/manage_doctors/` — Updates referral doctor contact card details (Admin/Lab).
- `DELETE /api/manage_doctors/` — Removes a doctor from the registry (Admin/Lab).

### 💬 Technical Support & Ticketing
- `POST /api/ask_support/` — Submits a help message or question (Patient).
- `DELETE /api/ask_support/` — Deletes a submitted support message (Patient).
- `GET /api/get_support_messages/` — Lists active platform message boards.
- `POST /api/answer_support_messages/` — Publishes an official response to tickets (Admin/Lab).
- `DELETE /api/answer_support_messages/` — Deletes an official ticket response (Admin/Lab).
- `GET /api/get_answer_support_messages/<int:id>/` — Retrieves answer threads for a ticket.

### 📊 Clinical Metrics
- `GET /api/statistics/` — Renders dashboard telemetry counters and timeline datasets.

---

## 📦 Git LFS Tracking (Important Note)

The pre-trained Convolutional Neural Network file (`backend/core/tools/Ai_model2.keras`) is **81.8 MB** in size. Because it exceeds 50 MB, it is tracked via **Git Large File Storage (LFS)**. 

To download this repository properly, ensure Git LFS is set up on your machine:
```bash
# 1. Install Git LFS locally
git lfs install

# 2. Clone the repository as usual
git clone https://github.com/khouloudbouchouit-ctrl/medscan-ai.git
```
This automatically fetches the correct LFS model pointer file and resolves it into the full 81.8 MB neural network model on download.
