const db = require('../config/database');

const sampleProducts = [
  {
    name: "Aura Pro Wireless ANC Headphones",
    category: "Audio & Sound",
    price: 249.99,
    original_price: 299.99,
    rating: 4.9,
    reviews_count: 142,
    stock: 25,
    badge: "BESTSELLER",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    images_gallery: JSON.stringify([
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80"
    ]),
    description: "Immerse yourself in studio-grade acoustics with our flagship active noise cancelling wireless headphones. Equipped with custom 40mm beryllium drivers, 45-hour battery life, and ultra-plush memory foam earcups.",
    features: JSON.stringify([
      "Active Noise Cancellation (ANC) with transparency mode",
      "Up to 45 hours of playback on a single charge",
      "Spatial audio with dynamic head tracking",
      "Dual beamforming microphones for crystal clear calls",
      "Bluetooth 5.3 with multi-point device pairing"
    ])
  },
  {
    name: "Zenith Nova Smartwatch Series 7",
    category: "Wearables",
    price: 199.50,
    original_price: 240.00,
    rating: 4.8,
    reviews_count: 98,
    stock: 18,
    badge: "NEW",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    images_gallery: JSON.stringify([
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80"
    ]),
    description: "A precision-crafted titanium smartwatch designed to elevate your fitness, health tracking, and daily productivity. Always-on vibrant AMOLED display with sapphire crystal glass.",
    features: JSON.stringify([
      "1.43-inch Ultra Retina AMOLED display (1000 nits)",
      "Continuous SpO2, ECG, Heart Rate, and Sleep tracking",
      "5ATM Water resistance (up to 50 meters)",
      "Built-in GPS with offline topo mapping",
      "Over 120 sport tracking modes"
    ])
  },
  {
    name: "Lumina Mechanical Wireless Keyboard",
    category: "Computers & Gear",
    price: 139.00,
    original_price: 169.00,
    rating: 4.9,
    reviews_count: 85,
    stock: 30,
    badge: "POPULAR",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
    images_gallery: JSON.stringify([
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80"
    ]),
    description: "Compact 75% hot-swappable mechanical keyboard featuring gasket-mounted construction, factory lubed tactile switches, and customizable per-key RGB backlighting.",
    features: JSON.stringify([
      "Hot-swappable PCB supporting 3-pin and 5-pin switches",
      "CNC anodized aluminum body with gasket mount",
      "Triple connectivity: 2.4GHz Wireless, Bluetooth 5.0, USB-C",
      "Double-shot PBT keycaps resistant to shine",
      "4000mAh battery with up to 200 hours backlight off"
    ])
  },
  {
    name: "Spectra 4K Mirrorless Cinema Camera",
    category: "Cameras & Video",
    price: 899.00,
    original_price: 1099.00,
    rating: 5.0,
    reviews_count: 53,
    stock: 8,
    badge: "SALE",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
    images_gallery: JSON.stringify([
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1502982720700-bfff97f2ecac?auto=format&fit=crop&w=800&q=80"
    ]),
    description: "Unleash cinematic storytelling with a full-frame 24.2MP sensor, 4K 120fps recording, 10-bit 4:2:2 internal color, and revolutionary 5-axis in-body image stabilization.",
    features: JSON.stringify([
      "24.2 MP Full-Frame Exmor CMOS Sensor",
      "4K 120p / FHD 240p Slow Motion recording",
      "Real-time AI Eye Autofocus for humans and animals",
      "15+ stops dynamic range with S-Log3 and S-Cinetone",
      "Dual SD/CFexpress Type A card slots"
    ])
  },
  {
    name: "AeroGlide Ergonomic Wireless Mouse",
    category: "Computers & Gear",
    price: 79.99,
    original_price: 95.00,
    rating: 4.7,
    reviews_count: 67,
    stock: 45,
    badge: null,
    image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80",
    images_gallery: JSON.stringify([
      "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80"
    ]),
    description: "Designed by ergonomic scientists to reduce wrist strain and muscle fatigue. Features hyper-fast magnetic scrolling and an ultra-accurate 26K DPI optical sensor.",
    features: JSON.stringify([
      "57-degree natural handshake angle",
      "MagSpeed electromagnetic scroll wheel",
      "Fast charging via USB-C (3 hours from 1-min charge)",
      "Quiet clicks reducing 90% sound",
      "Cross-computer Flow control"
    ])
  },
  {
    name: "Solace Minimalist Nordic Desk Lamp",
    category: "Smart Home",
    price: 64.00,
    original_price: 85.00,
    rating: 4.8,
    reviews_count: 41,
    stock: 22,
    badge: "TRENDING",
    image: "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=800&q=80",
    images_gallery: JSON.stringify([
      "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=800&q=80"
    ]),
    description: "Smart ambient lighting with stepless dimming, tunable color temperature (2700K - 6500K), and integrated fast wireless charging pad at the solid oak wood base.",
    features: JSON.stringify([
      "15W Qi Fast wireless charging dock base",
      "Touch slide dimmer and color temperature control",
      "Zero blue-light flicker eye protection technology",
      "Auto-timer with gentle sleep mode fading"
    ])
  },
  {
    name: "Apex Voyager Waterproof Tech Backpack",
    category: "Bags & Travel",
    price: 119.00,
    original_price: 149.00,
    rating: 4.9,
    reviews_count: 110,
    stock: 15,
    badge: "HOT",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    images_gallery: JSON.stringify([
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"
    ]),
    description: "Engineered for modern digital nomads. Weatherproof Cordura ballistic nylon, dedicated 16-inch suspended laptop sleeve, hidden RFID security pockets, and luggage pass-through.",
    features: JSON.stringify([
      "28L expandable capacity with clamshell 180° opening",
      "Cordura 840D waterproof exterior with YKK AquaGuard zippers",
      "Padded air-mesh back panel and magnetic sternum strap",
      "Integrated USB-C external charging passthrough"
    ])
  },
  {
    name: "Pulse Mini Portable Bluetooth Speaker",
    category: "Audio & Sound",
    price: 59.99,
    original_price: 79.99,
    rating: 4.6,
    reviews_count: 88,
    stock: 50,
    badge: null,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
    images_gallery: JSON.stringify([
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80"
    ]),
    description: "Compact 360-degree punchy sound with deep bass radiators. Fully IP67 dustproof and waterproof with 18 hours of playtime, built to withstand outdoor adventures.",
    features: JSON.stringify([
      "IP67 Waterproof, dustproof, and drop-resistant",
      "360-degree room filling audio with dual passive radiators",
      "PartyBoost capability to pair 2+ speakers in stereo",
      "Integrated carabiner loop for easy carry"
    ])
  }
];

function seedDatabase() {
  const count = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  if (count === 0) {
    console.log('Seeding initial products into database...');
    const stmt = db.prepare(`
      INSERT INTO products (
        name, category, price, original_price, rating, reviews_count, stock, badge, image, images_gallery, description, features
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((products) => {
      for (const p of products) {
        stmt.run(
          p.name,
          p.category,
          p.price,
          p.original_price,
          p.rating,
          p.reviews_count,
          p.stock,
          p.badge,
          p.image,
          p.images_gallery,
          p.description,
          p.features
        );
      }
    });

    insertMany(sampleProducts);
    console.log(`Successfully seeded ${sampleProducts.length} products.`);
  } else {
    console.log(`Database already has ${count} products. Skipping seed.`);
  }
}

if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleProducts };
