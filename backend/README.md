## Backend (NestJS + Prisma)

### Setup

```bash
npm install
```

### Prisma Setup

```bash
npx prisma generate
npx prisma db push
npx tsx seed.ts
npx tsx test-data.seed.ts
```

### Run Server

```bash
npm run start:dev
```

---

## Notes

* Ensure `VITE_BACKEND` points to the running backend server.
* Database must be configured before running Prisma commands.
* Seed scripts populate initial and test data.
