const express = require('express');
const router = express.Router();
const { busRoutes } = require('../data/busData');

// Get all routes
router.get('/', (req, res) => {
  try {
    res.json({ success: true, data: busRoutes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get route by number
router.get('/:number', (req, res) => {
  try {
    const route = busRoutes.find(r => r.number === req.params.number);
    
    if (!route) {
      return res.status(404).json({ success: false, error: 'Route not found' });
    }
    
    res.json({ success: true, data: route });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Search routes by destination
router.get('/search/:query', (req, res) => {
  try {
    const query = req.params.query.toLowerCase();
    
    const matchingRoutes = busRoutes.filter(route => 
      route.name.toLowerCase().includes(query) ||
      route.number.includes(query) ||
      route.stops.some(stop => stop.name.toLowerCase().includes(query)) ||
      route.streets.some(street => street.toLowerCase().includes(query))
    );
    
    res.json({ success: true, data: matchingRoutes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Calculate route between two points
router.post('/plan', (req, res) => {
  try {
    const { fromLat, fromLng, toLat, toLng } = req.body;
    
    // Simple route planning algorithm
    // Find stops near start and end points
    const findNearbyStops = (lat, lng) => {
      const stops = [];
      busRoutes.forEach(route => {
        route.stops.forEach(stop => {
          const distance = calculateDistance(lat, lng, stop.lat, stop.lng);
          if (distance < 0.5) { // within 500m
            stops.push({
              ...stop,
              routeNumber: route.number,
              routeName: route.name,
              distance
            });
          }
        });
      });
      return stops.sort((a, b) => a.distance - b.distance);
    };
    
    const startStops = findNearbyStops(fromLat, fromLng);
    const endStops = findNearbyStops(toLat, toLng);
    
    const routes = [];
    
    // Direct routes
    startStops.forEach(start => {
      endStops.forEach(end => {
        if (start.routeNumber === end.routeNumber) {
          const route = busRoutes.find(r => r.number === start.routeNumber);
          const startIndex = route.stops.findIndex(s => s.id === start.id);
          const endIndex = route.stops.findIndex(s => s.id === end.id);
          
          if (startIndex !== -1 && endIndex !== -1 && startIndex < endIndex) {
            routes.push({
              type: 'direct',
              buses: [start.routeNumber],
              stops: endIndex - startIndex,
              estimatedTime: (endIndex - startIndex) * 3, // 3 min per stop
              startStop: start.name,
              endStop: end.name
            });
          }
        }
      });
    });
    
    // Transfer routes (simplified - only 1 transfer)
    if (routes.length === 0) {
      startStops.forEach(start => {
        endStops.forEach(end => {
          if (start.routeNumber !== end.routeNumber) {
            routes.push({
              type: 'transfer',
              buses: [start.routeNumber, end.routeNumber],
              transfers: 1,
              estimatedTime: 25, // estimated
              startStop: start.name,
              endStop: end.name,
              transferPoint: 'თავისუფლების მოედანი'
            });
          }
        });
      });
    }
    
    res.json({ 
      success: true, 
      data: routes.length > 0 ? routes : null,
      message: routes.length === 0 ? 'No routes found' : null
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

module.exports = router;
