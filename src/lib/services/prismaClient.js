import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';

const connectionString = process.env.DATABASE_URL;

// SSL configurável:
//   DATABASE_SSL=true  -> sempre usa SSL (Supabase, Render, nuvem)
//   DATABASE_SSL=false -> sem SSL (Postgres local / pgAdmin)
//   sem a variável     -> liga sozinho quando a URL é do Supabase ou pede sslmode=require
const detectarSsl = () => {
  const valor = process.env.DATABASE_SSL?.toLowerCase();
  if (valor === 'true') return true;
  if (valor === 'false') return false;
  return /supabase\.(co|com)|sslmode=require/i.test(connectionString || '');
};

const pool = new pg.Pool({
  connectionString,
  ...(detectarSsl() && { ssl: { rejectUnauthorized: false } }),
  max: Number(process.env.DATABASE_POOL_MAX) || 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

const adapter = new PrismaPg(pool);
export const prisma = new PrismaClient({ adapter });

export default prisma;
