# 📁 File Upload Portal

A full-stack document management web app similar to Google Drive — built with **React**, **Node.js/Express**, and **PostgreSQL**. Supports drag-and-drop upload, real-time progress, role-based access, folder management, file preview, search, rename, move, and delete.

---

## 🚀 Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, React Router, Axios, react-dropzone |
| Backend    | Node.js, Express.js                             |
| Database   | PostgreSQL (via `pg`)                           |
| Auth       | JWT + bcryptjs                                  |
| File upload| Multer (local `uploads/` folder)                |
| Storage    | Local disk (ready for AWS S3 / Cloudinary swap) |

---

## 📂 Project Structure

```
file-upload-portal/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js              # PostgreSQL connection pool
│   │   │   ├── schema.sql         # Database schema
│   │   │   └── migrate.js         # Migration runner (npm run migrate)
│   │   ├── controllers/
│   │   │   ├── authController.js  # Register, Login, Me
│   │   │   ├── fileController.js  # Upload, List, Download, Rename, Move, Delete
│   │   │   └── folderController.js# Create, List, Rename, Delete folders
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js  # JWT authentication
│   │   │   ├── roleMiddleware.js  # Role-based authorization
│   │   │   ├── uploadMiddleware.js# Multer config (type + size validation)
│   │   │   └── errorHandler.js    # Global JSON error handler
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── fileRoutes.js
│   │   │   └── folderRoutes.js
│   │   ├── services/
│   │   │   └── storageService.js  # File I/O abstraction (swap to S3 here)
│   │   ├── utils/
│   │   │   ├── generateToken.js   # JWT signing
│   │   │   └── validators.js      # Email / string validators
│   │   ├── uploads/               # Uploaded files stored here (git-ignored)
│   │   └── server.js              # Express app entry point
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── axios.js           # Axios instance with JWT interceptor
    │   │   ├── authApi.js
    │   │   ├── fileApi.js
    │   │   └── folderApi.js
    │   ├── components/
    │   │   ├── Layout.jsx          # Navbar + Sidebar shell
    │   │   ├── Navbar.jsx
    │   │   ├── Sidebar.jsx
    │   │   ├── Breadcrumb.jsx
    │   │   ├── UploadBox.jsx       # Drag-and-drop with progress
    │   │   ├── ProgressBar.jsx
    │   │   ├── FileCard.jsx
    │   │   ├── FileTable.jsx
    │   │   ├── FolderCard.jsx
    │   │   ├── SortDropdown.jsx
    │   │   ├── EmptyState.jsx
    │   │   ├── LoadingSkeleton.jsx
    │   │   ├── Modal.jsx
    │   │   ├── PreviewModal.jsx    # Image / PDF preview
    │   │   ├── RenameModal.jsx
    │   │   ├── DeleteConfirmModal.jsx
    │   │   ├── MoveFileModal.jsx
    │   │   ├── NewFolderModal.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx     # Login / register / logout state
    │   │   └── ToastContext.jsx    # Global toast notifications
    │   ├── hooks/
    │   │   └── useDebounce.js      # Debounce search input
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── FolderView.jsx      # Dashboard + nested folder browser
    │   │   ├── Admin.jsx           # Admin panel (all files)
    │   │   └── NotFound.jsx
    │   ├── utils/
    │   │   └── formatters.js       # formatBytes, formatDate, file icons
    │   ├── App.jsx                 # React Router setup
    │   ├── main.jsx
    │   └── index.css               # Tailwind + utility classes
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example
    └── package.json
```

---

## ⚙️ Local Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ (local or cloud — see Deployment below)
- npm

---

### 1. Clone and install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### 2. Configure environment variables

**Backend** — copy `.env.example` to `.env` and fill in your values:

```bash
cd backend
cp .env.example .env
```

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/file_upload_portal
JWT_SECRET=change_this_to_a_long_random_string
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760
FRONTEND_URL=http://localhost:5173
```

**Frontend** — copy `.env.example` to `.env`:

```bash
cd frontend
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:5000/api
```

---

### 3. Create the database

```bash
# In PostgreSQL (psql or pgAdmin):
CREATE DATABASE file_upload_portal;
```

---

### 4. Run database migrations

```bash
cd backend
npm run migrate
```

This creates the `users`, `folders`, and `files` tables with all indexes.

---

### 5. Start the servers

```bash
# Terminal 1 — Backend (runs on http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend (runs on http://localhost:5173)
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 👤 User Roles

| Feature                          | Admin | User (own files) |
|----------------------------------|-------|-----------------|
| Upload files                     | ✅    | ✅              |
| View own files                   | ✅    | ✅              |
| View ALL users' files            | ✅    | ❌              |
| Rename / delete own files        | ✅    | ✅              |
| Rename / delete other's files    | ✅    | ❌ (403)        |
| Create / rename / delete folders | ✅    | ✅ (own only)   |
| Admin Panel page                 | ✅    | ❌ (redirect)   |

> **Note:** The first user to register automatically becomes `admin`. All subsequent users are `user` role.

> **Security:** All ownership checks happen on the **backend**. Using Postman or browser DevTools to send a request with someone else's file ID will return `403 Forbidden`.

---

## 📡 REST API Reference

### Auth
| Method | Endpoint              | Auth | Description          |
|--------|-----------------------|------|----------------------|
| POST   | `/api/auth/register`  | No   | Register new user    |
| POST   | `/api/auth/login`     | No   | Login, get JWT token |
| GET    | `/api/auth/me`        | JWT  | Get current user     |

### Files
| Method | Endpoint                    | Auth | Description              |
|--------|-----------------------------|------|--------------------------|
| POST   | `/api/files/upload`         | JWT  | Upload files (multipart) |
| GET    | `/api/files`                | JWT  | List files               |
| GET    | `/api/files/:id`            | JWT  | Get file metadata        |
| GET    | `/api/files/:id/download`   | JWT  | Download file            |
| PUT    | `/api/files/:id/rename`     | JWT  | Rename file              |
| PUT    | `/api/files/:id/move`       | JWT  | Move file to folder      |
| DELETE | `/api/files/:id`            | JWT  | Delete file              |

### Folders
| Method | Endpoint                     | Auth | Description      |
|--------|------------------------------|------|------------------|
| POST   | `/api/folders`               | JWT  | Create folder    |
| GET    | `/api/folders`               | JWT  | List folders     |
| GET    | `/api/folders/:id`           | JWT  | Get folder info  |
| PUT    | `/api/folders/:id/rename`    | JWT  | Rename folder    |
| DELETE | `/api/folders/:id`           | JWT  | Delete folder    |

---

## ✅ Allowed File Types & Limits

| Type | MIME Type                                                                 |
|------|---------------------------------------------------------------------------|
| JPG  | `image/jpeg`                                                              |
| PNG  | `image/png`                                                               |
| PDF  | `application/pdf`                                                         |
| DOCX | `application/vnd.openxmlformats-officedocument.wordprocessingml.document` |
| XLSX | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`       |

**Maximum file size:** 10 MB per file, up to 10 files per upload request.

---

## ☁️ Deployment

### Frontend → Vercel

1. Push the `frontend/` folder to GitHub
2. Import the repo on [vercel.com](https://vercel.com)
3. Set environment variable: `VITE_API_URL=https://your-backend.onrender.com/api`
4. Deploy

### Backend → Render

1. Push the `backend/` folder to GitHub
2. Create a **Web Service** on [render.com](https://render.com)
3. Build command: `npm install`
4. Start command: `node src/server.js`
5. Add environment variables (PORT, DATABASE_URL, JWT_SECRET, etc.)
6. Deploy

### PostgreSQL → Neon (free tier)

1. Create a project on [neon.tech](https://neon.tech)
2. Copy the connection string
3. Set `DATABASE_URL` in your Render backend environment variables
4. Run `npm run migrate` locally pointing at Neon, or connect via Neon's SQL editor and paste `schema.sql`

---

## 🔮 Upgrading to Cloud Storage (AWS S3 / Cloudinary)

The storage layer is isolated in `backend/src/services/storageService.js`. To migrate:

1. Install the AWS SDK: `npm install @aws-sdk/client-s3`
2. Replace the `deleteFile` and `getFilePath` functions in `storageService.js` with S3 equivalents (commented example is included in the file)
3. Update `uploadMiddleware.js` to use `multer-s3` instead of `diskStorage`
4. Add `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_BUCKET_NAME` to `.env`

No changes needed in controllers or routes.

---

## 🛡️ Security Highlights

- Passwords hashed with **bcrypt** (10 salt rounds)
- JWT tokens expire in **7 days**
- All file/folder APIs protected by `authenticate` middleware
- **Backend ownership check** on every rename / delete / move / download
- File type and size validated **server-side** (cannot be bypassed from the frontend)
- File binary data never stored in PostgreSQL — only metadata
- CORS restricted to `FRONTEND_URL` in production

---

## 🐛 Common Issues

| Problem | Fix |
|---------|-----|
| `ECONNREFUSED` on DB | Check PostgreSQL is running and `DATABASE_URL` is correct |
| `JWT_SECRET is not defined` | Make sure `.env` exists and `dotenv` is loaded before routes |
| Uploaded file not found | Check `UPLOAD_DIR` path and that the `uploads/` folder was created |
| CORS errors in browser | Set `FRONTEND_URL` in backend `.env` to your frontend origin |
| `npm run migrate` fails | Ensure the database exists (`CREATE DATABASE file_upload_portal`) first |
