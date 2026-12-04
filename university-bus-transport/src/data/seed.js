import { addYears } from '../utils/helpers.js';

// All people, numbers and records below are FICTIONAL sample data for demonstration.
// Expiry dates are absolute so the demo shows a mix of Valid / Expiring Soon / Expired
// around October 2026.

const drivers = [
  { id: 'DRV-001', name: 'Ramesh Singh', phone: '9876543210', licenceNo: 'UK0720180012345', licenceExpiry: '2028-04-12', joiningDate: '2019-07-01', duty: 'On Duty', status: 'Active' },
  { id: 'DRV-002', name: 'Suresh Rawat', phone: '9876501234', licenceNo: 'UK0720190023456', licenceExpiry: '2027-09-30', joiningDate: '2019-08-12', duty: 'On Duty', status: 'Active' },
  { id: 'DRV-003', name: 'Mahesh Negi', phone: '9810234567', licenceNo: 'UK0720170034567', licenceExpiry: '2026-11-02', joiningDate: '2020-01-06', duty: 'On Duty', status: 'Active' },
  { id: 'DRV-004', name: 'Dinesh Bisht', phone: '9897345678', licenceNo: 'UK0720200045678', licenceExpiry: '2029-01-15', joiningDate: '2020-06-15', duty: 'Off Duty', status: 'Active' },
  { id: 'DRV-005', name: 'Anil Panwar', phone: '9456456789', licenceNo: 'UK0720160056789', licenceExpiry: '2026-09-20', joiningDate: '2018-03-20', duty: 'Off Duty', status: 'Active' },
  { id: 'DRV-006', name: 'Vikram Chauhan', phone: '9412567890', licenceNo: 'UK0720210067890', licenceExpiry: '2028-07-07', joiningDate: '2021-02-01', duty: 'On Duty', status: 'Active' },
  { id: 'DRV-007', name: 'Rajesh Kumar', phone: '9719678901', licenceNo: 'UK0720190078901', licenceExpiry: '2027-12-01', joiningDate: '2021-09-13', duty: 'Off Duty', status: 'Active' },
  { id: 'DRV-008', name: 'Pradeep Joshi', phone: '9690789012', licenceNo: 'UK0720150089012', licenceExpiry: '2026-10-30', joiningDate: '2017-11-27', duty: 'Off Duty', status: 'Active' },
  { id: 'DRV-009', name: 'Manoj Thapa', phone: '9760890123', licenceNo: 'UK0720220090123', licenceExpiry: '2030-03-03', joiningDate: '2022-04-04', duty: 'Off Duty', status: 'Active' },
  { id: 'DRV-010', name: 'Sandeep Rana', phone: '9837901234', licenceNo: 'UK0720230101234', licenceExpiry: '2028-11-19', joiningDate: '2023-01-16', duty: 'Off Duty', status: 'Active' },
  { id: 'DRV-011', name: 'Harish Bhatt', phone: '9927012345', licenceNo: 'UK0720200112345', licenceExpiry: '2027-06-25', joiningDate: '2023-08-21', duty: 'Off Duty', status: 'Active' },
  { id: 'DRV-012', name: 'Naveen Gusain', phone: '9758123456', licenceNo: 'UK0720180123456', licenceExpiry: '2026-12-10', joiningDate: '2019-10-07', duty: 'Off Duty', status: 'Inactive' },
];

const routes = [
  { id: 'RT-01', name: 'Route 1 – Prem Nagar', start: 'University Main Gate', destination: 'Prem Nagar', stops: ['Library', 'City Center'], departureTime: '08:00', status: 'Active' },
  { id: 'RT-02', name: 'Route 2 – Haridwar Bypass', start: 'University', destination: 'Haridwar Bypass', stops: ['Paltan Bazar', 'Jolly Grant'], departureTime: '08:15', status: 'Active' },
  { id: 'RT-03', name: 'Route 3 – IT Park', start: 'University', destination: 'IT Park', stops: ['Turner Road', 'Doon IT Park'], departureTime: '08:30', status: 'Active' },
  { id: 'RT-04', name: 'Route 4 – Ballupur Chowk', start: 'University', destination: 'Ballupur Chowk', stops: ['Raipur', 'Ajabpur Kalan'], departureTime: '08:45', status: 'Active' },
  { id: 'RT-05', name: 'Route 5 – ISBT', start: 'University Main Gate', destination: 'ISBT Dehradun', stops: ['Clock Tower', 'Ashley Hall'], departureTime: '07:45', status: 'Active' },
  { id: 'RT-06', name: 'Route 6 – Rishikesh', start: 'University', destination: 'Rishikesh', stops: ['Doiwala', 'Virbhadra'], departureTime: '07:30', status: 'Active' },
  { id: 'RT-07', name: 'Route 7 – Vikasnagar', start: 'University', destination: 'Vikasnagar', stops: ['Selaqui', 'Herbertpur'], departureTime: '07:15', status: 'Inactive' },
  { id: 'RT-08', name: 'Route 8 – Mussoorie Road', start: 'University Main Gate', destination: 'Dilaram Chowk', stops: ['Rajpur Road', 'Jakhan'], departureTime: '08:20', status: 'Active' },
];

const buses = [
  { id: 'BUS-001', busNumber: 'UK07PA1234', registrationNumber: 'DBUU-REG-2021-001', model: 'Tata Starbus', capacity: 52, driverId: 'DRV-001', routeId: 'RT-01', status: 'On Route', registrationDate: '2021-06-14', insuranceExpiry: '2027-03-10' },
  { id: 'BUS-002', busNumber: 'UK07PA5678', registrationNumber: 'DBUU-REG-2021-002', model: 'Ashok Leyland Lynx', capacity: 48, driverId: 'DRV-002', routeId: 'RT-02', status: 'On Route', registrationDate: '2021-08-02', insuranceExpiry: '2026-10-28' },
  { id: 'BUS-003', busNumber: 'UK07PA9012', registrationNumber: 'DBUU-REG-2022-003', model: 'Eicher Skyline Pro', capacity: 40, driverId: 'DRV-003', routeId: 'RT-03', status: 'On Route', registrationDate: '2022-01-20', insuranceExpiry: '2027-01-18' },
  { id: 'BUS-004', busNumber: 'UK07PA3456', registrationNumber: 'DBUU-REG-2022-004', model: 'Tata Starbus Ultra', capacity: 52, driverId: 'DRV-004', routeId: 'RT-04', status: 'Active', registrationDate: '2022-04-11', insuranceExpiry: '2026-11-05' },
  { id: 'BUS-005', busNumber: 'UK07PA1122', registrationNumber: 'DBUU-REG-2022-005', model: 'Force Traveller', capacity: 26, driverId: 'DRV-005', routeId: 'RT-05', status: 'Active', registrationDate: '2022-07-25', insuranceExpiry: '2027-05-22' },
  { id: 'BUS-006', busNumber: 'UK07PB2201', registrationNumber: 'DBUU-REG-2023-006', model: 'Mahindra Cruzio', capacity: 32, driverId: 'DRV-006', routeId: 'RT-06', status: 'On Route', registrationDate: '2023-02-09', insuranceExpiry: '2027-02-14' },
  { id: 'BUS-007', busNumber: 'UK07PB3302', registrationNumber: 'DBUU-REG-2023-007', model: 'Eicher Skyline', capacity: 44, driverId: 'DRV-007', routeId: 'RT-08', status: 'Active', registrationDate: '2023-05-30', insuranceExpiry: '2026-09-30' },
  { id: 'BUS-008', busNumber: 'UK07PB4410', registrationNumber: 'DBUU-REG-2020-008', model: 'Ashok Leyland Viking', capacity: 56, driverId: 'DRV-008', routeId: 'RT-07', status: 'Maintenance', registrationDate: '2020-11-17', insuranceExpiry: '2026-12-20' },
  { id: 'BUS-009', busNumber: 'UK07PC5521', registrationNumber: 'DBUU-REG-2023-009', model: 'Tata Starbus', capacity: 52, driverId: 'DRV-009', routeId: '', status: 'Active', registrationDate: '2023-09-12', insuranceExpiry: '2027-08-01' },
  { id: 'BUS-010', busNumber: 'UK07PC6632', registrationNumber: 'DBUU-REG-2024-010', model: 'Eicher Skyline Pro', capacity: 40, driverId: 'DRV-010', routeId: '', status: 'Inactive', registrationDate: '2024-01-08', insuranceExpiry: '2027-01-07' },
  { id: 'BUS-011', busNumber: 'UK07PC7743', registrationNumber: 'DBUU-REG-2024-011', model: 'Force Traveller', capacity: 26, driverId: 'DRV-011', routeId: '', status: 'Active', registrationDate: '2024-03-19', insuranceExpiry: '2027-03-18' },
  { id: 'BUS-012', busNumber: 'UK07PD8854', registrationNumber: 'DBUU-REG-2019-012', model: 'Ashok Leyland Lynx', capacity: 48, driverId: '', routeId: '', status: 'Maintenance', registrationDate: '2019-10-04', insuranceExpiry: '2026-08-25' },
  { id: 'BUS-013', busNumber: 'UK07PD9965', registrationNumber: 'DBUU-REG-2024-013', model: 'Mahindra Cruzio', capacity: 32, driverId: '', routeId: '', status: 'Inactive', registrationDate: '2024-08-27', insuranceExpiry: '2027-08-26' },
  { id: 'BUS-014', busNumber: 'UK07PE1076', registrationNumber: 'DBUU-REG-2025-014', model: 'Tata Starbus Ultra', capacity: 52, driverId: '', routeId: '', status: 'Active', registrationDate: '2025-02-14', insuranceExpiry: '2027-02-13' },
];

// [PUC expiry, Permit expiry, Fitness expiry] per bus
const expiries = {
  'BUS-001': ['2027-02-20', '2028-06-13', '2027-06-13'],
  'BUS-002': ['2026-10-24', '2028-08-01', '2027-08-01'],
  'BUS-003': ['2027-01-09', '2027-01-19', '2027-01-19'],
  'BUS-004': ['2026-09-12', '2027-04-10', '2026-11-10'],
  'BUS-005': ['2027-07-24', '2027-07-24', '2028-07-24'],
  'BUS-006': ['2027-02-08', '2028-02-08', '2027-02-08'],
  'BUS-007': ['2027-05-29', '2028-05-29', '2027-05-29'],
  'BUS-008': ['2026-11-12', '2026-08-16', '2026-10-27'],
  'BUS-009': ['2027-03-11', '2028-09-11', '2027-09-11'],
  'BUS-010': ['2027-01-07', '2029-01-07', '2027-01-07'],
  'BUS-011': ['2027-03-18', '2029-03-18', '2028-03-18'],
  'BUS-012': ['2026-07-30', '2026-10-03', '2026-10-20'],
  'BUS-013': ['2027-08-26', '2029-08-26', '2028-08-26'],
  'BUS-014': ['2027-02-13', '2030-02-13', '2028-02-13'],
};

function buildDocuments() {
  const docs = [];
  let n = 0;
  const push = (entityType, entityId, type, docNumber, issuedBy, issueDate, expiryDate) =>
    docs.push({
      id: `DOC-${String(++n).padStart(3, '0')}`,
      entityType,
      entityId,
      type,
      docNumber,
      issuedBy,
      issueDate,
      expiryDate,
      notes: '',
      file: null, // no file uploaded for sample records
    });

  buses.forEach((b, i) => {
    const [puc, permit, fitness] = expiries[b.id];
    const yr = b.registrationDate.slice(0, 4);
    push('Bus', b.id, 'RC', `RC/UK07/${yr}/${4100 + i * 37}`, 'RTO Dehradun', b.registrationDate, addYears(b.registrationDate, 15));
    push('Bus', b.id, 'Insurance', `POL-2026-${730000 + i * 1171}`, 'New India Assurance', addYears(b.insuranceExpiry, -1), b.insuranceExpiry);
    push('Bus', b.id, 'PUC', `PUC-${b.busNumber.slice(-4)}-${210 + i}`, 'Authorised PUC Centre, Dehradun', addYears(puc, -1), puc);
    push('Bus', b.id, 'Permit', `PRM/UK/${yr}/${880 + i * 13}`, 'Regional Transport Authority', addYears(permit, -5), permit);
    push('Bus', b.id, 'Fitness Certificate', `FIT/UK07/${yr}/${150 + i * 9}`, 'RTO Dehradun', addYears(fitness, -2), fitness);
  });

  drivers.forEach((d) =>
    push('Driver', d.id, 'Driving Licence', d.licenceNo, 'RTO Dehradun', addYears(d.licenceExpiry, -5), d.licenceExpiry)
  );
  return docs;
}

export function seedData() {
  const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
  return {
    buses: buses.map((b) => ({ ...b })),
    drivers: drivers.map((d) => ({ ...d })),
    routes: routes.map((r) => ({ ...r, stops: [...r.stops] })),
    documents: buildDocuments(),
    activity: [
      { id: 'a1', kind: 'alert', text: 'Insurance for UK07PB3302 has expired', time: ago(25) },
      { id: 'a2', kind: 'trip', text: 'Bus UK07PA1234 departed on Route 1 – Prem Nagar', time: ago(70) },
      { id: 'a3', kind: 'driver', text: 'Driver Ramesh Singh marked On Duty', time: ago(95) },
      { id: 'a4', kind: 'document', text: 'PUC certificate for UK07PA5678 expires in 9 days', time: ago(180) },
      { id: 'a5', kind: 'bus', text: 'Bus UK07PE1076 registered', time: ago(60 * 26) },
      { id: 'a6', kind: 'route', text: 'Route 7 – Vikasnagar set to Inactive', time: ago(60 * 40) },
      { id: 'a7', kind: 'driver', text: 'Driver Harish Bhatt added', time: ago(60 * 72) },
    ],
  };
}
