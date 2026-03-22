import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient, ROLE, Gender, PetStatus, AdoptionStatus } from 'generated/prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

const adapter = new PrismaMariaDb(databaseUrl);
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = bcrypt.hashSync('Password123', 10);

  // 🧑 Users
  const users = await Promise.all([
    prisma.user.create({
      data: { name: 'Alice Johnson', email: 'alice@test.com', password },
    }),
    prisma.user.create({
      data: { name: 'Bob Smith', email: 'bob@test.com', password },
    }),
    prisma.user.create({
      data: { name: 'Charlie Brown', email: 'charlie@test.com', password },
    }),
  ]);

  // 🐾 Species
  const dog = await prisma.species.create({
    data: { name: 'Dog' },
  });

  const cat = await prisma.species.create({
    data: { name: 'Cat' },
  });

  // 🐕 Breeds
  const [labrador, husky, persian, siamese] = await Promise.all([
    prisma.breed.create({
      data: { name: 'Labrador', speciesId: dog.id },
    }),
    prisma.breed.create({
      data: { name: 'Husky', speciesId: dog.id },
    }),
    prisma.breed.create({
      data: { name: 'Persian', speciesId: cat.id },
    }),
    prisma.breed.create({
      data: { name: 'Siamese', speciesId: cat.id },
    }),
  ]);

  // 🐶 Pets
  const pets = await Promise.all([
    prisma.pet.create({
      data: {
        name: 'Max',
        age: 3,
        gender: Gender.MALE,
        description: 'Friendly and energetic dog',
        speciesId: dog.id,
        breedId: labrador.id,
      },
    }),
    prisma.pet.create({
      data: {
        name: 'Bella',
        age: 2,
        gender: Gender.FEMALE,
        description: 'Calm and affectionate',
        speciesId: dog.id,
        breedId: husky.id,
      },
    }),
    prisma.pet.create({
      data: {
        name: 'Luna',
        age: 1,
        gender: Gender.FEMALE,
        description: 'Playful kitten',
        speciesId: cat.id,
        breedId: siamese.id,
      },
    }),
    prisma.pet.create({
      data: {
        name: 'Oliver',
        age: 4,
        gender: Gender.MALE,
        description: 'Lazy but lovable',
        speciesId: cat.id,
        breedId: persian.id,
      },
    }),
  ]);

  // 📩 Adoption Requests
  const requests = await Promise.all([
    prisma.adoptionRequest.create({
      data: {
        userId: users[0].id,
        petId: pets[0].id,
        status: AdoptionStatus.APPROVED,
      },
    }),
    prisma.adoptionRequest.create({
      data: {
        userId: users[1].id,
        petId: pets[1].id,
        status: AdoptionStatus.PENDING,
      },
    }),
    prisma.adoptionRequest.create({
      data: {
        userId: users[2].id,
        petId: pets[2].id,
        status: AdoptionStatus.REJECTED,
      },
    }),
    prisma.adoptionRequest.create({
      data: {
        userId: users[0].id,
        petId: pets[3].id,
        status: AdoptionStatus.APPROVED,
      },
    }),
  ]);

  // 🏡 Adoptions (only for APPROVED requests)
  await Promise.all([
    prisma.adoption.create({
      data: {
        userId: users[0].id,
        petId: pets[0].id,
      },
    }),
    prisma.adoption.create({
      data: {
        userId: users[0].id,
        petId: pets[3].id,
      },
    }),
  ]);

  // 🔄 Update pet statuses
  await prisma.pet.update({
    where: { id: pets[0].id },
    data: { status: PetStatus.ADOPTED },
  });

  await prisma.pet.update({
    where: { id: pets[3].id },
    data: { status: PetStatus.ADOPTED },
  });

  await prisma.pet.update({
    where: { id: pets[1].id },
    data: { status: PetStatus.PENDING },
  });

  console.log('✅ Test data seeded successfully');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });