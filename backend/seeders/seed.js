require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Service } = require('../models');

async function seed() {
  await sequelize.authenticate();

  const adminName = process.env.SEED_ADMIN_NAME || 'Site Admin';
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@bizparichay.com').trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!';

  const existingAdmin = await User.findOne({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await User.create({
      name: adminName,
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 12),
      emailVerifiedAt: new Date(),
      role: 'admin',
      status: 'active',
      slug: 'site-admin-account',
      trade: 'Administrator',
      mobile: '0000000000',
      city: 'Bengaluru',
      plan: 'free',
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  } else {
    console.log(`Admin account already exists: ${adminEmail}`);
  }

  const demoWorkers = [
    {
      name: 'Piyush Sharma',
      email: 'piyush.demo@bizparichay.com',
      slug: 'piyush-technician',
      trade: 'AC & Appliance Technician',
      mobile: '9876543210',
      whatsapp: '9876543210',
      city: 'Indiranagar, Bengaluru',
      tagline: 'Same-day AC servicing, gas refilling & appliance repairs.',
      about:
        '8+ years of hands-on experience servicing split ACs, window ACs, refrigerators, and washing machines with genuine spare parts.',
      services: [
        { title: 'Split AC Jet Servicing', description: 'Indoor & outdoor deep jet wash', price: '₹499' },
        { title: 'AC Gas Refilling', description: 'Complete leak check & top-up', price: '₹1,800' },
        { title: 'Inspection Visit', description: 'Adjusted in final bill', price: '₹199' },
      ],
    },
    {
      name: 'Ramesh Verma',
      email: 'ramesh.demo@bizparichay.com',
      slug: 'ramesh-plumber',
      trade: 'Plumber & Sanitary Specialist',
      mobile: '9811223344',
      whatsapp: '9811223344',
      city: 'Kothrud, Pune',
      tagline: 'Leak fixes, bathroom fittings & overhead tank cleaning.',
      about: 'Prompt residential and commercial plumbing repairs with transparent pricing.',
      services: [
        { title: 'Tap & Mixer Installation', description: 'New fitting or replacement', price: '₹250' },
        { title: 'Pipeline Leak Repair', description: 'Concealed & open pipe fixes', price: 'Starts at ₹350' },
      ],
    },
  ];

  const demoPasswordHash = await bcrypt.hash('DemoWorker123!', 12);

  for (const w of demoWorkers) {
    const existing = await User.findOne({ where: { slug: w.slug } });
    if (existing) {
      console.log(`Demo worker already exists: /${w.slug}`);
      continue;
    }

    const created = await User.create({
      name: w.name,
      email: w.email,
      passwordHash: demoPasswordHash,
      emailVerifiedAt: new Date(),
      role: 'worker',
      status: 'active',
      slug: w.slug,
      trade: w.trade,
      mobile: w.mobile,
      whatsapp: w.whatsapp,
      city: w.city,
      tagline: w.tagline,
      about: w.about,
      plan: 'free',
    });

    for (let i = 0; i < w.services.length; i += 1) {
      await Service.create({
        userId: created.id,
        title: w.services[i].title,
        description: w.services[i].description,
        price: w.services[i].price,
        sortOrder: i,
      });
    }
    console.log(`Seeded demo worker: /${w.slug}`);
  }

  await sequelize.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
