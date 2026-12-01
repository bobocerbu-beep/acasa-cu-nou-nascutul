#!/usr/bin/env node
// Generează valoarea pentru ADMIN_USERS: npm run parola -- <utilizator>
// Parola se citește de la tastatură (nu apare în istoricul comenzilor).
import { scryptSync, randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline';

const utilizator = process.argv[2];
if (!utilizator || !/^[\w.-]{2,64}$/.test(utilizator)) {
  console.error('Utilizare: npm run parola -- <utilizator>');
  process.exit(1);
}
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
rl._writeToOutput = (s) => { if (s.includes('Parolă')) process.stdout.write(s); };
rl.question('Parolă (minimum 12 caractere): ', (parola) => {
  rl.close();
  process.stdout.write('\n');
  if (parola.length < 12) {
    console.error('Parola este prea scurtă.');
    process.exit(1);
  }
  const salt = randomBytes(16);
  const hash = scryptSync(parola, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  console.log(`\nAdăugați în .env (mai mulți utilizatori se separă prin virgulă):\nADMIN_USERS=${utilizator}:scrypt$${salt.toString('hex')}$${hash.toString('hex')}`);
  console.log(`\nSESSION_SECRET sugerat (dacă nu aveți deja unul):\nSESSION_SECRET=${randomBytes(32).toString('base64url')}`);
});
