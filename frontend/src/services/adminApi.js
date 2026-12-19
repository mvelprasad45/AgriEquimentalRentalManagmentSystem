/**
 * adminApi.js
 * Mock API service layer for the Agri Equipment Rental Management System (Admin).
 * All functions return Promises to mimic real async REST calls (e.g. Spring Boot backend).
 * Swap the mock implementations with `fetch` / `axios` calls when connecting to Spring Boot.
 */

// Simulated network latency (ms)
const DELAY = 140;
const delay = (ms = DELAY) => new Promise((res) => setTimeout(res, ms));

// -------------------- IN-MEMORY DUMMY DATABASE --------------------

let equipmentList = [
  {
    id: 'EQ-101',
    name: 'Tractor 1 (Mahindra 575 DI)',
    category: 'Tractor',
    type: 'heavy',
    status: 'Available',
    engineHours: 1240,
    serviceIntervalHours: 1500,
    ratePerAcre: 850,
    ratePerHour: 650,
    nextAvailableDate: '2026-12-19',
    revenueGenerated: 148500,
    utilizationPct: 88,
  },
  {
    id: 'EQ-102',
    name: 'Tractor 2 (John Deere 5310)',
    category: 'Tractor',
    type: 'heavy',
    status: 'Booked',
    engineHours: 1465,
    serviceIntervalHours: 1500,
    ratePerAcre: 950,
    ratePerHour: 720,
    nextAvailableDate: '2026-12-21',
    revenueGenerated: 132000,
    utilizationPct: 79,
  },
  {
    id: 'EQ-103',
    name: 'Tractor 3 (Swaraj 744 FE)',
    category: 'Tractor',
    type: 'heavy',
    status: 'Under Maintenance',
    engineHours: 1512,
    serviceIntervalHours: 1500,
    ratePerAcre: 800,
    ratePerHour: 600,
    nextAvailableDate: '2026-12-24',
    revenueGenerated: 96400,
    utilizationPct: 62,
  },
  {
    id: 'EQ-104',
    name: 'Combine Harvester (Kartar 4000)',
    category: 'Harvester',
    type: 'heavy',
    status: 'Booked',
    engineHours: 890,
    serviceIntervalHours: 1000,
    ratePerAcre: 1850,
    ratePerHour: 1600,
    nextAvailableDate: '2026-12-20',
    revenueGenerated: 194000,
    utilizationPct: 92,
  },
  {
    id: 'EQ-105',
    name: 'Seed Drill (Dasmesh 9-Tyne)',
    category: 'Seed Drill',
    type: 'heavy',
    status: 'Available',
    engineHours: 410,
    serviceIntervalHours: 600,
    ratePerAcre: 550,
    ratePerHour: 450,
    nextAvailableDate: '2026-12-19',
    revenueGenerated: 74200,
    utilizationPct: 71,
  },
  {
    id: 'EQ-106',
    name: 'Rotavator (Shaktiman 6ft)',
    category: 'Tillage',
    type: 'heavy',
    status: 'Available',
    engineHours: 530,
    serviceIntervalHours: 700,
    ratePerAcre: 700,
    ratePerHour: 550,
    nextAvailableDate: '2026-12-19',
    revenueGenerated: 58000,
    utilizationPct: 54,
  },
  {
    id: 'EQ-107',
    name: 'Mini Tractor (Kubota B2441)',
    category: 'Tractor',
    type: 'heavy',
    status: 'Available',
    engineHours: 210,
    serviceIntervalHours: 500,
    ratePerAcre: 650,
    ratePerHour: 500,
    nextAvailableDate: '2026-12-19',
    revenueGenerated: 29500,
    utilizationPct: 32,
  },
  // Small Tools
  {
    id: 'ST-201',
    name: 'Battery Knapsack Sprayer (16L)',
    category: 'Sprayer',
    type: 'small_tool',
    status: 'Available',
    dailyRent: 250,
    depositAmount: 1000,
    lateFeePerDay: 100,
    condition: 'Good',
    nextAvailableDate: '2026-12-19',
  },
  {
    id: 'ST-202',
    name: 'Honda WB30X Water Pump (3HP)',
    category: 'Water Pump',
    type: 'small_tool',
    status: 'Booked',
    dailyRent: 450,
    depositAmount: 2000,
    lateFeePerDay: 150,
    condition: 'Good',
    nextAvailableDate: '2026-12-21',
  },
  {
    id: 'ST-203',
    name: 'Power Weeder (5HP)',
    category: 'Weeder',
    type: 'small_tool',
    status: 'Available',
    dailyRent: 600,
    depositAmount: 2500,
    lateFeePerDay: 200,
    condition: 'Good',
    nextAvailableDate: '2026-12-19',
  },
];

let operatorsList = [
  {
    id: 'OP-01',
    name: 'Suresh Jadhav',
    phone: '+91 98230 11223',
    village: 'Khed',
    specialty: 'Tractor & Seed Drill',
    status: 'Active',
    currentJob: 'Ploughing @ Pimpalgaon (4.5 acres)',
    hoursWorkedToday: 6,
    maxDailyHours: 10,
    totalHoursMonth: 142,
    hourlyRate: 180,
    rating: 4.8,
    avatar: 'SJ',
  },
  {
    id: 'OP-02',
    name: 'Mahesh Shinde',
    phone: '+91 98231 44556',
    village: 'Baramati',
    specialty: 'Combine Harvester',
    status: 'Active',
    currentJob: 'Wheat Harvest @ Shirur (8 acres)',
    hoursWorkedToday: 8,
    maxDailyHours: 10,
    totalHoursMonth: 168,
    hourlyRate: 240,
    rating: 4.9,
    avatar: 'MS',
  },
  {
    id: 'OP-03',
    name: 'Ramesh Pawar',
    phone: '+91 97654 77889',
    village: 'Indapur',
    specialty: 'Tractor & Rotavator',
    status: 'Available',
    currentJob: 'Standby at Depot',
    hoursWorkedToday: 2,
    maxDailyHours: 10,
    totalHoursMonth: 118,
    hourlyRate: 175,
    rating: 4.6,
    avatar: 'RP',
  },
  {
    id: 'OP-04',
    name: 'Vikram Kale',
    phone: '+91 99220 33445',
    village: 'Daund',
    specialty: 'All Heavy Machines',
    status: 'Active',
    currentJob: 'Sowing @ Lasurne (6 acres)',
    hoursWorkedToday: 5,
    maxDailyHours: 10,
    totalHoursMonth: 134,
    hourlyRate: 200,
    rating: 4.7,
    avatar: 'VK',
  },
  {
    id: 'OP-05',
    name: 'Ganesh Bhosale',
    phone: '+91 98500 99001',
    village: 'Junnar',
    specialty: 'Tractor & Sprayer',
    status: 'Off Duty',
    currentJob: 'Rest Day',
    hoursWorkedToday: 0,
    maxDailyHours: 10,
    totalHoursMonth: 96,
    hourlyRate: 165,
    rating: 4.5,
    avatar: 'GB',
  },
];

let farmersList = [
  {
    id: 'FRM-01',
    name: 'balasaheb Deshmukh',
    phone: '+91 94220 12345',
    village: 'Pimpalgaon',
    landAcres: 12.5,
    cropType: 'Sugarcane & Wheat',
    language: 'Marathi',
    totalBookings: 9,
    totalSpent: 48600,
    history: [
      { bookingId: 'BK-2041', date: '2026-12-19', equipment: 'Tractor 2 (John Deere 5310)', acres: 4.5, amount: 4275 },
      { bookingId: 'BK-1988', date: '2026-11-28', equipment: 'Rotavator (Shaktiman 6ft)', acres: 6.0, amount: 4200 },
    ],
  },
  {
    id: 'FRM-02',
    name: 'Harishchandra Kulkarni',
    phone: '+91 98225 67890',
    village: 'Shirur',
    landAcres: 18.0,
    cropType: 'Wheat & Soybean',
    language: 'Marathi',
    totalBookings: 14,
    totalSpent: 86400,
    history: [
      { bookingId: 'BK-2042', date: '2026-12-19', equipment: 'Combine Harvester (Kartar 4000)', acres: 8.0, amount: 14800 },
    ],
  },
  {
    id: 'FRM-03',
    name: 'Rajendra Verma',
    phone: '+91 97660 22334',
    village: 'Lasurne',
    landAcres: 7.5,
    cropType: 'Onion & Maize',
    language: 'Hindi',
    totalBookings: 6,
    totalSpent: 24900,
    history: [
      { bookingId: 'BK-2043', date: '2026-12-20', equipment: 'Seed Drill (Dasmesh 9-Tyne)', acres: 5.0, amount: 2750 },
    ],
  },
  {
    id: 'FRM-04',
    name: 'Prakash Yadav',
    phone: '+91 99234 55667',
    village: 'Baramati',
    landAcres: 9.0,
    cropType: 'Cotton & Jowar',
    language: 'Hindi',
    totalBookings: 5,
    totalSpent: 19200,
    history: [
      { bookingId: 'BK-2039', date: '2026-12-18', equipment: 'Honda WB30X Water Pump (3HP)', acres: 3.0, amount: 1350 },
    ],
  },
  {
    id: 'FRM-05',
    name: 'Nitin Thorat',
    phone: '+91 98810 44112',
    village: 'Indapur',
    landAcres: 15.0,
    cropType: 'Pomegranate & Wheat',
    language: 'Marathi',
    totalBookings: 11,
    totalSpent: 54300,
    history: [
      { bookingId: 'BK-2044', date: '2026-12-21', equipment: 'Tractor 1 (Mahindra 575 DI)', acres: 7.0, amount: 5950 },
    ],
  },
];

let bookingsList = [
  {
    id: 'BK-2041',
    farmerId: 'FRM-01',
    farmerName: 'Balasaheb Deshmukh',
    village: 'Pimpalgaon',
    equipmentRequested: 'Tractor',
    assignedMachineId: 'EQ-102',
    assignedMachineName: 'Tractor 2 (John Deere 5310)',
    assignedOperatorId: 'OP-01',
    assignedOperatorName: 'Suresh Jadhav',
    date: '2026-12-19',
    acres: 4.5,
    amount: 4275,
    status: 'Active',
    period: 'Daily',
  },
  {
    id: 'BK-2042',
    farmerId: 'FRM-02',
    farmerName: 'Harishchandra Kulkarni',
    village: 'Shirur',
    equipmentRequested: 'Harvester',
    assignedMachineId: 'EQ-104',
    assignedMachineName: 'Combine Harvester (Kartar 4000)',
    assignedOperatorId: 'OP-02',
    assignedOperatorName: 'Mahesh Shinde',
    date: '2026-12-19',
    acres: 8.0,
    amount: 14800,
    status: 'Active',
    period: 'Daily',
  },
  {
    id: 'BK-2043',
    farmerId: 'FRM-03',
    farmerName: 'Rajendra Verma',
    village: 'Lasurne',
    equipmentRequested: 'Seed Drill',
    assignedMachineId: null,
    assignedMachineName: null,
    assignedOperatorId: null,
    assignedOperatorName: null,
    date: '2026-12-20',
    acres: 5.0,
    amount: 2750,
    status: 'Pending',
    period: 'Weekly',
  },
  {
    id: 'BK-2044',
    farmerId: 'FRM-05',
    farmerName: 'Nitin Thorat',
    village: 'Indapur',
    equipmentRequested: 'Tractor',
    assignedMachineId: null,
    assignedMachineName: null,
    assignedOperatorId: null,
    assignedOperatorName: null,
    date: '2026-12-21',
    acres: 7.0,
    amount: 5950,
    status: 'Pending',
    period: 'Weekly',
  },
  {
    id: 'BK-2039',
    farmerId: 'FRM-04',
    farmerName: 'Prakash Yadav',
    village: 'Baramati',
    equipmentRequested: 'Water Pump',
    assignedMachineId: 'ST-202',
    assignedMachineName: 'Honda WB30X Water Pump (3HP)',
    assignedOperatorId: null,
    assignedOperatorName: 'Self-operated',
    date: '2026-12-18',
    acres: 3.0,
    amount: 1350,
    status: 'Completed',
    period: 'Weekly',
  },
  {
    id: 'BK-2036',
    farmerId: 'FRM-02',
    farmerName: 'Harishchandra Kulkarni',
    village: 'Shirur',
    equipmentRequested: 'Tractor',
    assignedMachineId: 'EQ-101',
    assignedMachineName: 'Tractor 1 (Mahindra 575 DI)',
    assignedOperatorId: 'OP-04',
    assignedOperatorName: 'Vikram Kale',
    date: '2026-12-15',
    acres: 6.0,
    amount: 5100,
    status: 'Completed',
    period: 'Monthly',
  },
  {
    id: 'BK-2032',
    farmerId: 'FRM-03',
    farmerName: 'Rajendra Verma',
    village: 'Lasurne',
    equipmentRequested: 'Tractor',
    assignedMachineId: null,
    assignedMachineName: null,
    assignedOperatorId: null,
    assignedOperatorName: null,
    date: '2026-12-12',
    acres: 4.0,
    amount: 3400,
    status: 'Cancelled',
    period: 'Monthly',
  },
];

let paymentsList = [
  {
    id: 'PAY-501',
    bookingId: 'BK-2041',
    farmerName: 'Balasaheb Deshmukh',
    machineName: 'Tractor 2 (John Deere 5310)',
    type: 'heavy',
    date: '2026-12-19',
    engineHoursStart: 1460.0,
    engineHoursEnd: 1465.0,
    acres: 4.5,
    dieselCost: 1120,
    rentalAmount: 4275,
    totalAmount: 5395,
    paidAmount: 2500,
    status: 'Partial',
  },
  {
    id: 'PAY-502',
    bookingId: 'BK-2042',
    farmerName: 'Harishchandra Kulkarni',
    machineName: 'Combine Harvester (Kartar 4000)',
    type: 'heavy',
    date: '2026-12-19',
    engineHoursStart: 883.0,
    engineHoursEnd: 890.0,
    acres: 8.0,
    dieselCost: 3400,
    rentalAmount: 14800,
    totalAmount: 18200,
    paidAmount: 0,
    status: 'Pending',
  },
  {
    id: 'PAY-503',
    bookingId: 'BK-2039',
    farmerName: 'Prakash Yadav',
    machineName: 'Honda WB30X Water Pump (3HP)',
    type: 'small_tool',
    date: '2026-12-18',
    engineHoursStart: 0,
    engineHoursEnd: 0,
    acres: 3.0,
    dieselCost: 0,
    rentalAmount: 1350,
    totalAmount: 1350,
    paidAmount: 1350,
    depositPaid: 2000,
    lateFee: 150,
    damageFee: 0,
    status: 'Paid',
  },
  {
    id: 'PAY-504',
    bookingId: 'BK-2036',
    farmerName: 'Harishchandra Kulkarni',
    machineName: 'Tractor 1 (Mahindra 575 DI)',
    type: 'heavy',
    date: '2026-12-15',
    engineHoursStart: 1234.0,
    engineHoursEnd: 1240.0,
    acres: 6.0,
    dieselCost: 1650,
    rentalAmount: 5100,
    totalAmount: 6750,
    paidAmount: 6750,
    status: 'Paid',
  },
  {
    id: 'PAY-505',
    bookingId: 'BK-2030',
    farmerName: 'Nitin Thorat',
    machineName: 'Seed Drill (Dasmesh 9-Tyne)',
    type: 'heavy',
    date: '2026-12-10',
    engineHoursStart: 404.0,
    engineHoursEnd: 410.0,
    acres: 10.0,
    dieselCost: 980,
    rentalAmount: 5500,
    totalAmount: 6480,
    paidAmount: 0,
    status: 'Overdue',
  },
];

let maintenanceList = [
  {
    id: 'MNT-301',
    machineId: 'EQ-103',
    machineName: 'Tractor 3 (Swaraj 744 FE)',
    issue: 'Hydraulic pump pressure drop & 1500h overhaul',
    type: 'Breakdown',
    engineHours: 1512,
    dueAtHours: 1500,
    scheduledDate: '2026-12-19',
    estimatedCost: 14500,
    status: 'In Progress',
  },
  {
    id: 'MNT-302',
    machineId: 'EQ-102',
    machineName: 'Tractor 2 (John Deere 5310)',
    issue: 'Oil & air filter replacement due in 35 hrs',
    type: 'Scheduled Service',
    engineHours: 1465,
    dueAtHours: 1500,
    scheduledDate: '2026-12-23',
    estimatedCost: 4200,
    status: 'Due Soon',
  },
  {
    id: 'MNT-303',
    machineId: 'EQ-104',
    machineName: 'Combine Harvester (Kartar 4000)',
    issue: 'Cutter bar blade sharpening',
    type: 'Preventive',
    engineHours: 890,
    dueAtHours: 1000,
    scheduledDate: '2026-12-26',
    estimatedCost: 3500,
    status: 'Scheduled',
  },
  {
    id: 'MNT-304',
    machineId: 'EQ-101',
    machineName: 'Tractor 1 (Mahindra 575 DI)',
    issue: 'Coolant flush & clutch inspection',
    type: 'Routine',
    engineHours: 1240,
    dueAtHours: 1500,
    scheduledDate: '2026-12-11',
    estimatedCost: 2800,
    status: 'Completed',
  },
];

let inventoryList = [
  { id: 'INV-01', partName: 'Engine Oil Filter (Mahindra/Swaraj)', category: 'Filters', quantity: 4, minThreshold: 6, unitCost: 420, supplier: 'Pune Agro Spares' },
  { id: 'INV-02', partName: 'Hydraulic Oil (20L Drum)', category: 'Lubricants', quantity: 12, minThreshold: 5, unitCost: 3800, supplier: 'Castrol Agri Depot' },
  { id: 'INV-03', partName: 'Harvester Cutter Blades (Set of 10)', category: 'Harvester Parts', quantity: 2, minThreshold: 4, unitCost: 2600, supplier: 'Kartar Spares' },
  { id: 'INV-04', partName: 'Rotavator L-Type Blades', category: 'Tillage Parts', quantity: 36, minThreshold: 15, unitCost: 190, supplier: 'Shaktiman Hub' },
  { id: 'INV-05', partName: 'Fuel Injector Nozzle', category: 'Engine', quantity: 0, minThreshold: 3, unitCost: 1450, supplier: 'Bosch Diesel Care' },
  { id: 'INV-06', partName: 'Sprayer Brass Nozzle Kit', category: 'Small Tools', quantity: 18, minThreshold: 8, unitCost: 160, supplier: 'Kisan Tools Co.' },
];

let dieselLogs = [
  { id: 'DSL-901', date: '2026-12-19', machineId: 'EQ-104', machineName: 'Combine Harvester (Kartar 4000)', bookingId: 'BK-2042', liters: 38, pricePerLiter: 92, totalCost: 3496, operator: 'Mahesh Shinde' },
  { id: 'DSL-902', date: '2026-12-19', machineId: 'EQ-102', machineName: 'Tractor 2 (John Deere 5310)', bookingId: 'BK-2041', liters: 14, pricePerLiter: 92, totalCost: 1288, operator: 'Suresh Jadhav' },
  { id: 'DSL-903', date: '2026-12-18', machineId: 'EQ-101', machineName: 'Tractor 1 (Mahindra 575 DI)', bookingId: 'BK-2038', liters: 18, pricePerLiter: 92, totalCost: 1656, operator: 'Vikram Kale' },
  { id: 'DSL-904', date: '2026-12-15', machineId: 'EQ-101', machineName: 'Tractor 1 (Mahindra 575 DI)', bookingId: 'BK-2036', liters: 16, pricePerLiter: 91.5, totalCost: 1464, operator: 'Vikram Kale' },
  { id: 'DSL-905', date: '2026-12-10', machineId: 'EQ-105', machineName: 'Seed Drill (Dasmesh 9-Tyne)', bookingId: 'BK-2030', liters: 11, pricePerLiter: 91.5, totalCost: 1007, operator: 'Ramesh Pawar' },
];

const monthlyIncomeData = [
  { month: 'Jan', income: 62000, expenses: 28000 },
  { month: 'Feb', income: 74000, expenses: 31000 },
  { month: 'Mar', income: 91000, expenses: 35000 },
  { month: 'Apr', income: 68000, expenses: 29000 },
  { month: 'May', income: 54000, expenses: 24000 },
  { month: 'Jun', income: 118000, expenses: 42000 },
  { month: 'Jul', income: 132000, expenses: 47000 },
  { month: 'Aug', income: 96000, expenses: 38000 },
  { month: 'Sep', income: 105000, expenses: 40000 },
  { month: 'Oct', income: 148000, expenses: 51000 },
  { month: 'Nov', income: 164000, expenses: 56000 },
  { month: 'Dec', income: 152000, expenses: 49000 },
];

const yearlyIncomeData = [
  { month: '2021', income: 780000, expenses: 340000 },
  { month: '2022', income: 940000, expenses: 390000 },
  { month: '2023', income: 1120000, expenses: 430000 },
  { month: '2024', income: 1245000, expenses: 455000 },
  { month: '2025', income: 1310000, expenses: 468000 },
  { month: '2026', income: 1364000, expenses: 470000 },
];

// -------------------- ASYNC API FUNCTIONS --------------------

export async function getOverviewData() {
  await delay();
  const activeJobs = bookingsList.filter((b) => b.status === 'Active').length;
  const pendingPaymentsTotal = paymentsList
    .filter((p) => p.status !== 'Paid')
    .reduce((sum, p) => sum + (p.totalAmount - p.paidAmount), 0);

  const paidTotal = paymentsList.reduce((sum, p) => sum + p.paidAmount, 0);
  const pendingOnly = paymentsList
    .filter((p) => p.status === 'Pending' || p.status === 'Overdue')
    .reduce((sum, p) => sum + p.totalAmount, 0);
  const partialRemaining = paymentsList
    .filter((p) => p.status === 'Partial')
    .reduce((sum, p) => sum + (p.totalAmount - p.paidAmount), 0);

  return {
    stats: {
      todaysRevenue: 19075,
      todaysRevenueDelta: 12.4,
      totalBookings: bookingsList.length + 135,
      totalBookingsDelta: 8.2,
      activeJobs,
      activeJobsDelta: 15.0,
      pendingPayments: pendingPaymentsTotal,
      pendingPaymentsDelta: -4.6,
    },
    monthlyIncome: monthlyIncomeData,
    yearlyIncome: yearlyIncomeData,
    topMachines: [...equipmentList]
      .filter((e) => e.type === 'heavy')
      .sort((a, b) => b.revenueGenerated - a.revenueGenerated)
      .slice(0, 4),
    paymentOverview: {
      totalCollected: paidTotal,
      breakdown: [
        { name: 'Paid', value: paidTotal, color: '#E8613C' },
        { name: 'Pending', value: pendingOnly, color: '#F5B8A8' },
        { name: 'Partial', value: partialRemaining, color: '#F6D365' },
      ],
    },
    recentBookings: [...bookingsList],
    operatorsOnDuty: operatorsList.filter((op) => op.status !== 'Off Duty'),
  };
}

// Bookings
export async function getBookings() {
  await delay();
  return [...bookingsList];
}

export async function getAvailableMachinesForDate(date) {
  await delay(80);
  const busyMachineIds = bookingsList
    .filter((b) => b.date === date && (b.status === 'Active' || b.status === 'Approved') && b.assignedMachineId)
    .map((b) => b.assignedMachineId);

  return equipmentList.filter(
    (eq) =>
      eq.type === 'heavy' &&
      eq.status !== 'Under Maintenance' &&
      !busyMachineIds.includes(eq.id)
  );
}

export async function approveBooking(id) {
  await delay();
  bookingsList = bookingsList.map((b) =>
    b.id === id ? { ...b, status: b.assignedMachineId ? 'Active' : 'Approved' } : b
  );
  return bookingsList.find((b) => b.id === id);
}

export async function rejectBooking(id) {
  await delay();
  bookingsList = bookingsList.map((b) =>
    b.id === id ? { ...b, status: 'Cancelled' } : b
  );
  return bookingsList.find((b) => b.id === id);
}

export async function assignMachineAndOperator(bookingId, machineId, operatorId) {
  await delay();
  const machine = equipmentList.find((m) => m.id === machineId);
  const operator = operatorsList.find((o) => o.id === operatorId);
  if (!machine || !operator) throw new Error('Invalid machine or operator');

  bookingsList = bookingsList.map((b) =>
    b.id === bookingId
      ? {
          ...b,
          assignedMachineId: machine.id,
          assignedMachineName: machine.name,
          assignedOperatorId: operator.id,
          assignedOperatorName: operator.name,
          status: 'Active',
        }
      : b
  );

  equipmentList = equipmentList.map((m) =>
    m.id === machineId ? { ...m, status: 'Booked' } : m
  );

  return bookingsList.find((b) => b.id === bookingId);
}

// Equipment
export async function getEquipment() {
  await delay();
  return [...equipmentList];
}

export async function saveEquipment(item) {
  await delay();
  if (item.id) {
    equipmentList = equipmentList.map((eq) => (eq.id === item.id ? { ...eq, ...item } : eq));
    return item;
  }
  const newItem = {
    ...item,
    id: `${item.type === 'small_tool' ? 'ST' : 'EQ'}-${Math.floor(300 + Math.random() * 600)}`,
    revenueGenerated: 0,
    utilizationPct: 0,
  };
  equipmentList = [newItem, ...equipmentList];
  return newItem;
}

export async function deleteEquipment(id) {
  await delay();
  equipmentList = equipmentList.filter((eq) => eq.id !== id);
  return true;
}

// Scheduling
export async function getWeeklySchedule() {
  await delay();
  // Returns bookings + maintenance blocks mapped across 7 days
  return {
    days: ['2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25'],
    bookings: [...bookingsList],
    machines: equipmentList.filter((e) => e.type === 'heavy'),
    operators: [...operatorsList],
    maintenance: [...maintenanceList],
  };
}

// Operators
export async function getOperators() {
  await delay();
  return [...operatorsList];
}

export async function addOperator(op) {
  await delay();
  const initials = op.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  const newOp = {
    ...op,
    id: `OP-0${operatorsList.length + 1}`,
    hoursWorkedToday: 0,
    maxDailyHours: 10,
    totalHoursMonth: Number(op.totalHoursMonth || 0),
    hourlyRate: Number(op.hourlyRate),
    rating: 4.5,
    avatar: initials || 'OP',
    currentJob: 'Standby at Depot',
  };
  operatorsList = [newOp, ...operatorsList];
  return newOp;
}

// Farmers
export async function getFarmers() {
  await delay();
  return [...farmersList];
}

// Payments
export async function getPayments() {
  await delay();
  return [...paymentsList];
}

export async function markPaymentAsPaid(id) {
  await delay();
  paymentsList = paymentsList.map((p) =>
    p.id === id ? { ...p, paidAmount: p.totalAmount, status: 'Paid' } : p
  );
  return paymentsList.find((p) => p.id === id);
}

// Maintenance
export async function getMaintenance() {
  await delay();
  return [...maintenanceList];
}

export async function scheduleMaintenance(entry) {
  await delay();
  const machine = equipmentList.find((e) => e.id === entry.machineId);
  const newEntry = {
    id: `MNT-${Math.floor(305 + Math.random() * 500)}`,
    machineId: entry.machineId,
    machineName: machine ? machine.name : entry.machineName,
    issue: entry.issue,
    type: entry.type || 'Scheduled Service',
    engineHours: machine ? machine.engineHours : 0,
    dueAtHours: machine ? machine.serviceIntervalHours : 1500,
    scheduledDate: entry.scheduledDate,
    estimatedCost: Number(entry.estimatedCost || 0),
    status: 'Scheduled',
  };
  maintenanceList = [newEntry, ...maintenanceList];
  return newEntry;
}

// Inventory
export async function getInventory() {
  await delay();
  return [...inventoryList];
}

export async function addOrRestockInventory(item) {
  await delay();
  const existing = inventoryList.find((i) => i.id === item.id);
  if (existing) {
    inventoryList = inventoryList.map((i) =>
      i.id === item.id ? { ...i, quantity: i.quantity + Number(item.restockQty) } : i
    );
    return inventoryList.find((i) => i.id === item.id);
  }
  const newPart = {
    ...item,
    id: `INV-0${inventoryList.length + 1}`,
    quantity: Number(item.quantity),
    minThreshold: Number(item.minThreshold),
    unitCost: Number(item.unitCost),
  };
  inventoryList = [newPart, ...inventoryList];
  return newPart;
}

// Diesel
export async function getDieselLogs() {
  await delay();
  return [...dieselLogs];
}

export async function addDieselLog(entry) {
  await delay();
  const machine = equipmentList.find((e) => e.id === entry.machineId);
  const liters = Number(entry.liters);
  const pricePerLiter = Number(entry.pricePerLiter);
  const newLog = {
    id: `DSL-${Math.floor(906 + Math.random() * 90)}`,
    date: entry.date,
    machineId: entry.machineId,
    machineName: machine ? machine.name : entry.machineId,
    bookingId: entry.bookingId || 'Depot Refill',
    liters,
    pricePerLiter,
    totalCost: Math.round(liters * pricePerLiter),
    operator: entry.operator,
  };
  dieselLogs = [newLog, ...dieselLogs];
  return newLog;
}

// Analytics
export async function getAnalyticsData() {
  await delay();
  const heavyMachines = equipmentList.filter((e) => e.type === 'heavy');
  const sortedByRev = [...heavyMachines].sort((a, b) => b.revenueGenerated - a.revenueGenerated);
  const unusedOrLow = heavyMachines.filter((m) => m.utilizationPct < 60);

  const profitPerMachine = heavyMachines.map((m) => {
    const dieselCost = dieselLogs
      .filter((d) => d.machineId === m.id)
      .reduce((s, d) => s + d.totalCost, 0) * 4; // scaled monthly estimate
    const maintCost = maintenanceList
      .filter((mt) => mt.machineId === m.id)
      .reduce((s, mt) => s + mt.estimatedCost, 0);
    const expenses = dieselCost + maintCost + 8500;
    return {
      name: m.name.split(' (')[0],
      revenue: m.revenueGenerated,
      expenses,
      profit: Math.max(0, m.revenueGenerated - expenses),
    };
  });

  return {
    highestRevenueMachine: sortedByRev[0],
    mostUsedMachines: [...heavyMachines].sort((a, b) => b.utilizationPct - a.utilizationPct).slice(0, 3),
    unusedMachines: unusedOrLow,
    incomeVsExpenses: monthlyIncomeData,
    profitPerMachine,
    categorySplit: [
      { name: 'Tractors', value: 406400, color: '#E8613C' },
      { name: 'Harvesters', value: 194000, color: '#F5B8A8' },
      { name: 'Seed Drills', value: 74200, color: '#F6D365' },
      { name: 'Tillage & Tools', value: 68500, color: '#7CC6A4' },
    ],
  };
}
