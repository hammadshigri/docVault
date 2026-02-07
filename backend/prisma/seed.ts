import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  { name: 'Documents', color: '#3B82F6' },
  { name: 'Images', color: '#10B981' },
  { name: 'Reports', color: '#F59E0B' },
  { name: 'Contracts', color: '#EF4444' },
  { name: 'Invoices', color: '#8B5CF6' },
  { name: 'Presentations', color: '#EC4899' },
  { name: 'Spreadsheets', color: '#06B6D4' },
  { name: 'Other', color: '#6B7280' },
];

async function main() {
  console.log('Starting seed...');

  await prisma.category.deleteMany();

  for (const category of categories) {
    await prisma.category.create({
      data: category,
    });
    console.log(`Created category: ${category.name}`);
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
