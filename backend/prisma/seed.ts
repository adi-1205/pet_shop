import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient, ROLE } from 'generated/prisma/client';
import * as bcrypt from 'bcrypt';
import { SALT_ROUNDS } from 'src/common/constants/config.constants';
import * as dotenv from 'dotenv';
dotenv.config();

const databaseUrl = process.env.DATABASE_URL;
const adminPassword = process.env.ADMIN_PASSWORD;

if (!databaseUrl || !adminPassword) {
  console.error('DATABASE_URL or ADMIN_PASSWORD is not set.');
  process.exit(1);
}

const adapter = new PrismaMariaDb(databaseUrl);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hash = bcrypt.hashSync(adminPassword!, SALT_ROUNDS);
  // 🌱 Seed users
  await prisma.user.create({
    data: {
      email: 'admin@test.com',
      name: 'Admin User',
      password: hash,
      role: ROLE.ADMIN,
    },
  });

  console.log('✅ Seeding completed');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
