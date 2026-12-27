# SpeedFace-V5L Series Attendance Management Application

A modern attendance management web application and real-time synchronization server designed specifically for the **ZKTeco SpeedFace-V5L Series** (including SpeedFace-V5L, SpeedFace-V5L[TI], SpeedFace-V5L[P], SpeedFace-V5L[QR]).

---

## 🌟 Key Features

- **Direct Hardware Sync (Port 4370)**: Connects directly to the terminal's TCP port `4370` using an optimized 49-byte packet decoder tailored for SpeedFace Linux firmware.
- **ZKTeco ADMS / Cloud Server Protocol**: Built-in HTTP listener (`/iclock/cdata`) that receives instantaneous real-time facial recognition push events as employees scan in.
- **Embedded SQLite Database**: All records and user details are permanently stored locally in `data/attendance.db` with duplicate prevention (`ON CONFLICT IGNORE`).
- **Interactive Live Dashboard**:
  - Real-time punch feed with live WebSocket broadcasts.
  - Quick summary stats: Today's present count, total punches today, total persistent records, and device online status.
- **Attendance Records Explorer**:
  - Filter by date range (Today, Yesterday, Last 7 Days, This Month, Custom Dates).
  - Search by User ID, Employee Name, or Department.
  - Filter by Verification Mode (Face Recognition 👤, Palm ✋, Fingerprint 👆, RFID Card 💳, PIN/Password 🔑).
  - Filter by Punch State (Check-In, Check-Out, Break, Overtime).
- **One-Click Export**:
  - Export to **Excel (`.xlsx`)** with formatted headers and column widths.
  - Export to **CSV (`.csv`)**.
- **Employee Directory**:
  - Automatically imports all enrolled User IDs from the SpeedFace terminal.
  - Allows assigning Employee Names, Departments, Roles, Phone numbers, and Emails.
- **Device Control & Maintenance**:
  - Test connection & check terminal capacity / memory.
  - Synchronize terminal clock with computer time.
  - Reboot terminal remotely.
  - Automated background sync scheduler (default every 60 seconds).

---

## 🚀 Quick Start (Windows)

### Option 1: Double-Click Launcher
Simply double-click:
```bat
start.bat
```
This automatically starts the server and opens your browser to `http://localhost:8088`.

### Option 2: Command Line
```powershell
cd c:\Users\sanka\Documents\AttendanceV5L
npm install
node server.js
```
Open **[http://localhost:8088](http://localhost:8088)** in any modern web browser.

---

## 📱 SpeedFace-V5L Terminal Configuration

### 1. Terminal IP Address
Ensure your SpeedFace-V5L is connected to the same LAN / Wi-Fi network:
- Terminal IP: `192.168.10.15`
- Subnet Mask: `255.255.255.0`
- Gateway: `192.168.10.1`

### 2. Enable Real-Time Push (ADMS / Cloud Server)
To receive live instant scans as employees stand in front of the camera:
1. Tap the screen and enter the **Menu** (authenticate as Admin if prompted).
2. Navigate to: **Comm.** &rarr; **Cloud Server Setting** (or **ADMS / Web Server**).
3. Set **Server Mode** to: `ADMS` (or `Cloud Server`).
4. Set **Enable Domain Name** to: `OFF` (to input an IP directly).
5. Set **Server Address** to your computer's IP: `192.168.10.57`.
6. Set **Server Port** to: `8088`.
7. Set **Enable Proxy Server** to: `OFF`.
8. Tap **OK** or **Save**.

The device will immediately initiate a handshake with the application and begin streaming punches.

---

## 📂 Project Architecture

```
AttendanceV5L/
├── server.js               # Application server (Express + WebSockets + ADMS)
├── start.bat               # Windows 1-click launcher
├── package.json            # Node.js dependencies
├── data/
│   └── attendance.db       # Persistent SQLite database
├── src/
│   ├── db.js               # SQLite database layer & schema definitions
│   ├── zktProtocol.js      # SpeedFace 49-byte packet decoder & TCP client
│   ├── admsServer.js       # ZKTeco ADMS IClock HTTP Push protocol handler
│   ├── syncService.js      # Background scheduled sync engine
│   ├── exportService.js    # Excel (.xlsx) and CSV generators
│   └── apiRoutes.js        # REST API endpoints
└── public/
    ├── index.html          # Modern Single Page Application
    ├── css/
    │   └── style.css       # Clean responsive styles and badges
    └── js/
        └── app.js          # Reactive UI controller & WebSocket client
```

---

## 🛠️ REST API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/stats` | `GET` | Dashboard counts, device online state, recent punch |
| `/api/records` | `GET` | Filtered attendance logs with pagination |
| `/api/records/export` | `GET` | Export records as `.xlsx` or `.csv` |
| `/api/device/sync` | `POST` | Trigger immediate pull of attendance records |
| `/api/device/test` | `POST` | Test connection to terminal & query status |
| `/api/device/sync-time`| `POST` | Sync terminal clock with PC |
| `/api/device/reboot` | `POST` | Reboot terminal |
| `/api/employees` | `GET/POST` | List or update employee names, departments, and roles |
| `/api/employees/sync-all` | `POST` | Push all customized employee names to the SpeedFace device |
| `/api/employees/export` | `GET` | Export employee directory as `.xlsx` or `.csv` |
| `/api/settings` | `GET/POST` | Read or update device IP, port, and sync interval |
| `/api/network-ips` | `GET` | List host machine local IP addresses |
| `/ws` | `WebSocket`| Real-time live punch events (`LIVE_PUNCH`) |


---

# 📖 Complete User Guide (Web App & Mobile App)

This guide covers every workflow across the **Attendance System Web Dashboard** (`http://localhost:8088`) and the companion **Mobile App** (Android, iOS & Web at `http://localhost:8081`), synchronized in real time via Cloud Firestore.

## 1. User Roles & Permissions Overview

| Role | Web App Access | Mobile App Access | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **Super Admin / Admin** | Full access | Full access | System Settings, Licensing, Cloud Sync, RBAC Matrix, Departments & Approvers, Leave Policies, Bulk Delete, Overrides |
| **Manager** | Operations & Reports | Org-wide view | Reports, Team Calendar (all departments), Leave Pipeline, Work Cover overlap override |
| **Stage 1 Approver** | Assigned Dept Approvals | Assigned Dept Approvals | Approve/Reject Stage 1 (`Pending`) requests for assigned department(s). Own leave requests bypass Stage 1 straight to Stage 2 |
| **Stage 2 Confirmer** | Assigned Dept Confirmations | Assigned Dept Confirmations | Final Confirm/Reject (`Awaiting Confirmation`) requests; triggers final leave balance deduction |
| **Staff Member** | Personal / Restricted | Personal + Own Department | Apply for leave, view own balances & biometric attendance, view own department & Work Cover duties |

## 2. End-to-End Leave & Work Cover Workflow

```mermaid
flowchart TD
  A["Employee Applies for Leave<br/>(Web or Mobile)"] --> B{"Work Cover Policy<br/>on Leave Type"}
  B -- "Mandatory" --> C["Must select Work Cover Person<br/>(Own Dept first + Search)"]
  B -- "Optional" --> D["Optional Work Cover selection"]
  B -- "Not Required" --> E["Work Cover hidden"]
  C --> F{"Applicant is Stage 1<br/>Approver?"}
  D --> F
  E --> F
  F -- "No (Regular Staff)" --> G["Status: PENDING<br/>Notifies Stage 1 Approver + Work Cover"]
  G --> H["Stage 1 Approves"]
  H --> I["Status: AWAITING CONFIRMATION<br/>Notifies Stage 2 Confirmer"]
  F -- "Yes (Stage 1 Approver)" --> J["Stage 1 Bypassed<br/>Straight to AWAITING CONFIRMATION"]
  J --> I
  I --> K["Stage 2 Confirms"]
  K --> L["Status: APPROVED<br/>Balance Deducted & Synced"]
```

**Key Built-In Business Rules:**
- **No Self-Approval**: No user can approve or confirm their own leave request.
- **Stage 1 Approver Direct-to-Stage-2**: When a Stage 1 Approver applies for leave, Stage 1 is automatically marked **Skipped** and the request routes straight to the **Stage 2 Confirmer** (or Admin/Manager fallback if no Stage 2 Confirmer is assigned).
- **Work Cover Same-Day Protection**: An employee assigned as **Work Cover** on an active leave cannot apply for leave on overlapping dates themselves — only a **Manager or Admin** can submit overlapping leave on their behalf.

## 3. Attendance System Web App Guide (`http://localhost:8088`)

### 3.1 Biometric Terminals, Records & Reports
- **Device / Terminals**: Configure ZKTeco SpeedFace IP/Port (`4370`) and **Comm Key** (automatic `CMD_AUTH` handshake), run **Test Connection**, and sync logs with stale-lock protection.
- **Working Shifts**: Configure shift start/end times, Full-Day Hours, Morning Grace, **Late Cover End**, Short Leaves, Half-Day, and Overtime rules, then **Push to Cloud**.
- **Reports**: Generate single-month or paginated **Multi-Month Reports** with custom organization letterhead and Excel/CSV export.

### 3.2 Leave Management
1. **Leave Requests**:
   - Click **Apply for Leave** and select a **Work Cover Person** (visibility/requirement controlled per Leave Type).
   - Review 2-stage approvals (clicking the stage column opens the full timeline modal, showing `Skipped (Stage 1 Approver)` when bypassed).
   - **Bulk Select & Delete (Admin/Manager)**: Use the header **Select All** or row checkboxes and click **`🗑️ Delete Selected (N)`** to delete requests from SQLite & Firestore and automatically refund approved days.
2. **Departments, Members & Approvers**:
   - View live KPI counts (**Departments**, **Total Members**, **General / Unassigned**) and full member lists per department.
   - Click **`+ Assign Members to Department`** (or **`+ Assign`** on any department card) for bulk member assignment with filters (*Not in Target*, *General / Unassigned*, *All Staff*).
   - Use the inline **`⇄ Move to...`** dropdown on any member row for 1-click re-assignment between departments.
   - Click **`⚙️ Manage Departments & Approvers`** to add/edit departments and Stage 1 / Stage 2 approvers.
3. **Employee Leave Balances**:
   - Run **Calculate Yearly Leave** or use **Manual Adjustment** — edits sync immediately to Cloud Firestore via single-employee push so the mobile app updates right away.
4. **Leave Policies & Categories**:
   - Edit any Leave Type to set its **Work Cover Person Policy** (`Optional`, `Mandatory`, or `Not Required`) and click **Push to Cloud**.

### 3.3 Categorized System Settings
Organized into 5 tabbed categories (plus **View All**):
1. **User Management & Security**: Organization User Management, Mobile App Users Management, RBAC Permissions Matrix, Session Idle Timeout.
2. **Cloud Settings**: Firebase Firestore Cloud Sync & Partition management.
3. **Licensing & Organization**: System Licensing & Activation, Organization & Report Letterhead Details.
4. **System Monitoring & Updates**: Production System Health & Diagnostics (uptime, memory, WAL, WebSockets, live logs), Git Software Updates.
5. **Backup, Maintenance & Reset**: System Backup & Snapshots, Automated SQLite Pruning & Cold Storage Export, Data Management & System Reset.

### 3.4 Backup & Zero-Loss Restore Guide

| Method | Captures 100% of Data? | One-Click UI Restore? | Notes & Limitations |
| :--- | :--- | :--- | :--- |
| **SQLite `.db` Snapshot** *(Manual + Auto Scheduler)* | **Yes** (`VACUUM INTO` consistent live snapshot of all SQLite tables) | **No** (Create & Download only) | Stored in `data/backups/attendance_backup_*.db`. Does not include external files such as `data/credentials/firebase-service-account.json` or `data/archives/`. |
| **Cloud Disaster Recovery** *(Restore from Firestore)* | **Partial** | **Yes** | Restores settings, license, shifts, holidays, leave categories/types, employees, system users, and attendance logs from `fromDate`. Does **not** restore `leave_requests`, `leave_balances`, `departments`/approvers, `terminals`, `employee_groups`, or unsynced/older punches. |
| **JSON Export** (`/api/device/backup-download`) | **No** | **No** | Exports only 5 tables (`attendance_records`, `employees`, `working_shifts`, `holidays`, `settings`); omits leave management, users, departments, and terminals. |

**How to Back Up & Restore with Zero Data Loss:**
1. **Back Up**:
   - Create/download a live `.db` snapshot from **System Settings → Backup, Maintenance & Reset → System Backup & Snapshots** (or copy the latest file from `data/backups/`).
   - Keep an off-machine copy (e.g., Google Drive or external drive) of both the `.db` snapshot and `data/credentials/firebase-service-account.json` (plus `data/archives/` if cold-storage pruning is used).
2. **Restore**:
   - **Stop** the backend server (`node server.js`).
   - Replace `data/attendance.db` with your chosen backup `.db` file.
   - **Delete** the old WAL/SHM files (`data/attendance.db-wal` and `data/attendance.db-shm`) if present so SQLite does not replay stale transactions.
   - **Restart** `node server.js` and verify your dashboard, employees, attendance logs, and leave balances.

## 4. Mobile App Guide (`http://localhost:8081` & Android/iOS)

- **Intro Video**: Plays the short 9:16 intro video on first launch with an end-of-video logo reveal (`splash-logo.png`), Sound On/Off toggle, and Skip Intro. Replay anytime via **Profile → Watch App Intro Video**.
- **Dashboard**:
  - Live **Leave Balance Rings** (pull down to refresh).
  - **Biometric Attendance**: Live **Full-Day Cover Time Countdown** with completion chime/notification (auto-hides after check-out punch or on a new day). **Double-tap `Daily`** to switch to **Monthly** view, and **swipe right** (or tap **‹ Prev**) for previous months.
- **Apply Leave**: Searchable **Work Cover Person** dropdown listing **own department members first**, then other departments; Stage 1 Approver direct-to-Stage-2 notice; same-day Work Cover overlap protection.
- **Approvals & Notifications**: Leave Type & Work Cover badges on all cards; Header Notification Bell for all users combining **Approvals** and **Work Cover** assignments.
- **Departments & Team**: Staff members see only **My Dept** (Managers/Admins see all departments); dedicated **`Cover` (Work Covered For)** tab lists all active work cover duties.

## 5. Quick Troubleshooting

| Issue | Resolution |
| :--- | :--- |
| **Balance edited on Web not showing on Mobile** | Ensure `node server.js` is running and Firebase Cloud Sync is connected; pull down to refresh on Mobile Dashboard. |
| **Cannot apply for leave on a specific date** | Check **Team → Cover** on mobile to see if you are assigned as Work Cover on that date. Ask a Manager/Admin for an override if needed. |
| **Work Cover dropdown is required / missing** | Configure **Work Cover Person Policy** under **Web → Leave Management → Leave Policies**, then click **Push to Cloud**. |
| **Intro video does not play in Expo Go** | `expo-video` requires a development/release build (`eas build --profile development` or `npx expo run:android`). |
