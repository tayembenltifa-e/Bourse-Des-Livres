#!/usr/bin/env node
// Usage: node scripts/set-admin.js --email=you@example.com
import { PrismaClient } from '@prisma/client';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

const prisma = new PrismaClient();

async function main() {
  const argv = yargs(hideBin(process.argv)).option('email', {
    type: 'string',
    demandOption: true,
    describe: 'Email of the user to promote to admin',
  }).argv;

  const email = argv.email;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`Aucun utilisateur avec l'email ${email}.`);
    process.exit(1);
  }

  await prisma.user.update({
    where: { email },
    data: { isAdmin: true },
  });
  console.log(`${email} est maintenant admin.`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  prisma.$disconnect();
  process.exit(1);
});