# EHR Dashboard

A comprehensive Electronic Health Record (EHR) Dashboard built with Next.js, TypeScript, Tailwind CSS, Clerk Authentication, and Convex Backend.

## Features

### ✅ Implemented
- **Authentication**: Clerk-based user authentication with role-based access control
- **Patient Management**: Complete CRUD operations for patient records
- **Appointment Scheduling**: Schedule, reschedule, and cancel appointments with conflict detection
- **Medical Records**: View patient medical history and clinical notes
- **User Settings**: Profile management and application preferences
- **Dashboard Analytics**: Overview statistics and charts
- **Responsive Design**: Mobile-friendly interface with shadcn/ui components

### 🚧 Coming Soon
- **Smart Documentation**: AI-powered clinical note generation
- **AI Clinical Assistant**: Clinical decision support and analysis
- **Communication Hub**: Real-time messaging and task management
- **Team Management**: User roles, permissions, and invitations
- **Workflow Management**: Automated healthcare processes

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Lucide React icons
- **Authentication**: Clerk
- **Backend**: Convex (Real-time database, serverless functions)
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts
- **Notifications**: Sonner

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Clerk account
- Convex account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ehr-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   # Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
   CLERK_SECRET_KEY=your_clerk_secret_key_here

   # Convex Backend
   NEXT_PUBLIC_CONVEX_URL=your_convex_url_here

   # Optional: For AI features
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Set up Clerk Authentication**
   - Create a new application in your [Clerk Dashboard](https://dashboard.clerk.com)
   - Copy your publishable key and secret key to the environment variables
   - Configure your sign-in and sign-up URLs in Clerk settings

5. **Set up Convex Backend**
   - Install Convex CLI: `npm install -g convex`
   - Run `npx convex dev` to initialize your Convex project
   - Follow the prompts to link your project to a Convex deployment
   - Copy the deployment URL to your environment variables

6. **Initialize the database**
   - The database schema is defined in `convex/schema.ts`
   - Run the initialization function to create default roles:
   ```bash
   npx convex run init:initializeDatabase
   ```

7. **Start the development server**
   ```bash
   npm run dev
   ```

8. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
ehr-dashboard/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication routes
│   ├── (dashboard)/              # Protected dashboard routes
│   └── globals.css               # Global styles
├── components/                   # React components
│   ├── analytics/                # Dashboard analytics components
│   ├── dashboard/                # Layout components
│   ├── dialogs/                  # Modal dialogs
│   └── ui/                       # shadcn/ui components
├── convex/                       # Convex backend
│   ├── schema.ts                 # Database schema
│   ├── patients.ts               # Patient-related functions
│   ├── appointments.ts           # Appointment functions
│   ├── users.ts                  # User management functions
│   └── medicalRecords.ts         # Medical records functions
├── lib/                          # Utility functions
├── providers/                    # React context providers
└── public/                       # Static assets
```

## Key Features

### Patient Management
- Add, edit, and delete patient records
- Search patients by name or MRN
- View patient demographics and medical information
- Risk level assessment

### Appointment Scheduling
- Schedule appointments with conflict detection
- Reschedule and cancel appointments
- View appointments by date
- Provider and patient selection

### Medical Records
- View patient medical history
- Clinical notes management
- Record types: diagnosis, procedure, medication, lab results, imaging
- Provider attribution

### User Management
- Role-based access control (Admin, Doctor, Nurse, Receptionist)
- User profile management
- Settings and preferences
- Authentication via Clerk

## Database Schema

The application uses Convex with the following main entities:

- **profiles**: User profiles linked to Clerk authentication
- **patients**: Patient records with demographics and medical info
- **appointments**: Appointment scheduling and management
- **medical_history**: Patient medical history records
- **clinical_notes**: Clinical documentation
- **roles**: User roles and permissions
- **user_settings**: User preferences and settings

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue in the GitHub repository.

## Roadmap

- [ ] AI-powered clinical note generation
- [ ] Real-time messaging system
- [ ] Advanced analytics and reporting
- [ ] Mobile app development
- [ ] Integration with external healthcare systems
- [ ] Advanced workflow automation
- [ ] Telemedicine capabilities
- [ ] Patient portal