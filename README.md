# 🚌 Kutaisi Bus Tracking System

A real-time bus tracking system for Kutaisi, Georgia with simulated data.

## 📋 Features

- **Real-time Bus Tracking**: See all buses moving on an interactive map
- **Bus Status Indicators**:
  - 🔵 Blue - Bus on break
  - 🔴 Red - Bus delayed
  - 🟡 Yellow - Bus stopped at station
  - 🟢 Green - Bus approaching stop
- **Route Search**: Search by bus number or destination
- **Stop Information**: Click any stop to see incoming buses and ETAs
- **Route Planning**: Plan trips between locations
- **AI Assistant**: Get help finding buses and routes (Georgian language)
- **WebSocket Updates**: Real-time position updates every 3 seconds

## 🛠️ Technology Stack

### Backend
- Node.js + Express
- WebSocket (ws)
- PostgreSQL ready (optional)

### Frontend
- React 18
- React Leaflet (OpenStreetMap)
- Axios for API calls
- Lucide React for icons

## 📁 Project Structure

```
BUSSES_ROUTES/
├── server.js              # Main server file
├── package.json           # Backend dependencies
├── .env.example          # Environment variables template
├── routes/               # API routes
│   ├── buses.js         # Bus endpoints
│   ├── stops.js         # Stop endpoints
│   └── routes.js        # Route endpoints
├── services/            # Business logic
│   └── busSimulator.js  # Simulated bus movement
├── data/                # Data models
│   └── busData.js       # Bus routes and stops data
└── client/              # React frontend
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js       # Main React component
        ├── App.css      # Styles
        ├── index.js     # React entry point
        └── index.css

```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Step 1: Install Backend Dependencies

```bash
cd BUSSES_ROUTES
npm install
```

### Step 2: Install Frontend Dependencies

```bash
cd client
npm install
```

### Step 3: Configure Environment

```bash
# In the root directory
cp .env.example .env
```

Edit `.env` if needed (default settings work fine for development).

### Step 4: Start the Application

**Terminal 1 - Backend Server:**
```bash
# From BUSSES_ROUTES directory
npm start
```

The server will start on http://localhost:5000

**Terminal 2 - React Frontend:**
```bash
# From BUSSES_ROUTES/client directory
npm start
```

The app will open at http://localhost:3000

## 🎯 Usage

### View Live Buses
- Open the app and see all buses on the map
- Different colors indicate different statuses
- Click on any bus marker to see details

### Search for Routes
- Use the search bar at the top
- Search by bus number (e.g., "1", "2")
- Search by destination (e.g., "უნივერსიტეტი", "ცენტრი")

### Check Stop Times
1. Click on any bus stop (white circles on map)
2. View incoming buses with ETA
3. See which routes serve that stop

### Use AI Assistant
1. Click "AI ასისტენტი" tab
2. Ask questions in Georgian:
   - "რომელი ავტობუსი მიდის ცენტრში?"
   - "როდის მოვა ავტობუსი №3?"
   - "როგორ მივიდე უნივერსიტეტამდე?"

## 📡 API Endpoints

### Buses
- `GET /api/buses` - Get all active buses
- `GET /api/buses/:id` - Get specific bus
- `GET /api/buses/route/:number` - Get buses on a route
- `GET /api/buses/search/:destination` - Search by destination

### Stops
- `GET /api/stops` - Get all stops
- `GET /api/stops/:id` - Get stop with incoming buses
- `POST /api/stops/nearby` - Find nearby stops
  ```json
  {
    "lat": 42.2679,
    "lng": 42.7022,
    "radius": 1
  }
  ```

### Routes
- `GET /api/routes` - Get all routes
- `GET /api/routes/:number` - Get specific route
- `GET /api/routes/search/:query` - Search routes
- `POST /api/routes/plan` - Plan a trip
  ```json
  {
    "fromLat": 42.2679,
    "fromLng": 42.7022,
    "toLat": 42.2649,
    "toLng": 42.6992
  }
  ```

## 🔄 WebSocket Events

Connect to `ws://localhost:5000`

**Receiving Updates:**
```javascript
{
  "type": "BUS_UPDATE",
  "data": [
    {
      "id": "1-1",
      "routeNumber": "1",
      "position": { "lat": 42.2679, "lng": 42.7022 },
      "status": "on_route",
      "passengers": 25,
      "nextStopETA": 3
    }
  ]
}
```

## 🎨 Customization

### Adding New Routes

Edit `data/busData.js`:

```javascript
{
  id: 6,
  number: "6",
  name: "Your Route Name",
  color: "#YOUR_COLOR",
  stops: [
    { id: 24, name: "Stop Name", lat: 42.xxx, lng: 42.xxx }
  ],
  streets: ["Street 1", "Street 2"]
}
```

### Changing Update Frequency

In `server.js`, modify the interval:

```javascript
setInterval(() => {
  const updates = updateBusLocations();
  broadcastBusUpdate({ type: 'BUS_UPDATE', data: updates });
}, 3000); // Change 3000 to your desired milliseconds
```

### Modifying Bus Speed

In `services/busSimulator.js`:

```javascript
speed: 30 + Math.random() * 20, // Adjust these values (km/h)
```

## 🔮 Future Enhancements

This system is designed to easily integrate real data:

1. **GPS Integration**
   - Replace `busSimulator.js` with real GPS data feed
   - Keep the same data structure for compatibility

2. **Google Maps API**
   - Swap OpenStreetMap for Google Maps in `App.js`
   - Add API key to `.env`

3. **Database Integration**
   - Uncomment PostgreSQL in `server.js`
   - Create schema for routes, stops, buses
   - Store historical data for analytics

4. **Push Notifications**
   - Implement service workers
   - Add notification preferences
   - Send alerts for delays/arrivals

5. **Mobile App**
   - Use React Native with same backend
   - Share API logic and data structures

6. **Advanced AI**
   - Integrate OpenAI or Claude API
   - Replace mock responses in `generateAiResponse()`

## 🐛 Troubleshooting

### WebSocket Connection Failed
- Check if backend server is running on port 5000
- Verify no firewall blocking WebSocket connections

### Buses Not Moving
- Check browser console for errors
- Refresh the page
- Restart the backend server

### Map Not Loading
- Check internet connection (OpenStreetMap requires internet)
- Clear browser cache
- Check for JavaScript errors in console

### Port Already in Use
```bash
# Change port in .env file
PORT=5001

# Or kill process using port 5000
# Windows: netstat -ano | findstr :5000
# Linux/Mac: lsof -ti:5000 | xargs kill
```

## 📝 License

MIT License - feel free to use for your projects!

## 🤝 Contributing

This is a development/testing project. Feel free to:
- Add more realistic bus routes for Kutaisi
- Improve the AI assistant responses
- Enhance the UI/UX
- Add new features

## 📧 Support

For issues or questions, check:
- Console logs for errors
- API responses in Network tab
- WebSocket messages in browser DevTools

---

**Note**: This system uses SIMULATED data for development. All bus locations, routes, and times are fake and update automatically for demonstration purposes.
