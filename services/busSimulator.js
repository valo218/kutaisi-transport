const { busRoutes, BUS_STATUS, getStatusColor } = require('../data/busData');

// Active buses in the system
let activeBuses = [];

// Initialize buses
function initializeBuses() {
  activeBuses = [];
  
  busRoutes.forEach(route => {
    // Create 2-3 buses per route
    const busCount = Math.floor(Math.random() * 2) + 2;
    
    for (let i = 0; i < busCount; i++) {
      const bus = {
        id: `${route.number}-${i + 1}`,
        routeId: route.id,
        routeNumber: route.number,
        routeName: route.name,
        currentStopIndex: Math.floor(Math.random() * route.stops.length),
        direction: Math.random() > 0.5 ? 'forward' : 'backward',
        status: BUS_STATUS.ON_ROUTE,
        position: null,
        speed: 30 + Math.random() * 20, // km/h
        passengers: Math.floor(Math.random() * 40),
        capacity: 50,
        nextStopETA: Math.floor(Math.random() * 10) + 2 // minutes
      };
      
      // Set initial position
      const currentStop = route.stops[bus.currentStopIndex];
      bus.position = {
        lat: currentStop.lat + (Math.random() - 0.5) * 0.002,
        lng: currentStop.lng + (Math.random() - 0.5) * 0.002
      };
      
      activeBuses.push(bus);
    }
  });
}

// Calculate distance between two points (simplified)
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Update bus locations
function updateBusLocations() {
  activeBuses.forEach(bus => {
    const route = busRoutes.find(r => r.id === bus.routeId);
    if (!route) return;

    // Random status changes
    if (Math.random() < 0.05) {
      const statuses = Object.values(BUS_STATUS);
      bus.status = statuses[Math.floor(Math.random() * statuses.length)];
    }

    // Don't move if on break
    if (bus.status === BUS_STATUS.ON_BREAK) {
      return;
    }

    // Get current and next stop
    const currentStop = route.stops[bus.currentStopIndex];
    let nextStopIndex;
    
    if (bus.direction === 'forward') {
      nextStopIndex = (bus.currentStopIndex + 1) % route.stops.length;
    } else {
      nextStopIndex = bus.currentStopIndex === 0 ? route.stops.length - 1 : bus.currentStopIndex - 1;
    }
    
    const nextStop = route.stops[nextStopIndex];

    // Calculate movement
    const distance = calculateDistance(
      bus.position.lat, bus.position.lng,
      nextStop.lat, nextStop.lng
    );

    const speedKmPerSecond = bus.speed / 3600;
    const moveDistance = speedKmPerSecond * 3; // 3 second intervals

    if (distance < 0.05) {
      // Reached stop
      bus.currentStopIndex = nextStopIndex;
      bus.position = { lat: nextStop.lat, lng: nextStop.lng };
      bus.status = BUS_STATUS.AT_STOP;
      bus.passengers = Math.max(0, bus.passengers - Math.floor(Math.random() * 5));
      bus.passengers = Math.min(bus.capacity, bus.passengers + Math.floor(Math.random() * 8));
      
      // Change direction at route ends
      if (nextStopIndex === 0 || nextStopIndex === route.stops.length - 1) {
        bus.direction = bus.direction === 'forward' ? 'backward' : 'forward';
      }
    } else if (distance < 0.2) {
      // Approaching stop
      bus.status = BUS_STATUS.APPROACHING;
      const ratio = moveDistance / distance;
      bus.position.lat += (nextStop.lat - bus.position.lat) * ratio;
      bus.position.lng += (nextStop.lng - bus.position.lng) * ratio;
    } else {
      // On route
      if (bus.status !== BUS_STATUS.DELAYED) {
        bus.status = BUS_STATUS.ON_ROUTE;
      }
      const ratio = moveDistance / distance;
      bus.position.lat += (nextStop.lat - bus.position.lat) * ratio;
      bus.position.lng += (nextStop.lng - bus.position.lng) * ratio;
    }

    // Update ETA
    const remainingDistance = calculateDistance(
      bus.position.lat, bus.position.lng,
      nextStop.lat, nextStop.lng
    );
    bus.nextStopETA = Math.ceil((remainingDistance / speedKmPerSecond) / 60);
  });

  return activeBuses;
}

// Get all active buses
function getActiveBuses() {
  return activeBuses;
}

// Get buses for a specific route
function getBusesByRoute(routeNumber) {
  return activeBuses.filter(bus => bus.routeNumber === routeNumber);
}

// Initialize on load
initializeBuses();

module.exports = {
  updateBusLocations,
  getActiveBuses,
  getBusesByRoute,
  initializeBuses
};
