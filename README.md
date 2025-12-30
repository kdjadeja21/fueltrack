# FuelTrack

A mobile-first, responsive web application for tracking fuel usage, expenses, and mileage across multiple vehicles.

## Features

- ✅ **Google Authentication** - Secure login with Google Sign-In
- ✅ **User-Specific Data** - All data is private and scoped to your account
- ✅ **Multi-Vehicle Management** - Track fuel for cars, bikes, and trucks
- ✅ **Fuel Entry Logging** - Record partial and full tank refills
- ✅ **Accurate Mileage Calculation** - Full-to-full tank method
- ✅ **Multi-Vehicle Analytics** - Filter and analyze data across vehicles
- ✅ **Multi-Currency Support** - Default INR with support for multiple currencies
- ✅ **Advanced Data Tables** - Sort, filter, and paginate fuel entries
- ✅ **Mobile-First Design** - Optimized for mobile with responsive layouts
- ✅ **Dashboard Cards** - Quick overview of fuel expenses and mileage

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Backend**: Firebase Firestore
- **Authentication**: Firebase Auth (Google Sign-In)
- **Forms**: React Hook Form + Zod
- **Date Handling**: date-fns
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Firebase project created

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd fueltrack
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file in the root directory:

```bash
cp .env.local.example .env.local
```

4. Add your Firebase credentials to `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

5. Run the development server:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

7. Sign in with your Google account to start using the app.

## Firebase Setup

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Firestore Database

### 2. Get Firebase Configuration

1. Go to Project Settings
2. Under "Your apps", select Web app
3. Copy the configuration values to `.env.local`

### 3. Enable Google Authentication

1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Enable **Google** as a sign-in provider
3. Add your authorized domains:
   - `localhost` (for development)
   - Your production domain (e.g., `yourapp.vercel.app`)

### 4. Firestore Security Rules

Add these security rules to your Firestore to ensure user data privacy:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Vehicles collection - users can only access their own vehicles
    match /vehicles/{vehicleId} {
      allow read, write: if request.auth != null && 
                           request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && 
                      request.auth.uid == request.resource.data.userId;
    }
    
    // Fuel entries collection - users can only access their own entries
    match /fuelEntries/{entryId} {
      allow read, write: if request.auth != null && 
                           request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && 
                      request.auth.uid == request.resource.data.userId;
    }
  }
}
```

**Important**: These rules ensure that:
- Users must be authenticated to access data
- Users can only read/write their own vehicles and fuel entries
- The `userId` field is automatically validated on create operations

## Project Structure

```
fueltrack/
├── app/                      # Next.js app directory
│   ├── page.tsx             # Dashboard page
│   ├── vehicles/            # Vehicles page
│   ├── settings/            # Settings page
│   └── layout.tsx           # Root layout
├── components/              # React components
│   ├── ui/                  # shadcn/ui components
│   ├── dashboard/           # Dashboard components
│   ├── vehicles/            # Vehicle components
│   ├── fuel-entry/          # Fuel entry components
│   └── layout/              # Layout components
├── lib/                     # Utility libraries
│   ├── firebase/            # Firebase configuration
│   ├── types/               # TypeScript types
│   ├── constants/           # App constants
│   └── utils/               # Utility functions
└── hooks/                   # Custom React hooks
```

## Key Features Explained

### Mileage Calculation

FuelTrack uses the **full-to-full tank method** for accurate mileage calculation:

1. Only entries with odometer readings and full tank refills are used
2. Distance = Current Full Tank Odometer - Previous Full Tank Odometer
3. Fuel Consumed = Sum of all fuel between these two full tanks (including partial fills)
4. Mileage = Distance / Fuel Consumed

### Multi-Vehicle Filtering

- Select one or more vehicles to filter dashboard data
- "All Vehicles" option shows aggregated data
- Filters apply to summary cards and fuel entries table

### Date Range Filtering

- Preset options: Today, This Month, Last Month
- Custom date range picker
- Filters apply to all dashboard data

## Responsive Design

- **Mobile** (< 640px): Stacked cards, FAB for quick actions, mobile-optimized tables
- **Tablet** (640px - 1024px): 2-column layouts
- **Desktop** (> 1024px): Multi-column layouts, full data tables

## Build for Production

```bash
npm run build
npm start
```

## Deployment

Deploy to Vercel:

```bash
vercel
```

Or deploy to any Node.js hosting platform that supports Next.js.

## Future Enhancements

- [ ] Data export (CSV/PDF)
- [ ] Enhanced charts and visualizations
- [ ] Service reminders
- [ ] Expense categories
- [ ] Sharing vehicles with family members
- [ ] Native mobile apps
- [ ] Additional authentication providers (Apple, Email/Password)

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
