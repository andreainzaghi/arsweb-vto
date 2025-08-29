// scripts/deploy-all.js
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const readline = require('readline');

// Crea interfaccia per input utente
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Definisci tutti i brand disponibili
const brands = ['SAFILO', 'ARSHADES', 'CARRERAUS', 'BOSS', 'HUGO', 'YOU_AND_SAFILO', 'SMITH'];

// Ottieni argomenti dalla linea di comando
const args = process.argv.slice(2);
const selectedBrands = args.length > 0 ? args : brands;

// Verifica che la directory firebase esista
const firebaseDir = path.resolve(__dirname, '../.firebase');
if (!fs.existsSync(firebaseDir)) {
  console.error(`Directory firebase non trovata in ${firebaseDir}.`);
  console.error('Crea la directory firebase con i file di configurazione necessari.');
  process.exit(1);
}

// Controlla quali build esistono
const existingBuilds = selectedBrands.filter(brand => {
  const buildDir = path.resolve(__dirname, `../dist/${brand.toLowerCase()}`);
  return fs.existsSync(buildDir);
});

if (existingBuilds.length === 0) {
  console.error('Nessuna build trovata per i brand selezionati.');
  console.error('Esegui prima "npm run build:all" o build specifici per i brand.');
  process.exit(1);
}

existingBuilds.forEach((brand, index) => {

});

// Chiedi conferma prima del deploy
rl.question(`\nVuoi procedere con il deploy di tutti questi brand? (s/n): `, async (answer) => {
  if (answer.toLowerCase() !== 's' && answer.toLowerCase() !== 'y') {

    rl.close();
    return;
  }

  
  const results = [];
  
  for (const brand of existingBuilds) {
    try {

      
      // Target di deploy
      const target = `ars-${brand.toLowerCase()}-staging`;
      
      // Esegui il deploy con Firebase
      execSync(`firebase deploy --only hosting:${target}`, { 
        stdio: 'inherit',
        cwd: firebaseDir,
        shell: true
      });
      
      results.push({ brand, success: true });
    } catch (error) {
      console.error(`Errore durante il deploy di ${brand}:`, error);
      results.push({ brand, success: false });
    }
  }
  
  // Mostra resoconto

  for (const { brand, success } of results) {

  }
  
  // Mostra URL

  for (const { brand, success } of results) {
    if (success) {
}-staging.web.app`);
    }
  }
  
  rl.close();
});