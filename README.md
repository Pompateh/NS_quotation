# NEWStalgia Quotation & Project Management System

A full-stack project management and quotation system for NEWStalgia Studio - a branding and packaging agency based in Saigon.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Neon PostgreSQL (Serverless)
- **ORM**: Drizzle ORM
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS
- **Deployment**: Vercel

## Features

### Public Features
- 🎨 Beautiful brutalist design with Vietnamese/English language toggle
- 💰 Interactive pricing calculator for branding services
- 📊 Real-time quote generation
- 📋 Copy quotes to clipboard
- 📱 Fully responsive design

### Authentication & Roles
- 🔐 Secure authentication with NextAuth.js
- 👤 Two user roles: **Admin** and **Client**
- 🔒 Role-based access control

### Admin Dashboard
- 📁 Full project management (create, edit, delete)
- ✅ Task tracking with status and priority
- 👥 Client management
- 📝 Create and manage questionnaires
- 💬 Comment on projects
- 📊 Dashboard with statistics

### Client Portal
- 👁️ View assigned projects and progress
- 💬 Leave comments on projects (view-only for other content)
- 📝 Fill out questionnaires
- 📈 Track project status and timeline

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Neon Database

1. Go to [Neon Console](https://console.neon.tech)
2. Create a new project
3. Copy your connection string

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://username:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
```

Generate a secret key:
```bash
openssl rand -base64 32
```

### 4. Push Database Schema

```bash
npm run db:push
```

### 5. Seed Admin User (Optional)

```bash
npm run db:seed
```

Default admin credentials:
- Email: `admin@newstalgia.studio`
- Password: `admin123`

⚠️ **Change the password after first login!**

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Deploy to Vercel

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Add environment variables:
   - `DATABASE_URL`: Your Neon connection string
   - `NEXTAUTH_URL`: Your production URL (e.g., https://your-app.vercel.app)
   - `NEXTAUTH_SECRET`: Your secret key
5. Deploy!

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `NEXTAUTH_URL` | Your app URL (http://localhost:3000 for dev) |
| `NEXTAUTH_SECRET` | Secret key for NextAuth.js |

## Database Schema

### Tables

- **users**: User accounts with roles (admin/client)
- **projects**: Client projects with status and progress tracking
- **tasks**: Project tasks with priority and assignments
- **comments**: Project/task comments for communication
- **questionnaires**: Questionnaire templates
- **questionnaire_responses**: Client questionnaire answers
- **services**: Available services/packages
- **activity_logs**: Audit trail of all actions

## API Routes

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/[...nextauth]` | NextAuth.js endpoints |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project (admin) |
| GET | `/api/projects/[id]` | Get project details |
| PATCH | `/api/projects/[id]` | Update project (admin) |
| DELETE | `/api/projects/[id]` | Delete project (admin) |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task (admin) |
| PATCH | `/api/tasks/[id]` | Update task (admin) |
| DELETE | `/api/tasks/[id]` | Delete task (admin) |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/comments` | List comments |
| POST | `/api/comments` | Create comment (all users) |

### Questionnaires
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/questionnaires` | List questionnaires |
| POST | `/api/questionnaires` | Create questionnaire (admin) |
| POST | `/api/questionnaires/[id]/responses` | Submit response |

## Project Structure

```
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/
│   │   └── dashboard/
│   │       ├── projects/
│   │       ├── tasks/
│   │       ├── clients/
│   │       ├── questionnaires/
│   │       └── my-projects/
│   ├── api/
│   │   ├── auth/
│   │   ├── projects/
│   │   ├── tasks/
│   │   ├── comments/
│   │   └── questionnaires/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── dashboard/
│   │   ├── Header.tsx
│   │   └── Sidebar.tsx
│   └── QuotationCalculator.tsx
├── lib/
│   ├── db/
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── auth.ts
│   ├── auth-provider.tsx
│   ├── services-data.ts
│   └── translations.ts
├── scripts/
│   └── seed-admin.ts
├── types/
│   └── next-auth.d.ts
├── drizzle.config.ts
├── package.json
├── tailwind.config.ts
└── README.md
```

## User Permissions

| Feature | Admin | Client |
|---------|-------|--------|
| View Dashboard | ✅ | ✅ |
| View All Projects | ✅ | ❌ |
| View Own Projects | ✅ | ✅ |
| Create/Edit/Delete Projects | ✅ | ❌ |
| Create/Edit/Delete Tasks | ✅ | ❌ |
| Add Comments | ✅ | ✅ |
| View Comments | ✅ | ✅ |
| Create Questionnaires | ✅ | ❌ |
| Fill Questionnaires | ✅ | ✅ |
| Manage Clients | ✅ | ❌ |
| Manage Services | ✅ | ❌ |

## License

© 2025 NEWStalgia Studio. All rights reserved.
