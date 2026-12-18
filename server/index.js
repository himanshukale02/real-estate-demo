import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ALL_AMENITIES, ensureDb, hashPass, readDb, writeDb } from './data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;
const TOKEN_SECRET = process.env.SESSION_SECRET || 'haven-demo-session-secret';

ensureDb();

app.use(express.json({ limit: '4mb' }));

function createSessionToken(userId) {
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `${userId}.${nonce}`;
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyStatelessToken(token) {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [userId, nonce, sig] = parts;
  const expected = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${userId}.${nonce}`)
    .digest('hex');
  if (sig.length !== expected.length) return null;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? userId : null;
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

function getAuthUser(req, db) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  if (!token) return null;
  const userId = db.sessions?.[token] || verifyStatelessToken(token);
  if (!userId) return null;
  return db.users.find((u) => u.id === userId) || null;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/meta', (_req, res) => {
  const db = readDb();
  const locations = Array.from(new Set(db.properties.map((p) => p.location))).sort();
  const cities = Array.from(new Set(db.properties.map((p) => p.city))).sort();
  const bhkOptions = ['1 BHK', '2 BHK', '3 BHK', 'Studio', 'Penthouse'];
  res.json({
    locations,
    cities,
    bhkOptions,
    amenities: ALL_AMENITIES,
  });
});

app.get('/api/properties', (req, res) => {
  const db = readDb();
  const {
    search = '',
    location = '',
    city = '',
    bhk = '',
    amenities = '',
    minPrice = '',
    maxPrice = '',
    furnishing = '',
    sort = 'featured',
  } = req.query;

  let list = [...db.properties];

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  if (location && location !== 'All') {
    const locs = location.split(',').map((s) => s.trim().toLowerCase());
    list = list.filter((p) => locs.includes(p.location.toLowerCase()));
  }

  if (city && city !== 'All') {
    list = list.filter((p) => p.city.toLowerCase() === city.trim().toLowerCase());
  }

  if (bhk) {
    const bhks = bhk.split(',').map((s) => s.trim().toLowerCase());
    list = list.filter((p) => bhks.includes(p.bhk.toLowerCase()));
  }

  if (amenities) {
    const reqAmenities = amenities
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (reqAmenities.length > 0) {
      list = list.filter((p) => {
        const propAmenities = (p.amenities || []).map((a) => a.toLowerCase());
        return reqAmenities.every((reqA) => propAmenities.includes(reqA));
      });
    }
  }

  if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    list = list.filter((p) => p.price >= Number(minPrice));
  }

  if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    list = list.filter((p) => p.price <= Number(maxPrice));
  }

  if (furnishing && furnishing !== 'All') {
    list = list.filter((p) => p.furnishing.toLowerCase() === furnishing.toLowerCase());
  }

  switch (sort) {
    case 'price-asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'area-desc':
      list.sort((a, b) => b.areaSqFt - a.areaSqFt);
      break;
    case 'newest':
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    default:
      list.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      break;
  }

  res.json({ properties: list, total: db.properties.length });
});

app.post('/api/properties', (req, res) => {
  const db = readDb();
  const user = getAuthUser(req, db);
  if (!user || user.role !== 'owner') {
    return res.status(403).json({ error: 'Only the developer can add flats for sale.' });
  }

  const {
    title,
    location,
    city,
    address,
    bhk,
    price,
    areaSqFt,
    floor,
    facing,
    furnishing,
    possession,
    featured,
    amenities,
    image,
    images,
    description,
  } = req.body || {};

  if (!title?.trim() || !location?.trim() || !city?.trim() || !bhk?.trim() || !price || !areaSqFt) {
    return res.status(400).json({
      error: 'Title, location, city, configuration (BHK), price, and area are required.',
    });
  }

  const numPrice = Number(price);
  const numArea = Number(areaSqFt);
  if (Number.isNaN(numPrice) || numPrice <= 0 || Number.isNaN(numArea) || numArea <= 0) {
    return res.status(400).json({ error: 'Price and area must be positive numbers.' });
  }

  const normalizedImages = Array.isArray(images)
    ? images.map((img) => String(img || '').trim()).filter(Boolean).slice(0, 6)
    : [];
  const primaryImage = image?.trim() || normalizedImages[0] || '/images/flat-bandra-2bhk.jpg';
  const finalImages = normalizedImages.length > 0 ? normalizedImages : [primaryImage];

  const newProperty = {
    id: `prop-${crypto.randomUUID().slice(0, 8)}`,
    title: title.trim(),
    location: location.trim(),
    city: city.trim(),
    address: (address || `${location.trim()}, ${city.trim()}`).trim(),
    bhk: bhk.trim(),
    price: numPrice,
    areaSqFt: numArea,
    floor: (floor || 'Middle Floor').trim(),
    facing: (facing || 'East').trim(),
    furnishing: furnishing || 'Semi-Furnished',
    possession: possession || 'Ready to Move',
    featured: Boolean(featured),
    status: 'Available',
    amenities: Array.isArray(amenities) ? amenities : [],
    image: primaryImage,
    images: finalImages,
    description:
      description?.trim() ||
      `Well-ventilated ${bhk.trim()} flat situated in ${location.trim()}, ${city.trim()} with modern finishes and curated amenities.`,
    ownerId: user.id,
    ownerName: user.company || user.name,
    createdAt: new Date().toISOString(),
  };

  db.properties.unshift(newProperty);
  writeDb(db);
  res.status(201).json({ property: newProperty });
});

app.patch('/api/properties/:id', (req, res) => {
  const db = readDb();
  const user = getAuthUser(req, db);
  if (!user || user.role !== 'owner') {
    return res.status(403).json({ error: 'Developer authorization required.' });
  }

  const idx = db.properties.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Property not found.' });
  }

  const allowedFields = [
    'title',
    'location',
    'city',
    'address',
    'bhk',
    'price',
    'areaSqFt',
    'floor',
    'facing',
    'furnishing',
    'possession',
    'featured',
    'status',
    'amenities',
    'image',
    'images',
    'description',
  ];

  const updated = { ...db.properties[idx] };
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updated[field] =
        field === 'price' || field === 'areaSqFt' ? Number(req.body[field]) : req.body[field];
    }
  }

  db.properties[idx] = updated;
  writeDb(db);
  res.json({ property: updated });
});

app.delete('/api/properties/:id', (req, res) => {
  const db = readDb();
  const user = getAuthUser(req, db);
  if (!user || user.role !== 'owner') {
    return res.status(403).json({ error: 'Developer authorization required.' });
  }

  const before = db.properties.length;
  db.properties = db.properties.filter((p) => p.id !== req.params.id);
  if (db.properties.length === before) {
    return res.status(404).json({ error: 'Property not found.' });
  }

  for (const u of db.users) {
    if (Array.isArray(u.wishlist)) {
      u.wishlist = u.wishlist.filter((pid) => pid !== req.params.id);
    }
  }
  db.visits = db.visits.filter((v) => v.propertyId !== req.params.id);
  writeDb(db);
  res.json({ ok: true });
});

app.post('/api/auth/register', (req, res) => {
  const db = readDb();
  const { name, email, phone, password } = req.body || {};

  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    name: name.trim(),
    email: normalizedEmail,
    phone: (phone || '').trim(),
    role: 'customer',
    passwordHash: hashPass(password),
    wishlist: [],
  };

  db.users.push(newUser);
  const token = createSessionToken(newUser.id);
  db.sessions[token] = newUser.id;
  writeDb(db);

  res.status(201).json({ token, user: sanitizeUser(newUser) });
});

app.post('/api/auth/login', (req, res) => {
  const db = readDb();
  const { email, password } = req.body || {};

  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user || user.passwordHash !== hashPass(password)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = createSessionToken(user.id);
  db.sessions[token] = user.id;
  writeDb(db);

  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  const db = readDb();
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  if (token && db.sessions[token]) {
    delete db.sessions[token];
    writeDb(db);
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const db = readDb();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated.' });
  }
  res.json({ user: sanitizeUser(user) });
});

app.post('/api/wishlist/toggle', (req, res) => {
  const db = readDb();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ error: 'Please sign in to save flats to your wishlist.' });
  }

  const { propertyId } = req.body || {};
  if (!propertyId || !db.properties.some((p) => p.id === propertyId)) {
    return res.status(404).json({ error: 'Property not found.' });
  }

  user.wishlist = Array.isArray(user.wishlist) ? user.wishlist : [];
  const exists = user.wishlist.includes(propertyId);
  if (exists) {
    user.wishlist = user.wishlist.filter((id) => id !== propertyId);
  } else {
    user.wishlist.push(propertyId);
  }

  writeDb(db);
  res.json({ wishlist: user.wishlist, added: !exists });
});

app.post('/api/wishlist/sync', (req, res) => {
  const db = readDb();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated.' });
  }
  const { propertyIds } = req.body || {};
  if (Array.isArray(propertyIds)) {
    const validIds = new Set(db.properties.map((p) => p.id));
    const merged = new Set([...(user.wishlist || []), ...propertyIds.filter((id) => validIds.has(id))]);
    user.wishlist = Array.from(merged);
    writeDb(db);
  }
  res.json({ wishlist: user.wishlist || [] });
});

app.get('/api/visits', (req, res) => {
  const db = readDb();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ error: 'Please sign in to view visit requests.' });
  }

  const propMap = new Map(db.properties.map((p) => [p.id, p]));
  let visits = db.visits;
  if (user.role !== 'owner') {
    visits = visits.filter((v) => v.customerId === user.id);
  }

  const enriched = visits
    .map((v) => ({
      ...v,
      property: propMap.get(v.propertyId) || null,
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ visits: enriched });
});

app.post('/api/visits', (req, res) => {
  const db = readDb();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ error: 'Please sign in as a customer to request a flat visit.' });
  }
  if (user.role === 'owner') {
    return res.status(403).json({ error: 'Developers cannot request customer site visits.' });
  }

  const { propertyId, preferredDate, timeSlot, visitType, notes, customerPhone } = req.body || {};
  const property = db.properties.find((p) => p.id === propertyId);
  if (!property) {
    return res.status(404).json({ error: 'Property not found.' });
  }

  if (!preferredDate || !timeSlot) {
    return res.status(400).json({ error: 'Preferred date and time slot are required.' });
  }

  const newVisit = {
    id: `vis-${crypto.randomUUID().slice(0, 8)}`,
    propertyId,
    customerId: user.id,
    customerName: user.name,
    customerEmail: user.email,
    customerPhone: (customerPhone || user.phone || 'Not provided').trim(),
    preferredDate,
    timeSlot,
    visitType: visitType || 'In-Person Tour',
    notes: (notes || '').trim(),
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };

  db.visits.unshift(newVisit);
  writeDb(db);
  res.status(201).json({ visit: { ...newVisit, property } });
});

app.patch('/api/visits/:id', (req, res) => {
  const db = readDb();
  const user = getAuthUser(req, db);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const visit = db.visits.find((v) => v.id === req.params.id);
  if (!visit) {
    return res.status(404).json({ error: 'Visit request not found.' });
  }

  const { status } = req.body || {};
  const allowed = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  if (user.role !== 'owner') {
    if (visit.customerId !== user.id || status !== 'Cancelled') {
      return res.status(403).json({ error: 'Customers may only cancel their own visit requests.' });
    }
  }

  visit.status = status;
  writeDb(db);
  res.json({ visit });
});

if (!process.env.VERCEL) {
  const distDir = path.join(__dirname, '..', 'dist');
  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Haven Real Estate API listening on http://localhost:${PORT}`);
  });
}

export default app;
