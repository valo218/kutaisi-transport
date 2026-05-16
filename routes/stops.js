const express = require('express');
const router = express.Router();
const { busRoutes } = require('../data/busData');
const { getActiveBuses } = require('../services/busSimulator');

// Calculate distance between two points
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

// Get all stops
router.get('/', (req, res) => {
  try {
    const allStops = [];
    const stopIds = new Set();
    
    busRoutes.forEach(route => {
      route.stops.forEach(stop => {
        if (!stopIds.has(stop.id)) {
          stopIds.add(stop.id);
          allStops.push({
            ...stop,
            routes: [route.number]
          });
        } else {
          const existingStop = allStops.find(s => s.id === stop.id);
          if (existingStop && !existingStop.routes.includes(route.number)) {
            existingStop.routes.push(route.number);
          }
        }
      });
    });
    
    res.json({ success: true, data: allStops });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get stop by ID with incoming buses
router.get('/:id', (req, res) => {
  try {
    const stopId = parseInt(req.params.id);
    let stop = null;
    let routesAtStop = [];
    
    busRoutes.forEach(route => {
      const foundStop = route.stops.find(s => s.id === stopId);
      if (foundStop) {
        if (!stop) stop = foundStop;
        routesAtStop.push(route);
      }
    });
    
    if (!stop) {
      return res.status(404).json({ success: false, error: 'Stop not found' });
    }
    
    // Get buses approaching this stop
    const buses = getActiveBuses();
    const incomingBuses = [];
    
    buses.forEach(bus => {
      const route = busRoutes.find(r => r.id === bus.routeId);
      if (!route) return;
      
      // Check if this stop is on the bus route
      const stopIndex = route.stops.findIndex(s => s.id === stopId);
      if (stopIndex === -1) return;
      
      // Calculate if bus is heading towards this stop
      let stopsAway = 0;
      if (bus.direction === 'forward') {
        if (stopIndex > bus.currentStopIndex) {
          stopsAway = stopIndex - bus.currentStopIndex;
        } else {
          stopsAway = (route.stops.length - bus.currentStopIndex) + stopIndex;
        }
      } else {
        if (stopIndex < bus.currentStopIndex) {
          stopsAway = bus.currentStopIndex - stopIndex;
        } else {
          stopsAway = bus.currentStopIndex + (route.stops.length - stopIndex);
        }
      }
      
      // Only show buses that are 5 or fewer stops away
      if (stopsAway <= 5 && stopsAway > 0) {
        const distance = calculateDistance(
          bus.position.lat, bus.position.lng,
          stop.lat, stop.lng
        );
        const eta = Math.ceil((distance / (bus.speed / 60))); // minutes
        
        incomingBuses.push({
          busId: bus.id,
          routeNumber: bus.routeNumber,
          routeName: bus.routeName,
          eta: eta,
          stopsAway: stopsAway,
          status: bus.status
        });
      }
    });
    
    // Sort by ETA
    incomingBuses.sort((a, b) => a.eta - b.eta);
    
    res.json({ 
      success: true, 
      data: {
        ...stop,
        routes: routesAtStop.map(r => ({ number: r.number, name: r.name })),
        incomingBuses
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get nearby stops
router.post('/nearby', (req, res) => {
  try {
    const { lat, lng, radius = 1 } = req.body; // radius in km
    
    const nearbyStops = [];
    const stopIds = new Set();
    
    busRoutes.forEach(route => {
      route.stops.forEach(stop => {
        if (!stopIds.has(stop.id)) {
          const distance = calculateDistance(lat, lng, stop.lat, stop.lng);
          if (distance <= radius) {
            stopIds.add(stop.id);
            nearbyStops.push({
              ...stop,
              distance: distance.toFixed(2),
              routes: [route.number]
            });
          }
        }
      });
    });
    
    nearbyStops.sort((a, b) => a.distance - b.distance);
    
    res.json({ success: true, data: nearbyStops });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
