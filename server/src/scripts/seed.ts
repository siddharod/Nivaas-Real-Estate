import bcrypt from 'bcrypt';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Appointment } from '../models/Appointment.js';
import { Favorite } from '../models/Favorite.js';
import { Property } from '../models/Property.js';
import { Report } from '../models/Report.js';
import { User } from '../models/User.js';

async function seedDatabase() {
  await connectDatabase();
  console.info('[Nivaas Seed] Connected to MongoDB');

  const passwordHash = await bcrypt.hash('Nivaas@123', 12);

  const seedUsers = [
    {
      name: 'Nivaas Admin',
      email: 'admin@nivaas.in',
      passwordHash,
      phone: '9820000001',
      role: 'admin' as const,
      city: 'Mumbai',
      isVerified: true,
      isActive: true,
    },
    {
      name: 'Vikramaditya Rao',
      email: 'agent@nivaas.in',
      passwordHash,
      phone: '9820000002',
      role: 'agent' as const,
      city: 'Mumbai',
      agencyName: 'Sahyadri Atelier Realty',
      reraId: 'A51800044210',
      bio: 'RERA-registered luxury residential advisor covering Bandra, Worli, and Thane.',
      isVerified: true,
      isActive: true,
    },
    {
      name: 'Meera Deshpande',
      email: 'seller@nivaas.in',
      passwordHash,
      phone: '9820000003',
      role: 'seller' as const,
      city: 'Bengaluru',
      bio: 'Homeowner listing verified residential properties in Bengaluru and Pune.',
      isVerified: true,
      isActive: true,
    },
    {
      name: 'Aarav Kulkarni',
      email: 'buyer@nivaas.in',
      passwordHash,
      phone: '9820000004',
      role: 'buyer' as const,
      city: 'Pune',
      bio: 'Architect exploring sunlit 3 BHK apartments and villas.',
      isVerified: true,
      isActive: true,
    },
  ];

  const userMap: Record<string, typeof User.prototype> = {};
  for (const u of seedUsers) {
    const doc = await User.findOneAndUpdate(
      { email: u.email },
      { $setOnInsert: u },
      { upsert: true, new: true }
    );
    userMap[u.email] = doc;
  }

  const agentId = userMap['agent@nivaas.in']._id;
  const sellerId = userMap['seller@nivaas.in']._id;
  const buyerId = userMap['buyer@nivaas.in']._id;

  const existingCount = await Property.countDocuments();
  if (existingCount === 0) {
    const properties = await Property.insertMany([
      {
        title: 'Sunlit 3 BHK Residence in Pali Hill',
        slug: 'sunlit-3-bhk-residence-pali-hill-mumbai',
        description:
          'An architectural 3 BHK apartment wrapped in teak wood louvres, cross-ventilated living quarters, and serene canopy views in Bandra West. Walking distance to Carter Road and artisan cafes.',
        purpose: 'sale',
        propertyType: 'apartment',
        price: 48500000,
        pricePerSqFt: 33448,
        location: {
          address: '14 Pali Mala Road, Bandra West',
          locality: 'Bandra West',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400050',
          coordinates: { type: 'Point', coordinates: [72.8265, 19.0607] },
        },
        specs: {
          bhk: 3,
          bathrooms: 3,
          balconies: 2,
          carpetArea: 1450,
          builtUpArea: 1820,
          furnishing: 'semi-furnished',
          parking: 2,
          floorNumber: 8,
          totalFloors: 14,
          facing: 'West',
        },
        amenities: ['Parking', 'Lift', '24x7 Security', 'Power Backup', 'Gym', 'CCTV'],
        possessionStatus: 'ready_to_move',
        reraNumber: 'P51800031902',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-pali-1',
          },
          {
            url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-pali-2',
          },
        ],
        owner: agentId,
        status: 'active',
        isFeatured: true,
        viewsCount: 184,
      },
      {
        title: '2 BHK Garden-Facing Apartment in Hiranandani Meadows',
        slug: '2-bhk-garden-facing-hiranandani-meadows-thane',
        description:
          'Thoughtfully planned 2 BHK residence in Thane West overlooking landscaped greens with dedicated covered parking, modern clubhouse, and quick access to Ghodbunder Road and upcoming metro station.',
        purpose: 'sale',
        propertyType: 'apartment',
        price: 9400000,
        pricePerSqFt: 11463,
        location: {
          address: 'Meadows Enclave, Pokhran Road 2',
          locality: 'Hiranandani Meadows',
          city: 'Thane',
          state: 'Maharashtra',
          pincode: '400610',
          coordinates: { type: 'Point', coordinates: [72.9675, 19.2215] },
        },
        specs: {
          bhk: 2,
          bathrooms: 2,
          balconies: 2,
          carpetArea: 820,
          builtUpArea: 1040,
          furnishing: 'semi-furnished',
          parking: 1,
          floorNumber: 6,
          totalFloors: 18,
          facing: 'East',
        },
        amenities: ['Parking', 'Gym', 'Swimming Pool', 'Clubhouse', 'Garden', '24x7 Security', 'Metro Connectivity'],
        possessionStatus: 'ready_to_move',
        reraNumber: 'P51700022419',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-thane-1',
          },
          {
            url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-thane-2',
          },
        ],
        owner: agentId,
        status: 'active',
        isFeatured: true,
        viewsCount: 142,
      },
      {
        title: 'Courtyard Villa with Private Lawn in Indiranagar',
        slug: 'courtyard-villa-private-lawn-indiranagar-bengaluru',
        description:
          'Bespoke 4 BHK independent villa featuring exposed terracotta brickwork, double-height dining courtyard, rainwater harvesting, and two covered EV-ready car bays in 100 Feet Road neighbourhood.',
        purpose: 'sale',
        propertyType: 'villa',
        price: 56000000,
        pricePerSqFt: 20000,
        location: {
          address: '12th Main, HAL 2nd Stage, Indiranagar',
          locality: 'Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
          coordinates: { type: 'Point', coordinates: [77.6408, 12.9719] },
        },
        specs: {
          bhk: 4,
          bathrooms: 4,
          balconies: 3,
          carpetArea: 2800,
          builtUpArea: 3350,
          furnishing: 'fully-furnished',
          parking: 2,
          floorNumber: 0,
          totalFloors: 2,
          facing: 'North',
        },
        amenities: ['Parking', 'Garden', 'Rainwater Harvesting', 'Power Backup', '24x7 Security', 'CCTV'],
        possessionStatus: 'ready_to_move',
        reraNumber: 'PRM/KA/RERA/1251/446/PR/2105',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-blr-1',
          },
          {
            url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-blr-2',
          },
        ],
        owner: sellerId,
        status: 'active',
        isFeatured: true,
        viewsCount: 230,
      },
      {
        title: 'Minimalist 3 BHK Loft for Rent in Koregaon Park',
        slug: 'minimalist-3-bhk-loft-rent-koregaon-park-pune',
        description:
          'Fully furnished 3 BHK corner apartment surrounded by century-old banyan trees in Koregaon Park Lane 7. Ideal for senior executives and families seeking quiet greenery.',
        purpose: 'rent',
        propertyType: 'apartment',
        price: 78000,
        pricePerSqFt: 56,
        location: {
          address: 'Lane 7, Koregaon Park',
          locality: 'Koregaon Park',
          city: 'Pune',
          state: 'Maharashtra',
          pincode: '411001',
          coordinates: { type: 'Point', coordinates: [73.8937, 18.5362] },
        },
        specs: {
          bhk: 3,
          bathrooms: 3,
          balconies: 2,
          carpetArea: 1380,
          builtUpArea: 1650,
          furnishing: 'fully-furnished',
          parking: 2,
          floorNumber: 4,
          totalFloors: 9,
          facing: 'North-East',
        },
        amenities: ['Parking', 'Lift', 'Power Backup', 'Garden', '24x7 Security', 'Gym'],
        possessionStatus: 'ready_to_move',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-pune-1',
          },
        ],
        owner: sellerId,
        status: 'active',
        isFeatured: true,
        viewsCount: 95,
      },
      {
        title: 'Studio & Boutique Commercial Floor in Cyber Hub',
        slug: 'boutique-commercial-floor-dlf-cyber-city-gurugram',
        description:
          'Grade-A commercial office space with acoustic meeting pods, central HVAC, 100% power backup, and direct rapid metro access in DLF Phase 2, Gurugram.',
        purpose: 'rent',
        propertyType: 'commercial',
        price: 165000,
        pricePerSqFt: 92,
        location: {
          address: 'DLF Cyber City, Phase 2',
          locality: 'DLF Phase 2',
          city: 'Gurugram',
          state: 'Haryana',
          pincode: '122002',
          coordinates: { type: 'Point', coordinates: [77.0888, 28.4946] },
        },
        specs: {
          bhk: 0,
          bathrooms: 2,
          balconies: 0,
          carpetArea: 1800,
          builtUpArea: 2250,
          furnishing: 'fully-furnished',
          parking: 4,
          floorNumber: 7,
          totalFloors: 16,
          facing: 'East',
        },
        amenities: ['Parking', 'Lift', 'Power Backup', '24x7 Security', 'CCTV', 'Metro Connectivity'],
        possessionStatus: 'ready_to_move',
        reraNumber: 'RC/REP/HARERA/GGM/512/244',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-ggm-1',
          },
        ],
        owner: agentId,
        status: 'active',
        isFeatured: false,
        viewsCount: 74,
      },
      {
        title: 'RERA-Approved Villa Plot in Jubilee Hills Extension',
        slug: 'rera-approved-villa-plot-jubilee-hills-hyderabad',
        description:
          'Clear-title 3,200 sq. ft. corner residential plot in a gated enclave with underground cabling, wide 40-ft avenue roads, and landscaped park frontage.',
        purpose: 'sale',
        propertyType: 'plot',
        price: 38400000,
        pricePerSqFt: 12000,
        location: {
          address: 'Road No. 45 Extension, Jubilee Hills',
          locality: 'Jubilee Hills',
          city: 'Hyderabad',
          state: 'Telangana',
          pincode: '500033',
          coordinates: { type: 'Point', coordinates: [78.4071, 17.4326] },
        },
        specs: {
          bhk: 0,
          bathrooms: 0,
          balconies: 0,
          carpetArea: 3200,
          furnishing: 'unfurnished',
          parking: 0,
          facing: 'East',
        },
        amenities: ['24x7 Security', 'Garden', 'Rainwater Harvesting', 'Clubhouse'],
        possessionStatus: 'ready_to_move',
        reraNumber: 'P02400005112',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-hyd-1',
          },
        ],
        owner: sellerId,
        status: 'active',
        isFeatured: false,
        viewsCount: 61,
      },
      {
        title: '2 BHK Sky-Deck Residence in Powai Lake View',
        slug: '2-bhk-sky-deck-powai-lake-view-mumbai',
        description:
          'Contemporary 2 BHK home overlooking Powai Lake with modular kitchen, clubhouse access, and proximity to IIT Bombay and Hiranandani business parks.',
        purpose: 'sale',
        propertyType: 'apartment',
        price: 24500000,
        pricePerSqFt: 25789,
        location: {
          address: 'Adi Shankaracharya Marg, Powai',
          locality: 'Powai',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400076',
          coordinates: { type: 'Point', coordinates: [72.9052, 19.1176] },
        },
        specs: {
          bhk: 2,
          bathrooms: 2,
          balconies: 1,
          carpetArea: 950,
          builtUpArea: 1180,
          furnishing: 'semi-furnished',
          parking: 1,
          floorNumber: 15,
          totalFloors: 24,
          facing: 'South-West',
        },
        amenities: ['Parking', 'Gym', 'Swimming Pool', 'Lift', 'Clubhouse', '24x7 Security'],
        possessionStatus: 'under_construction',
        possessionDate: new Date('2027-06-30'),
        reraNumber: 'P51800049100',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-powai-1',
          },
        ],
        owner: agentId,
        status: 'active',
        isFeatured: true,
        viewsCount: 118,
      },
      {
        title: '3 BHK Heritage Courtyard Flat in Greater Kailash II',
        slug: '3-bhk-heritage-courtyard-gk2-delhi',
        description:
          'Newly constructed builder floor in Greater Kailash Part 2 featuring Italian marble flooring, stilt parking for two cars, private elevator, and sunlit balconies.',
        purpose: 'sale',
        propertyType: 'apartment',
        price: 42000000,
        pricePerSqFt: 23333,
        location: {
          address: 'M-Block, Greater Kailash II',
          locality: 'Greater Kailash II',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110048',
          coordinates: { type: 'Point', coordinates: [77.2432, 28.5345] },
        },
        specs: {
          bhk: 3,
          bathrooms: 3,
          balconies: 2,
          carpetArea: 1800,
          builtUpArea: 2150,
          furnishing: 'semi-furnished',
          parking: 2,
          floorNumber: 2,
          totalFloors: 4,
          facing: 'North',
        },
        amenities: ['Parking', 'Lift', 'Power Backup', '24x7 Security', 'CCTV'],
        possessionStatus: 'ready_to_move',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
            fileId: 'seed-delhi-1',
          },
        ],
        owner: sellerId,
        status: 'active',
        isFeatured: true,
        viewsCount: 109,
      },
    ]);

    // Seed sample favorite, appointment, and report
    await Favorite.create({ user: buyerId, property: properties[0]._id });
    await Favorite.create({ user: buyerId, property: properties[1]._id });

    const nextWeek = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
    await Appointment.create({
      property: properties[0]._id,
      owner: agentId,
      requester: buyerId,
      guestInfo: {
        name: 'Aarav Kulkarni',
        email: 'buyer@nivaas.in',
        phone: '9820000004',
      },
      scheduledDate: nextWeek,
      timeSlot: '11:30',
      notes: 'Would like to inspect natural afternoon light and car parking bay.',
      status: 'confirmed',
    });

    await Report.create({
      property: properties[5]._id,
      reporter: buyerId,
      reason: 'incorrect_price',
      details: 'Please double-check whether stamp duty is excluded from the listed plot figure.',
      status: 'open',
    });
  }

  console.info('[Nivaas Seed] Completed successfully.');
  console.info('Demo accounts (password: Nivaas@123):');
  console.info('  Admin:  admin@nivaas.in');
  console.info('  Agent:  agent@nivaas.in');
  console.info('  Seller: seller@nivaas.in');
  console.info('  Buyer:  buyer@nivaas.in');

  await disconnectDatabase();
}

seedDatabase().catch((err) => {
  console.error('[Nivaas Seed] Failed:', err);
  process.exit(1);
});
