import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Seed Categories
  const categories = [
    {
      name: 'Building Permit',
      description: 'Application for building construction permit',
      deadlineDays: 14,
      requiredDocuments: ['ID Card Copy', 'Proof of Ownership', 'Building Blueprint'],
    },
    {
      name: 'Business License',
      description: 'Application for business operation license',
      deadlineDays: 7,
      requiredDocuments: ['ID Card Copy', 'Business Plan', 'Proof of Address'],
    },
    {
      name: 'ID/Card Request',
      description: 'Request for ID card or identification document',
      deadlineDays: 7,
      requiredDocuments: ['ID Card Copy', 'Birth Certificate', 'Photo'],
    },
    {
      name: 'Document Certification',
      description: 'Certification of official documents',
      deadlineDays: 3,
      requiredDocuments: ['Original Document'],
    },
    {
      name: 'Service Complaint',
      description: 'Complaint regarding government services',
      deadlineDays: 5,
      requiredDocuments: ['Evidence Photos', 'Description Letter'],
    },
  ];

  for (const category of categories) {
    const existing = await prisma.category.findFirst({
      where: { name: category.name },
    });

    if (!existing) {
      await prisma.category.create({
        data: category,
      });
      console.log(`Created category: ${category.name}`);
    } else {
      console.log(`Category already exists: ${category.name}`);
    }
  }

  // Seed Supervisor Admin Account
  const adminUsername = 'admin';
  const adminPassword = 'admin123';
  const adminName = 'Administrator';
  const adminRole: 'supervisor' = 'supervisor';

  const existingAdmin = await prisma.officer.findUnique({
    where: { username: adminUsername },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    await prisma.officer.create({
      data: {
        username: adminUsername,
        password: hashedPassword,
        name: adminName,
        role: adminRole,
      },
    });
    console.log(`Created admin account: ${adminUsername} (password: ${adminPassword})`);
  } else {
    console.log(`Admin account already exists: ${adminUsername}`);
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });