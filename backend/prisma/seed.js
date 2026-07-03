const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const userPassword = await bcrypt.hash('User@123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@laptopsales.com' },
    update: {},
    create: {
      firstName: 'Ada',
      lastName: 'Admin',
      email: 'admin@laptopsales.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@laptopsales.com' },
    update: {},
    create: {
      firstName: 'Sam',
      lastName: 'Sales',
      email: 'user@laptopsales.com',
      password: userPassword,
      role: 'USER',
    },
  });

  const catalogItems = [
    {
      barcode: 'LP-001',
      name: 'AeroBook 14 Pro',
      price: 1299.99,
      description: '14" ultralight laptop, 16GB RAM, 512GB SSD, Intel i7',
      imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8',
      rating: 4.6,
      stock: 25,
    },
    {
      barcode: 'LP-002',
      name: 'GameForce X15',
      price: 1899.5,
      description: '15.6" gaming laptop, RTX 4060, 32GB RAM, 1TB SSD',
      imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45',
      rating: 4.8,
      stock: 12,
    },
    {
      barcode: 'LP-003',
      name: 'BizPro 13 Ultra',
      price: 999.0,
      description: '13.3" business laptop, 8GB RAM, 256GB SSD, Intel i5',
      imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853',
      rating: 4.3,
      stock: 40,
    },
    {
      barcode: 'LP-004',
      name: 'StudioBook Creator 16',
      price: 2199.0,
      description: '16" creator laptop, RTX 4070, 32GB RAM, 1TB SSD, 4K display',
      imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef',
      rating: 4.7,
      stock: 8,
    },
    {
      barcode: 'LP-005',
      name: 'EduBook Lite 11',
      price: 449.99,
      description: '11.6" budget laptop, 4GB RAM, 128GB eMMC, ideal for students',
      imageUrl: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1',
      rating: 4.0,
      stock: 60,
    },
  ];

  for (const item of catalogItems) {
    await prisma.catalogItem.upsert({
      where: { barcode: item.barcode },
      update: {},
      create: item,
    });
  }

  const contact = await prisma.contact.upsert({
    where: { email: 'jane.doe@example.com' },
    update: {},
    create: {
      firstName: 'Jane',
      lastName: 'Doe',
      address: '221B Baker Street, London',
      company: 'Doe Enterprises',
      email: 'jane.doe@example.com',
      phone: '+1-202-555-0143',
    },
  });

  console.log('Seed complete. Sample contact id:', contact.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
