import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'haven-real-estate')
  : path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export const ALL_AMENITIES = [
  'Swimming Pool',
  'Fitness Center',
  'Covered Parking',
  '24/7 Security',
  'Private Balcony',
  'High-Speed Elevator',
  'Clubhouse',
  'Power Backup',
  'Pet Friendly',
  'Landscaped Garden',
  'EV Charging',
  'Modular Kitchen',
];

const INITIAL_DB = {
  users: [
    {
      id: 'usr-owner-1',
      name: 'Arjun Mehta',
      email: 'owner@havenestates.in',
      phone: '+91 98201 44510',
      role: 'owner',
      company: 'Haven Estates',
      passwordHash: hashPassword('owner123'),
      wishlist: [],
    },
    {
      id: 'usr-cust-1',
      name: 'Priya Sharma',
      email: 'priya@example.com',
      phone: '+91 98190 77234',
      role: 'customer',
      passwordHash: hashPassword('customer123'),
      wishlist: ['prop-1', 'prop-3'],
    },
  ],
  sessions: {},
  properties: [
    {
      id: 'prop-1',
      title: 'The Veranda Residences — Sunlit Corner Flat',
      location: 'Bandra West',
      city: 'Mumbai',
      address: '14th Road, Pali Hill, Bandra West',
      bhk: '2 BHK',
      price: 24500000,
      areaSqFt: 1120,
      floor: '9th of 16',
      facing: 'West (Sea Breeze)',
      furnishing: 'Semi-Furnished',
      possession: 'Ready to Move',
      featured: true,
      status: 'Available',
      amenities: [
        'Private Balcony',
        'Covered Parking',
        '24/7 Security',
        'Fitness Center',
        'High-Speed Elevator',
        'Modular Kitchen',
        'Power Backup',
      ],
      image: '/images/flat-bandra-2bhk.jpg',
      description:
        'A thoughtfully proportioned 2 BHK residence tucked into leafy Pali Hill. Features floor-to-ceiling teak-framed sliders opening to a deep sit-out balcony, Italian marble flooring, and bespoke modular cabinetry.',
      ownerId: 'usr-owner-1',
      ownerName: 'Haven Estates Direct',
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: 'prop-2',
      title: 'Lakeview Courtyard Studio & Loft',
      location: 'Powai',
      city: 'Mumbai',
      address: 'Hiranandani Gardens, Powai',
      bhk: '1 BHK',
      price: 11800000,
      areaSqFt: 645,
      floor: '12th of 22',
      facing: 'East (Lake View)',
      furnishing: 'Fully Furnished',
      possession: 'Ready to Move',
      featured: true,
      status: 'Available',
      amenities: [
        'Swimming Pool',
        'Fitness Center',
        'Clubhouse',
        '24/7 Security',
        'High-Speed Elevator',
        'Landscaped Garden',
        'Modular Kitchen',
      ],
      image: '/images/flat-powai-1bhk.jpg',
      description:
        'Crisp neo-classical 1 BHK overlooking Powai Lake with morning light, turnkey designer furniture, access to an Olympic-length pool, and walkable tree-lined avenues.',
      ownerId: 'usr-owner-1',
      ownerName: 'Haven Estates Direct',
      createdAt: '2026-12-03T11:30:00.000Z',
    },
    {
      id: 'prop-3',
      title: 'Atria Skydeck — Sea-Facing Luxury Apartment',
      location: 'Worli',
      city: 'Mumbai',
      address: 'Dr. Annie Besant Road, Worli Sea Face',
      bhk: '3 BHK',
      price: 46500000,
      areaSqFt: 1780,
      floor: '24th of 38',
      facing: 'West (Arabian Sea)',
      furnishing: 'Semi-Furnished',
      possession: 'Ready to Move',
      featured: true,
      status: 'Available',
      amenities: [
        'Swimming Pool',
        'Fitness Center',
        'Covered Parking',
        '24/7 Security',
        'Private Balcony',
        'Clubhouse',
        'EV Charging',
        'Power Backup',
        'High-Speed Elevator',
      ],
      image: '/images/flat-worli-3bhk.jpg',
      description:
        'Expansive 3 BHK sky residence boasting panoramic sunset views over the Arabian Sea, dual covered EV-ready bays, private concierge lobby, and a residents-only wellness club.',
      ownerId: 'usr-owner-1',
      ownerName: 'Haven Estates Direct',
      createdAt: '2026-12-05T09:15:00.000Z',
    },
    {
      id: 'prop-4',
      title: 'Olive Grove Smart 1 BHK Residence',
      location: 'Andheri West',
      city: 'Mumbai',
      address: 'Lokhandwala Back Road, Andheri West',
      bhk: '1 BHK',
      price: 9600000,
      areaSqFt: 560,
      floor: '6th of 14',
      facing: 'North-East',
      furnishing: 'Fully Furnished',
      possession: 'Ready to Move',
      featured: false,
      status: 'Available',
      amenities: [
        'Covered Parking',
        '24/7 Security',
        'High-Speed Elevator',
        'Power Backup',
        'Pet Friendly',
        'Modular Kitchen',
      ],
      image: '/images/flat-andheri-1bhk.jpg',
      description:
        'Smartly planned 1 BHK ideal for young professionals and couples. Minutes from Versova Metro, featuring acoustic double-glazed windows, custom wardrobes, and a pet-friendly podium.',
      ownerId: 'usr-owner-1',
      ownerName: 'Haven Estates Direct',
      createdAt: '2026-12-07T14:20:00.000Z',
    },
    {
      id: 'prop-5',
      title: 'The Terraces at Indiranagar',
      location: 'Indiranagar',
      city: 'Bengaluru',
      address: '100 Feet Road, HAL 2nd Stage, Indiranagar',
      bhk: '2 BHK',
      price: 16800000,
      areaSqFt: 1280,
      floor: '4th of 8',
      facing: 'East',
      furnishing: 'Semi-Furnished',
      possession: 'Ready to Move',
      featured: true,
      status: 'Available',
      amenities: [
        'Private Balcony',
        'Landscaped Garden',
        'Covered Parking',
        '24/7 Security',
        'Pet Friendly',
        'Power Backup',
        'EV Charging',
      ],
      image: '/images/flat-indiranagar-2bhk.jpg',
      description:
        'Boutique low-rise 2 BHK framed by rain-tree canopies in Indiranagar. Offers a generous wrap-around terrace balcony, cross-ventilation, solar-heated water, and quiet residential charm.',
      ownerId: 'usr-owner-1',
      ownerName: 'Haven Estates Direct',
      createdAt: '2026-12-08T16:45:00.000Z',
    },
    {
      id: 'prop-6',
      title: 'Cedar Crest Parkside 2 BHK',
      location: 'Koramangala',
      city: 'Bengaluru',
      address: '3rd Block, Koramangala',
      bhk: '2 BHK',
      price: 15200000,
      areaSqFt: 1190,
      floor: '7th of 12',
      facing: 'North',
      furnishing: 'Unfurnished',
      possession: 'Under Construction (Mar 2027)',
      featured: false,
      status: 'Available',
      amenities: [
        'Swimming Pool',
        'Fitness Center',
        'Clubhouse',
        'Landscaped Garden',
        'Covered Parking',
        '24/7 Security',
        'High-Speed Elevator',
      ],
      image: '/images/flat-koramangala-2bhk.jpg',
      description:
        'Contemporary Vaastu-compliant 2 BHK in Koramangala 3rd Block with zero shared walls, double-height clubhouse, landscaped courtyard, and seamless access to tech corridors.',
      ownerId: 'usr-owner-1',
      ownerName: 'Haven Estates Direct',
      createdAt: '2026-12-10T08:00:00.000Z',
    },
    {
      id: 'prop-7',
      title: 'Botanica Garden 1 BHK Sanctuary',
      location: 'Whitefield',
      city: 'Bengaluru',
      address: 'ITPL Main Road, Whitefield',
      bhk: '1 BHK',
      price: 6850000,
      areaSqFt: 690,
      floor: '5th of 15',
      facing: 'South-East',
      furnishing: 'Semi-Furnished',
      possession: 'Ready to Move',
      featured: false,
      status: 'Available',
      amenities: [
        'Swimming Pool',
        'Fitness Center',
        'Landscaped Garden',
        'Power Backup',
        '24/7 Security',
        'Pet Friendly',
        'Clubhouse',
      ],
      image: '/images/flat-powai-1bhk.jpg',
      description:
        'Serene 1 BHK nestled inside a 6-acre green township near Metro Station. Great natural daylight, dedicated work-from-home nook, and resort-style outdoor amenities.',
      ownerId: 'usr-owner-1',
      ownerName: 'Haven Estates Direct',
      createdAt: '2026-12-11T12:10:00.000Z',
    },
    {
      id: 'prop-8',
      title: 'Horizon Penthouse — Private Terrace 3 BHK',
      location: 'Lower Parel',
      city: 'Mumbai',
      address: 'Senapati Bapat Marg, Lower Parel',
      bhk: '3 BHK',
      price: 38900000,
      areaSqFt: 1620,
      floor: '31st of 35',
      facing: 'South-West',
      furnishing: 'Fully Furnished',
      possession: 'Ready to Move',
      featured: true,
      status: 'Available',
      amenities: [
        'Swimming Pool',
        'Fitness Center',
        'Private Balcony',
        'Covered Parking',
        'Clubhouse',
        '24/7 Security',
        'EV Charging',
        'Modular Kitchen',
        'High-Speed Elevator',
      ],
      image: '/images/flat-worli-3bhk.jpg',
      description:
        'Architectural 3 BHK with soaring 11-foot ceilings, curated art lighting, private deck overlooking the city skyline, and direct elevator access.',
      ownerId: 'usr-owner-1',
      ownerName: 'Haven Estates Direct',
      createdAt: '2026-12-13T15:00:00.000Z',
    },
  ],
  visits: [
    {
      id: 'vis-1',
      propertyId: 'prop-1',
      customerId: 'usr-cust-1',
      customerName: 'Priya Sharma',
      customerEmail: 'priya@example.com',
      customerPhone: '+91 98190 77234',
      preferredDate: '2026-12-20',
      timeSlot: '11:00 AM - 12:00 PM',
      visitType: 'In-Person Tour',
      notes: 'Interested in checking morning sunlight and parking bay size.',
      status: 'Confirmed',
      createdAt: '2026-12-15T09:30:00.000Z',
    },
  ],
};

export function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
  }
}

export function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

export function writeDb(db) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

export function hashPass(password) {
  return hashPassword(password);
}
