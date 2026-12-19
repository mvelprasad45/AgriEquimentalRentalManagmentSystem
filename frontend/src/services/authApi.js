const SESSION_KEY = 'agrirent-session';
const pause = () => new Promise((resolve) => setTimeout(resolve, 450));

const users = [
  { id: 'F-1042', phone: '9876543210', password: 'farmer123', name: 'Ravi Patil', village: 'Shirur', role: 'farmer' },
  { id: 'A-001', email: 'admin@agrirent.com', password: 'admin123', name: 'Manager', role: 'admin' },
  { id: 'O-001', phone: '9123456780', password: 'operator123', name: 'Kumar', role: 'operator' },
];

function readSession() {
  try {
    const stored = window.localStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    const user = JSON.parse(stored);
    if (
      !user
      || typeof user !== 'object'
      || !['farmer', 'admin', 'operator'].includes(user.role)
      || typeof user.name !== 'string'
    ) return null;
    return user;
  } catch (error) {
    console.warn('Could not read the saved AgriRent session.', error);
    return null;
  }
}

function saveSession(user) {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch (error) {
    console.warn('Could not persist the AgriRent session in this browser.', error);
  }
}

function clearSession() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.warn('Could not clear the saved AgriRent session.', error);
  }
}

function publicUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

export async function loginUser(identifier, password, role) {
  await pause();
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const user = users.find((candidate) => {
    const matchesIdentifier = candidate.email
      ? candidate.email.toLowerCase() === normalizedIdentifier
      : candidate.phone === normalizedIdentifier.replace(/\D/g, '').slice(-10);
    return candidate.role === role
      && matchesIdentifier
      && candidate.password === password;
  });

  if (!user) throw new Error('Invalid credentials for this role');

  const safeUser = publicUser(user);
  saveSession(safeUser);
  return safeUser;
}

export async function registerFarmer(data) {
  await pause();
  const phone = data.phone.replace(/\D/g, '').slice(-10);
  if (users.some((user) => user.phone === phone)) {
    throw new Error('An account with this phone number already exists.');
  }

  const user = {
    ...data,
    id: `F-${Date.now()}`,
    phone,
    role: 'farmer',
  };
  users.push(user);
  const safeUser = publicUser(user);
  saveSession(safeUser);
  return safeUser;
}

export async function getCurrentUser() {
  await pause();
  return readSession();
}

export async function logoutUser() {
  await pause();
  clearSession();
}
