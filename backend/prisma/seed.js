import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with system credentials...');

  // Create initial Admin
  const email = 'sanjaypallapu921@gmail.com';
  const password = 'sanjay@2006';
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const admin = await prisma.admin.upsert({
    where: { email },
    update: {
      passwordHash,
      mobileNumber: '+91 79891 63216',
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
    },
    create: {
      email,
      passwordHash,
      mobileNumber: '+91 79891 63216',
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
    },
  });

  console.log('Seeded admin:', admin.email);

  // Seed default StoreSettings
  const settings = await prisma.storeSettings.findFirst();
  if (!settings) {
    const defaultSettings = await prisma.storeSettings.create({
      data: {
        storeName: "Boron Trends Men’s Wear",
        storeMobile: "+91 79891 63216",
        whatsappNumber: "+91 79891 63216",
        storeAddress: "Old Shilpa Hotel Opposite, Near Baaji Skin Care, Beside Boron Trends Men’s Wear, Bhongir",
        city: "Bhongir",
        district: "Yadadri Bhuvanagiri",
        state: "Telangana",
        pinCode: "508116",
        businessHours: "10:00 AM - 10:00 PM",
        supportEmail: "sanjaypallapu921@gmail.com"
      }
    });
    console.log('Seeded store settings:', defaultSettings.storeName);
  }

  console.log('Database seeding complete. All mock business records removed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
