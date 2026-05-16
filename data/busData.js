// Kutaisi city center coordinates
const KUTAISI_CENTER = { lat: 42.2679, lng: 42.7022 };

// Simulated bus routes with Georgian street names
const busRoutes = [
  {
    id: 1,
    number: "1",
    name: "ცენტრი - რუსთავი",
    color: "#FF6B6B",
    stops: [
      { id: 1, name: "თავისუფლების მოედანი", lat: 42.2679, lng: 42.7022 },
      { id: 2, name: "რუსთაველის ქუჩა", lat: 42.2689, lng: 42.7042 },
      { id: 3, name: "მესხეთის ქუჩა", lat: 42.2699, lng: 42.7062 },
      { id: 4, name: "შოთა რუსთაველის გამზირი", lat: 42.2709, lng: 42.7082 },
      { id: 5, name: "ავტოვაგზალი", lat: 42.2719, lng: 42.7102 },
      { id: 6, name: "რუსთავის უბანი", lat: 42.2729, lng: 42.7122 }
    ],
    streets: ["თავისუფლების მოედანი", "რუსთაველის ქუჩა", "მესხეთის ქუჩა", "შოთა რუსთაველის გამზირი"]
  },
  {
    id: 2,
    number: "2",
    name: "ცენტრი - უნივერსიტეტი",
    color: "#4ECDC4",
    stops: [
      { id: 7, name: "თავისუფლების მოედანი", lat: 42.2679, lng: 42.7022 },
      { id: 8, name: "წითელი ხიდი", lat: 42.2669, lng: 42.7012 },
      { id: 9, name: "თბილისის ქუჩა", lat: 42.2659, lng: 42.7002 },
      { id: 10, name: "აკაკი წერეთლის უნივერსიტეტი", lat: 42.2649, lng: 42.6992 }
    ],
    streets: ["თავისუფლების მოედანი", "წითელი ხიდის ქუჩა", "თბილისის ქუჩა", "უნივერსიტეტის ქუჩა"]
  },
  {
    id: 3,
    number: "3",
    name: "ავტოვაგზალი - გაგარინი",
    color: "#95E1D3",
    stops: [
      { id: 11, name: "ავტოვაგზალი", lat: 42.2719, lng: 42.7102 },
      { id: 12, name: "ცენტრალური ბაზარი", lat: 42.2709, lng: 42.7092 },
      { id: 13, name: "კოლხეთის ფონტანი", lat: 42.2699, lng: 42.7082 },
      { id: 14, name: "გაგარინის ქუჩა", lat: 42.2689, lng: 42.7072 },
      { id: 15, name: "გაგარინის უბანი", lat: 42.2679, lng: 42.7062 }
    ],
    streets: ["ავტოვაგზლის ქუჩა", "ბაზრის ქუჩა", "გაგარინის ქუჩა"]
  },
  {
    id: 4,
    number: "4",
    name: "ცენტრი - ვარცხე",
    color: "#F38181",
    stops: [
      { id: 16, name: "თავისუფლების მოედანი", lat: 42.2679, lng: 42.7022 },
      { id: 17, name: "დავით აღმაშენებლის ხეივანი", lat: 42.2689, lng: 42.7032 },
      { id: 18, name: "ბაგრატის ტაძარი", lat: 42.2699, lng: 42.7042 },
      { id: 19, name: "ვარცხე", lat: 42.2709, lng: 42.7052 }
    ],
    streets: ["თავისუფლების მოედანი", "დავით აღმაშენებლის ხეივანი", "ვარცხის ქუჩა"]
  },
  {
    id: 5,
    number: "5",
    name: "რკინიგზის სადგური - წყალტუბო",
    color: "#AA96DA",
    stops: [
      { id: 20, name: "რკინიგზის სადგური", lat: 42.2659, lng: 42.7042 },
      { id: 21, name: "პუშკინის ქუჩა", lat: 42.2669, lng: 42.7052 },
      { id: 22, name: "თავისუფლების მოედანი", lat: 42.2679, lng: 42.7022 },
      { id: 23, name: "წყალტუბოს გზატკეცილი", lat: 42.2689, lng: 42.7002 }
    ],
    streets: ["რკინიგზის ქუჩა", "პუშკინის ქუჩა", "წყალტუბოს გზატკეცილი"]
  }
];

// Bus status types
const BUS_STATUS = {
  ON_ROUTE: 'on_route',
  ON_BREAK: 'on_break',
  DELAYED: 'delayed',
  AT_STOP: 'at_stop',
  APPROACHING: 'approaching'
};

// Get status color
function getStatusColor(status) {
  switch (status) {
    case BUS_STATUS.ON_BREAK:
      return '#3B82F6'; // Blue
    case BUS_STATUS.DELAYED:
      return '#EF4444'; // Red
    case BUS_STATUS.AT_STOP:
      return '#FBBF24'; // Yellow
    case BUS_STATUS.APPROACHING:
      return '#10B981'; // Green
    default:
      return '#6B7280'; // Gray
  }
}

module.exports = {
  busRoutes,
  BUS_STATUS,
  getStatusColor,
  KUTAISI_CENTER
};
