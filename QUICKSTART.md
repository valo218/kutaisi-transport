# 🚀 QUICK START GUIDE

## Installation (5 minutes)

### 1. Extract the ZIP file
Extract BUSSES_ROUTES.zip to your Desktop

### 2. Install Backend
```bash
cd Desktop/BUSSES_ROUTES
npm install
```

### 3. Install Frontend
```bash
cd client
npm install
cd ..
```

### 4. Start Backend (Terminal 1)
```bash
npm start
```
✅ Server running on http://localhost:5000

### 5. Start Frontend (Terminal 2)
```bash
cd client
npm start
```
✅ App opens at http://localhost:3000

## 🎉 You're Done!

The app will automatically:
- Show buses moving on the map
- Update positions every 3 seconds
- Display different bus statuses in colors
- Show incoming buses at stops

## 🔧 What You Can Do

1. **View Buses**: Click any bus marker on the map
2. **Check Stops**: Click white circles to see incoming buses
3. **Search Routes**: Use search bar for "ცენტრი" or "უნივერსიტეტი"
4. **AI Assistant**: Click "AI ასისტენტი" tab and ask questions
5. **Select Routes**: Click route numbers to highlight them on map

## ⚡ Features Overview

- **Blue buses** = On break
- **Red buses** = Delayed
- **Yellow buses** = At stop
- **Green buses** = Approaching

## 📱 Tabs Explained

- **რუკა** (Map): See all buses and stops
- **მარშრუტები** (Routes): List of all bus routes
- **გაჩერებები** (Stops): Stop details and ETAs
- **AI ასისტენტი** (AI Assistant): Ask questions

## 🛠️ Troubleshooting

**Problem**: Port 5000 already in use
**Solution**: Change PORT=5001 in .env file

**Problem**: Buses not moving
**Solution**: Refresh browser page

**Problem**: Can't install dependencies
**Solution**: Make sure Node.js is installed (node --version)

## 📊 Sample Data

The system has 5 bus routes:
- Route 1: ცენტრი - რუსთავი (6 stops)
- Route 2: ცენტრი - უნივერსიტეტი (4 stops)
- Route 3: ავტოვაგზალი - გაგარინი (5 stops)
- Route 4: ცენტრი - ვარცხე (4 stops)
- Route 5: რკინიგზის სადგური - წყალტუბო (4 stops)

Each route has 2-3 buses running simultaneously.

## 🔄 How Simulation Works

1. Buses start at random stops on their routes
2. They move towards next stop every 3 seconds
3. Stop to pick up passengers
4. Change direction at route ends
5. Randomly change status (delayed, on break, etc.)

## 🌟 Next Steps

1. Try searching for different destinations
2. Click on stops to see ETAs
3. Use the AI assistant in Georgian
4. Explore the code to customize routes

---

For detailed documentation, see README.md
