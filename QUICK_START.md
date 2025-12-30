# FuelTrack - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies (Already Done!)
The project dependencies are already installed. You're ready to go!

### Step 2: Set Up Firebase

1. **Create a Firebase Project:**
   - Visit [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project"
   - Follow the setup wizard

2. **Enable Firestore:**
   - In your Firebase project, go to "Firestore Database"
   - Click "Create database"
   - Start in **test mode** (for development)
   - Choose a location close to you

3. **Get Your Firebase Config:**
   - Go to Project Settings (gear icon)
   - Scroll down to "Your apps"
   - Click the web icon (</>) to add a web app
   - Register your app (name it "FuelTrack")
   - Copy the configuration values

4. **Add Firebase Credentials:**
   ```bash
   # Create .env.local file
   cp .env.local.example .env.local
   ```
   
   Then edit `.env.local` and add your Firebase values:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_actual_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

### Step 3: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Step 4: Start Using FuelTrack!

1. **Add Your First Vehicle:**
   - Click "Add Vehicle" button
   - Fill in vehicle details (name, type, fuel type)
   - Click "Add Vehicle"

2. **Log Your First Fuel Entry:**
   - Click "Add Fuel Entry" button (or FAB on mobile)
   - Select your vehicle
   - Enter fuel quantity and amount paid
   - Add odometer reading (for mileage calculation)
   - Mark as "Full Tank" if applicable
   - Click "Add Entry"

3. **View Your Dashboard:**
   - See summary cards with total costs and fuel filled
   - Filter by vehicle or date range
   - View detailed fuel entries table
   - Track your mileage (after 2+ full tank entries)

## 📱 Mobile Testing

To test on your mobile device:

1. Find your computer's local IP address:
   - Windows: `ipconfig` (look for IPv4 Address)
   - Mac/Linux: `ifconfig` or `ip addr`

2. Make sure your mobile device is on the same WiFi network

3. Open your mobile browser and visit:
   ```
   http://YOUR_IP_ADDRESS:3000
   ```
   Example: `http://192.168.1.100:3000`

## 🎯 Key Features to Try

### Multi-Vehicle Management
- Add multiple vehicles (car, bike, truck)
- Switch between vehicles in the dashboard
- Archive vehicles you no longer use

### Fuel Entry Logging
- Quick entry with auto-calculated price per unit
- Support for partial and full tank refills
- Optional odometer readings for mileage tracking
- Add notes for each entry

### Dashboard Analytics
- Filter by specific vehicles or view all
- Date range filtering (Today, This Month, Last Month, Custom)
- Real-time summary cards
- Sortable and searchable data table

### Mileage Calculation
- Automatic calculation using full-to-full tank method
- Includes partial fills between full tanks
- View latest mileage on dashboard
- Requires at least 2 full tank entries with odometer readings

### Settings
- Change default currency
- Customize date format
- Set distance and fuel units
- Preferences saved locally

## 🔧 Troubleshooting

### Firebase Connection Issues
- Make sure you've created the `.env.local` file
- Verify all Firebase credentials are correct
- Check that Firestore is enabled in your Firebase project
- Ensure Firestore is in test mode (for development)

### Build Errors
- Run `npm install` to ensure all dependencies are installed
- Clear the `.next` folder: `rm -rf .next` (or delete manually)
- Rebuild: `npm run build`

### Data Not Showing
- Check browser console for errors
- Verify Firebase credentials are correct
- Make sure Firestore security rules allow read/write
- Try refreshing the page

## 📚 Next Steps

1. **Add More Vehicles** - Track fuel for all your vehicles
2. **Log Regular Fuel Entries** - Build up your fuel history
3. **Track Mileage** - Add odometer readings to calculate fuel efficiency
4. **Explore Filters** - Try different vehicle and date combinations
5. **Customize Settings** - Set your preferred currency and units

## 🎉 You're All Set!

Start tracking your fuel expenses and mileage with FuelTrack!

For detailed documentation, see [README.md](README.md)

