import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import { 
  Bus, 
  Search, 
  MapPin, 
  Clock, 
  MessageCircle,
  X,
  Menu,
  Moon,
  Sun
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import './App.css';

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const KUTAISI_CENTER = [42.2679, 42.7022];

function App() {
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);
  const [selectedStop, setSelectedStop] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('map');
  const [showSidebar, setShowSidebar] = useState(true);
  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const wsRef = useRef(null);

  // Fetch initial data
  useEffect(() => {
    fetchRoutes();
    fetchStops();
    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const connectWebSocket = () => {
    const ws = new WebSocket('ws://localhost:5000');
    
    ws.onopen = () => {
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'BUS_UPDATE') {
        setBuses(data.data);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setTimeout(connectWebSocket, 3000);
    };

    wsRef.current = ws;
  };

  const fetchRoutes = async () => {
    try {
      const response = await axios.get('/api/routes');
      setRoutes(response.data.data);
    } catch (error) {
      console.error('Error fetching routes:', error);
    }
  };

  const fetchStops = async () => {
    try {
      const response = await axios.get('/api/stops');
      setStops(response.data.data);
    } catch (error) {
      console.error('Error fetching stops:', error);
    }
  };

  const searchBuses = async () => {
    if (!searchQuery.trim()) {
      fetchRoutes();
      return;
    }

    try {
      const response = await axios.get(`/api/routes/search/${searchQuery}`);
      setRoutes(response.data.data);
    } catch (error) {
      console.error('Error searching:', error);
    }
  };

  const handleStopClick = async (stop) => {
    try {
      const response = await axios.get(`/api/stops/${stop.id}`);
      setSelectedStop(response.data.data);
      setActiveTab('stops');
    } catch (error) {
      console.error('Error fetching stop details:', error);
    }
  };

  const getBusIcon = (status) => {
    const colors = {
      'on_break': '#3B82F6',
      'delayed': '#EF4444',
      'at_stop': '#FBBF24',
      'approaching': '#10B981',
      'on_route': '#6B7280'
    };

    return L.divIcon({
      html: `<div style="background: ${colors[status]}; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
      className: 'custom-bus-icon',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  const handleAiMessage = () => {
    if (!aiInput.trim()) return;

    const userMessage = { role: 'user', content: aiInput };
    setAiMessages([...aiMessages, userMessage]);

    // Simulate AI response
    setTimeout(() => {
      const response = generateAiResponse(aiInput);
      setAiMessages(prev => [...prev, { role: 'assistant', content: response }]);
    }, 1000);

    setAiInput('');
  };

  const generateAiResponse = (query) => {
    const q = query.toLowerCase();
    
    if (q.includes('ცენტრ') || q.includes('center')) {
      return 'ცენტრში მიდიან ავტობუსები: 1, 2, 4, 5. ყველაზე სწრაფი მარშრუტი არის ავტობუსი №2.';
    } else if (q.includes('უნივერსიტეტ') || q.includes('university')) {
      return 'უნივერსიტეტამდე მიდის ავტობუსი №2. მიმდინარე ლოკაციიდან სავალი დრო დაახლოებით 15 წუთია.';
    } else if (q.includes('როდის') || q.includes('when')) {
      return 'ავტობუსების ზუსტი მოსვლის დრო შეგიძლიათ ნახოთ რუკაზე ან გაჩერების სიაში.';
    } else {
      return 'შემიძლია დაგეხმაროთ ავტობუსების, მარშრუტების და გაჩერებების პოვნაში. რა გაინტერესებთ?';
    }
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className={`app ${darkMode ? 'dark' : ''}`}>
      <header className="header">
        <div className="header-content">
          <button className="menu-btn" onClick={() => setShowSidebar(!showSidebar)}>
            <Menu size={24} />
          </button>
          <h1><Bus size={24} /> ქუთაისის ტრანსპორტი</h1>
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="მარშრუტის ძიება..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchBuses()}
            />
          </div>
          <button className="menu-btn" onClick={toggleDarkMode}>
            {darkMode ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        </div>
      </header>

      <div className="main-container">
        {showSidebar && (
          <aside className="sidebar">
            <div className="tabs">
              <button 
                className={activeTab === 'map' ? 'active' : ''} 
                onClick={() => setActiveTab('map')}
              >
                <MapPin size={18} /> რუკა
              </button>
              <button 
                className={activeTab === 'routes' ? 'active' : ''} 
                onClick={() => setActiveTab('routes')}
              >
                <Bus size={18} /> მარშრუტები
              </button>
              <button 
                className={activeTab === 'stops' ? 'active' : ''} 
                onClick={() => setActiveTab('stops')}
              >
                <Clock size={18} /> გაჩერებები
              </button>
              <button 
                className={activeTab === 'ai' ? 'active' : ''} 
                onClick={() => setActiveTab('ai')}
              >
                <MessageCircle size={18} /> AI ასისტენტი
              </button>
            </div>

            <div className="tab-content">
              {activeTab === 'routes' && (
                <div className="routes-list">
                  <h3>ავტობუსის მარშრუტები</h3>
                  {routes.map(route => (
                    <div 
                      key={route.id} 
                      className="route-item"
                      onClick={() => setSelectedRoute(route)}
                    >
                      <div 
                        className="route-number" 
                        style={{ background: route.color }}
                      >
                        {route.number}
                      </div>
                      <div className="route-info">
                        <div className="route-name">{route.name}</div>
                        <div className="route-stops">{route.stops.length} გაჩერება</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'stops' && selectedStop && (
                <div className="stop-details">
                  <button className="close-btn" onClick={() => setSelectedStop(null)}>
                    <X size={20} />
                  </button>
                  <h3>{selectedStop.name}</h3>
                  <div className="incoming-buses">
                    <h4>მომავალი ავტობუსები</h4>
                    {selectedStop.incomingBuses && selectedStop.incomingBuses.length > 0 ? (
                      selectedStop.incomingBuses.map((bus, idx) => (
                        <div key={idx} className="incoming-bus">
                          <div className="bus-route-number">{bus.routeNumber}</div>
                          <div className="bus-eta">
                            <Clock size={16} />
                            {bus.eta} წუთში
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="no-buses">ახლა ავტობუსები არ მოდის</p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'ai' && (
                <div className="ai-chat">
                  <div className="ai-messages">
                    {aiMessages.length === 0 && (
                      <div className="ai-welcome">
                        <MessageCircle size={48} />
                        <p>გამარჯობა! შემიძლია დაგეხმაროთ ავტობუსების პოვნაში.</p>
                      </div>
                    )}
                    {aiMessages.map((msg, idx) => (
                      <div key={idx} className={`ai-message ${msg.role}`}>
                        {msg.content}
                      </div>
                    ))}
                  </div>
                  <div className="ai-input">
                    <input
                      type="text"
                      placeholder="კითხვა..."
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAiMessage()}
                    />
                    <button onClick={handleAiMessage}>გაგზავნა</button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        <main className="map-container">
          <MapContainer 
            center={KUTAISI_CENTER} 
            zoom={14} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />

            {/* Bus Markers */}
            {buses.map(bus => (
              <Marker
                key={bus.id}
                position={[bus.position.lat, bus.position.lng]}
                icon={getBusIcon(bus.status)}
              >
                <Popup>
                  <div className="bus-popup">
                    <h4>ავტობუსი #{bus.routeNumber}</h4>
                    <p>{bus.routeName}</p>
                    <p>მგზავრები: {bus.passengers}/{bus.capacity}</p>
                    <p>შემდეგ გაჩერებამდე: {bus.nextStopETA} წთ</p>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Stop Markers */}
            {stops.map(stop => (
              <CircleMarker
                key={stop.id}
                center={[stop.lat, stop.lng]}
                radius={6}
                fillColor="#fff"
                color="#333"
                weight={2}
                fillOpacity={1}
                eventHandlers={{
                  click: () => handleStopClick(stop)
                }}
              >
                <Popup>
                  <div className="stop-popup">
                    <h4>{stop.name}</h4>
                    <p>მარშრუტები: {stop.routes.join(', ')}</p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

            {/* Route Lines */}
            {selectedRoute && (
              <Polyline
                positions={selectedRoute.stops.map(s => [s.lat, s.lng])}
                color={selectedRoute.color}
                weight={4}
                opacity={0.7}
              />
            )}
          </MapContainer>

          {/* Legend */}
          <div className="map-legend">
            <h4>ავტობუსის სტატუსი</h4>
            <div className="legend-item">
              <span className="legend-color" style={{ background: '#10B981' }}></span>
              მოახლოვებს გაჩერებას
            </div>
            <div className="legend-item">
              <span className="legend-color" style={{ background: '#FBBF24' }}></span>
              გაჩერებაზე დგას
            </div>
            <div className="legend-item">
              <span className="legend-color" style={{ background: '#EF4444' }}></span>
              დაგვიანებული
            </div>
            <div className="legend-item">
              <span className="legend-color" style={{ background: '#3B82F6' }}></span>
              შესვენება
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
