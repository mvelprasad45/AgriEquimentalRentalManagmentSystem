const pause = () => new Promise((resolve) => setTimeout(resolve, 120));
const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

let profile = { id: 'F-1042', name: 'Ravi Patil', phone: '+91 98765 43210', village: 'Shirur', language: 'en' };
let lands = [
  { id: 'L-1', plotName: 'East Sugarcane Field', area: 3, crop: 'Sugarcane', notes: 'Black soil · drip irrigation' },
  { id: 'L-2', plotName: 'Wellside Plot', area: 2, crop: 'Sugarcane', notes: 'Loamy soil · well irrigation' },
];
let equipment = [
  { id: 'EQ-1', name: 'Mahindra 575 DI', type: 'Tractor', rate: 850, unit: 'hour', status: 'Available', nextAvailable: '', icon: 'tractor', description: 'Reliable 45 HP tractor for field preparation.' },
  { id: 'EQ-2', name: 'John Deere 5050D', type: 'Tractor', rate: 950, unit: 'hour', status: 'Booked', nextAvailable: '2026-12-22', icon: 'tractor', description: 'Powerful tractor with operator included.' },
  { id: 'EQ-3', name: 'Sonalika Seed Drill', type: 'Seed drill', rate: 700, unit: 'acre', status: 'Available', nextAvailable: '', icon: 'seed', description: 'Accurate seed placement with adjustable spacing.' },
  { id: 'EQ-4', name: 'New Holland Combine', type: 'Harvester', rate: 2_500, unit: 'acre', status: 'Booked', nextAvailable: '2026-12-24', icon: 'harvester', description: 'Efficient crop harvesting and threshing.' },
  { id: 'EQ-5', name: 'Battery Sprayer', type: 'Small tools', rate: 350, unit: 'day', status: 'Available', nextAvailable: '', icon: 'sprayer', description: 'Lightweight 16L battery-powered sprayer.' },
  { id: 'EQ-6', name: 'Portable Water Pump', type: 'Small tools', rate: 450, unit: 'day', status: 'Maintenance', nextAvailable: '2026-12-21', icon: 'pump', description: 'Portable pump for irrigation and drainage.' },
];
let bookings = [
  { id: 'BK-2048', equipmentId: 'EQ-1', equipment: 'Mahindra 575 DI', date: '2026-12-21', acres: 3, operator: 'Suresh K.', status: 'Approved', time: 'Morning · 8:00 AM', notes: 'Prepare east plot', land: 'East Sugarcane Field' },
  { id: 'BK-2047', equipmentId: 'EQ-3', equipment: 'Sonalika Seed Drill', date: '2026-12-18', acres: 2, operator: 'Not assigned', status: 'Pending', time: 'Afternoon · 1:00 PM', notes: '', land: 'Wellside Plot' },
  { id: 'BK-2039', equipmentId: 'EQ-2', equipment: 'John Deere 5050D', date: '2026-12-09', acres: 2, operator: 'Ramesh P.', status: 'Completed', time: 'Morning · 8:00 AM', notes: '', land: 'Wellside Plot' },
  { id: 'BK-2031', equipmentId: 'EQ-1', equipment: 'Mahindra 575 DI', date: '2026-12-02', acres: 3, operator: 'Suresh K.', status: 'Completed', time: 'Morning · 8:00 AM', notes: '', land: 'East Sugarcane Field' },
];
let bills = [
  { id: 'INV-0821', bookingId: 'BK-2039', equipment: 'John Deere 5050D', date: '2026-12-10', startHour: 328.4, endHour: 331.9, hours: 3.5, acres: 2, rate: 950, diesel: 400, total: 3_725, workConfirmed: true, status: 'Paid' },
  { id: 'INV-0814', bookingId: 'BK-2031', equipment: 'Mahindra 575 DI', date: '2026-12-03', startHour: 210.2, endHour: 214.2, hours: 4, acres: 3, rate: 850, diesel: 500, total: 3_900, workConfirmed: false, status: 'Pending' },
];
let rentals = [
  { id: 'TR-104', tool: 'Battery Sprayer', rentedDate: '2026-12-16', dueDate: '2026-12-20', deposit: 1_000, lateFeePerDay: 150, damage: 0, refund: 0, status: 'Rented' },
  { id: 'TR-098', tool: 'Portable Water Pump', rentedDate: '2026-11-28', dueDate: '2026-12-02', deposit: 1_500, lateFeePerDay: 200, damage: 100, refund: 1_400, status: 'Returned' },
];

export async function getProfile() { await pause(); return { ...profile }; }
export async function updateProfile(changes) { await pause(); profile = { ...profile, ...changes }; return { ...profile }; }
export async function getLands() { await pause(); return lands.map((land) => ({ ...land })); }
export async function saveLand(land) {
  await pause();
  if (land.id) lands = lands.map((entry) => entry.id === land.id ? { ...land } : entry);
  else lands = [...lands, { ...land, id: `L-${Date.now()}` }];
  return { ...land };
}
export async function deleteLand(id) { await pause(); lands = lands.filter((land) => land.id !== id); return true; }
export async function getEquipment() { await pause(); return equipment.map((item) => ({ ...item })); }
export async function getBookings() { await pause(); return bookings.map((booking) => ({ ...booking })); }
export async function createBooking(input) {
  await pause();
  const machine = equipment.find((item) => item.id === input.equipmentId);
  const land = lands.find((item) => item.id === input.landId);
  if (!machine || !land) throw new Error('Select valid equipment and land.');
  if (input.date < today()) throw new Error('Booking date cannot be in the past.');
  if (machine.status !== 'Available' && input.date < machine.nextAvailable) throw new Error('Equipment is unavailable on that date.');
  const booking = {
    id: `BK-${Date.now().toString().slice(-5)}`, equipmentId: machine.id, equipment: machine.name,
    date: input.date, acres: Number(land.area), operator: 'Not assigned', status: 'Pending',
    time: input.time, notes: input.notes, land: land.plotName,
  };
  bookings = [booking, ...bookings];
  return { ...booking };
}
export async function cancelBooking(id) {
  await pause();
  bookings = bookings.map((booking) => booking.id === id && booking.status === 'Pending' ? { ...booking, status: 'Cancelled' } : booking);
  return bookings.find((booking) => booking.id === id);
}
export async function getBills() { await pause(); return bills.map((bill) => ({ ...bill })); }
export async function confirmWorkDone(id) {
  await pause(); bills = bills.map((bill) => bill.id === id ? { ...bill, workConfirmed: true } : bill);
  return bills.find((bill) => bill.id === id);
}
export async function payBill(id, method = 'UPI') {
  await pause();
  bills = bills.map((bill) => bill.id === id ? { ...bill, status: 'Paid', paymentMethod: method, paidDate: new Date().toISOString().slice(0, 10) } : bill);
  return bills.find((bill) => bill.id === id);
}
export async function getToolRentals() { await pause(); return rentals.map((rental) => ({ ...rental })); }
export async function getPayments() {
  await pause();
  return bills.map((bill) => ({ id: `PAY-${bill.id.slice(-4)}`, billId: bill.id, date: bill.paidDate || bill.date, description: bill.equipment, amount: bill.total, status: bill.status, method: bill.paymentMethod || '—' }));
}
