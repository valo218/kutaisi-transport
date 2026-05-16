const express = require('express');
const router = express.Router();
const { getActiveBuses, getBusesByRoute } = require('../services/busSimulator');
const { busRoutes } = require('../data/busData');

// Get all active buses
router.get('/', (req, res) => {
  try {
    const buses = getActiveBuses();
    res.json({ success: true, data: buses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get bus by ID
router.get('/:id', (req, res) => {
  try {
    const buses = getActiveBuses();
    const bus = buses.find(b => b.id === req.params.id);
    
    if (!bus) {
      return res.status(404).json({ success: false, error: 'Bus not found' });
    }
    
    res.json({ success: true, data: bus });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get buses by route number
router.get('/route/:number', (req, res) => {
  try {
    const buses = getBusesByRoute(req.params.number);
    res.json({ success: true, data: buses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Search buses by destination
router.get('/search/:destination', (req, res) => {
  try {
    const destination = req.params.destination.toLowerCase();
    const matchingRoutes = busRoutes.filter(route => 
      route.name.toLowerCase().includes(destination) ||
      route.stops.some(stop => stop.name.toLowerCase().includes(destination))
    );
    
    const buses = getActiveBuses().filter(bus => 
      matchingRoutes.some(route => route.number === bus.routeNumber)
    );
    
    res.json({ success: true, data: buses, routes: matchingRoutes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
