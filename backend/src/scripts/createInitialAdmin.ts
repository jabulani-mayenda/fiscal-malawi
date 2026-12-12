import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prisma from '../utils/db';

async function main() {
  const email = process.env.FISCAL_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.FISCAL_BOOTSTRAP_PASSWORD;
  const organisationName = process.env.FISCAL_BOOTSTRAP_ORGANISATION?.trim();
  if (!email && !password && !organisationName) return;
  if (!email || !password || !organisationName) throw new Error('Set all three FISCAL_BOOTSTRAP_* variables to provision the initial administrator.');
  if (password.length < 12) throw new Error('FISCAL_BOOTSTRAP_PASSWORD must be at least 12 characters.');
  if (await prisma.user.findUnique({ where: { email } })) return;

  const passwordHash = await bcrypt.hash(password, 12);
  const organisation = await prisma.organisation.create({ data: {
    name: organisationName,
    memberships: { create: {
      role: 'admin',
      user: { create: { email, password: passwordHash, status: 'active' } },
    } },
  } });
  console.log(`Initial administrator provisioned for organisation ${organisation.id}. Remove the bootstrap credentials from the environment.`);
}

main()
  .catch((error) => { console.error(error.message); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
