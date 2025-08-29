// scripts/deploy.js
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const readline = require('readline');

// Crea interfaccia per input utente
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Ottieni argomenti dalla linea di comando
const args = process.argv.slice(2);
const brand = args[0];

if (!brand) {
  console.error('Specificare il brand come primo argomento');
  process.exit(1);
}

// Normalizza il nome del brand
const brandLower = brand.toLowerCase();

// Verifica se esiste la build per questo brand
const buildDir = path.resolve(__dirname, `../dist/${brandLower}`);
if (!fs.existsSync(buildDir)) {
  console.error(`Build per ${brand} non trovato in ${buildDir}.`);
  console.error('Esegui prima "npm run build:all" o "npm run build:' + brandLower + '"');
  process.exit(1);
}

// Verifica che la directory firebase esista
const firebaseDir = path.resolve(__dirname, '../firebase');
if (!fs.existsSync(firebaseDir)) {
  console.error(`Directory firebase non trovata in ${firebaseDir}.`);
  console.error('Crea la directory firebase con i file di configurazione necessari.');
  process.exit(1);
}

// Chiedi conferma prima del deploy
rl.question(`Confermi il deploy di ${brand} in staging? (s/n): `, (answer) => {
  if (answer.toLowerCase() !== 's' && answer.toLowerCase() !== 'y') {

    rl.close();
    return;
  }
  
  try {

    
    // Target di deploy
    const target = `ars-${brandLower}-staging`;
    
    // Esegui il deploy con Firebase
    execSync(`firebase deploy --only hosting:${target}`, { 
      stdio: 'inherit',
      cwd: path.resolve(__dirname, '../firebase'), // Usa la directory firebase/
      shell: true
    });

    rl.close();
  } catch (error) {
    console.error('Errore durante il deploy:', error);
    rl.close();
    process.exit(1);
  }
});