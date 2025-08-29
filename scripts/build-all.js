// scripts/build-all.js
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Definisci brand disponibili
const brands = ['SAFILO', 'ARSHADES', 'CARRERAUS', 'BOSS', 'HUGO', 'YOU_AND_SAFILO', 'SMITH'];


// Aggiungi questo all'inizio di build-all.js
const requiredDirs = [
    path.resolve(__dirname, '../temp'),
    path.resolve(__dirname, '../dist')
  ];
  
  for (const dir of requiredDirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

// Ottieni brand da linea di comando o usa tutti
const args = process.argv.slice(2);
const selectedBrands = args.length > 0 ? args : brands;

// Crea directory se non esistono
const distDir = path.resolve(__dirname, '../dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// scripts/build-all.js (continuazione)
async function buildBrand(brand) {

    
    try {
     
      const brandLower = brand.toLowerCase().replace('_and_', 'and');
      const paths = {
        temp: path.resolve(__dirname, '../temp'),
        dist: path.resolve(__dirname, '../dist'),
        distBrand: path.resolve(__dirname, `../dist/${brandLower}`),
        build: path.resolve(__dirname, '../build'),
        src: path.resolve(__dirname, '../src'),
        public: path.resolve(__dirname, '../public')
      };
  
      const constantsPath = path.resolve(__dirname, '../src/Utils/constant.js');
      const constantsBackupPath = path.resolve(__dirname, '../src/Utils/constant.original.js');
  
      
      if (!fs.existsSync(constantsBackupPath) && fs.existsSync(constantsPath)) {
        fs.copyFileSync(constantsPath, constantsBackupPath);

      }
      
      // 2. Copia il file di configurazione generato
      const configSource = path.resolve(__dirname, `../temp/${brand.toLowerCase()}/staging/constant.js`);
      
      if (!fs.existsSync(configSource)) {
        console.error(`File di configurazione per ${brand} non trovato. Esegui prima generate-config.js`);
        return false;
      }
      
      fs.copyFileSync(configSource, constantsPath);

      
      // 3. Configura l'HTML per il brand specifico
      const htmlPath = path.resolve(__dirname, '../public/index.html');
      const htmlBackupPath = path.resolve(__dirname, '../public/index.original.html');
      
      if (!fs.existsSync(htmlBackupPath) && fs.existsSync(htmlPath)) {
        fs.copyFileSync(htmlPath, htmlBackupPath);

      }
      
      // Controlla se esiste un template HTML personalizzato per questo brand
      const customHtmlPath = path.resolve(__dirname, `../temp/${brand.toLowerCase()}/staging/index.html`);
      
      if (fs.existsSync(customHtmlPath)) {
        // Usa il template personalizzato se esiste
        fs.copyFileSync(customHtmlPath, htmlPath);

      } else {
        // Altrimenti, usa la gestione dei commenti
        const htmlContent = fs.readFileSync(htmlBackupPath, 'utf8');
        
        // Modifica l'HTML in base al brand
        let newHtmlContent = htmlContent;
        
        // Rimuovi tutti i commenti condizionali
        newHtmlContent = uncommenterHTML(newHtmlContent, brand);
        
        // Scrivi il nuovo HTML
        fs.writeFileSync(htmlPath, newHtmlContent);

      }
      
      // 4. Esegui il build

      
      // MODIFICATO: Usa npx per eseguire react-scripts direttamente
      execSync('npx react-scripts build', { 
        stdio: 'inherit',
        shell: true 
      });
      
      // 5. Copia i file nella directory di destinazione
      const targetDir = path.resolve(__dirname, `../dist/${brandLower}`);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      
      // Copia i file di build nella directory target
      const buildDir = path.resolve(__dirname, '../build');
      if (fs.existsSync(buildDir)) {
        // Usa un metodo compatibile con Windows per copiare
        const copyBuildFiles = (src, dest) => {
          if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
          }
          
          const entries = fs.readdirSync(src, { withFileTypes: true });
          
          for (const entry of entries) {
            const srcPath = path.join(src, entry.name);
            const destPath = path.join(dest, entry.name);
            
            if (entry.isDirectory()) {
              copyBuildFiles(srcPath, destPath);
            } else {
              fs.copyFileSync(srcPath, destPath);
            }
          }
        };
        
        copyBuildFiles(buildDir, targetDir);

      } else {
        console.error(`Directory build non trovata`);
        return false;
      }
      
      return true;
    } catch (error) {
      console.error(`Errore durante il build di ${brand}:`, error);
      return false;
    }
  }
  
  // Funzione per rimuovere i commenti condizionali
 // Funzione per rimuovere i commenti condizionali
function uncommenterHTML(html, brand) {
    // Normalizza il nome del brand per la ricerca
    const brandForComment = brand.replace('_AND_', ' & '); // per YOU & SAFILO
    
    const sections = {
      'ARSHADES': '<!-- ---------------- APPCLIP ARSHADES --------------------------------------->',
      'SAFILO': '<!-- -------------------APPCLIP SAFILO ------------------------------------- -->',
      'BOSS': '<!-- -------------------APPCLIP BOSS ------------------------------------- -->',
      'HUGO': '<!-- -------------------APPCLIP HUGO ------------------------------------- -->',
      'YOU_AND_SAFILO': '<!-- -------------------APPCLIP YOU & SAFILO ------------------------------------- -->',
      'SMITH': '<!-- -------------------APP SMITH ------------------------------------- -->'
    };
    
    // Se il brand non è presente nelle sezioni, aggiungiamolo
    if (!sections[brand] && !sections[brandForComment]) {
      console.warn(`Attenzione: sezione HTML non trovata per il brand ${brand}. Utilizzo della sezione predefinita.`);
      sections[brand] = `<!-- -------------------APP ${brand} ------------------------------------- -->`;
    }
    
    // Sostituisci le sezioni commentate con quelle non commentate per il brand attivo
    let result = html;
    
    // Aggiungiamo dynamic tag meta per il brand attivo
    const brandMetaTag = `<meta name="brand" content="${brand}" />`;
    if (!result.includes(brandMetaTag)) {
      result = result.replace('</title>', `</title>\n  ${brandMetaTag}`);
    }
    
    for (const [sectionBrand, startComment] of Object.entries(sections)) {
      // Trova l'indice del commento di inizio
      const startIndex = result.indexOf(startComment);
      if (startIndex === -1) continue;
      
      // Trova il commento di fine per quella sezione
      let endIndex;
      const nextSectionStart = Object.values(sections)
        .filter(comment => comment !== startComment)
        .map(comment => result.indexOf(comment, startIndex + startComment.length))
        .filter(index => index !== -1)
        .sort((a, b) => a - b)[0];
      
      if (nextSectionStart) {
        endIndex = result.lastIndexOf('-->', nextSectionStart);
      } else {
        // Se non ci sono altre sezioni, cerca l'ultimo commento prima di <!--SAME CODE-->
        const sameCodeIndex = result.indexOf('<!--SAME CODE-->');
        endIndex = sameCodeIndex !== -1 
          ? result.lastIndexOf('-->', sameCodeIndex) 
          : result.indexOf('-->', startIndex + startComment.length);
      }
      
      if (endIndex === -1) continue;
      
      // Estrai la sezione commentata
      const commentedSection = result.substring(startIndex, endIndex + 3);
      
      // Se questa è la sezione del brand attivo, rimuovi i commenti
      if (sectionBrand === brandForComment || (sectionBrand === brand)) {
        const uncommentedSection = commentedSection
          .replace(startComment, '')
          .replace('-->', '')
          .replace('<!--', '');
        
        result = result.replace(commentedSection, uncommentedSection);
      } else {
        // Altrimenti, commenta tutto il contenuto
        const completelyCommentedSection = `${startComment}<!-- -->${'<!-- ' + commentedSection.substring(startComment.length, commentedSection.length - 3) + ' -->'}-->`;
        result = result.replace(commentedSection, completelyCommentedSection);
      }
    }
    
    return result;
  }
  
  // Ripristina i file originali
  function restoreOriginalFiles() {
    const constantsPath = path.resolve(__dirname, '../src/Utils/constant.js');
    const constantsBackupPath = path.resolve(__dirname, '../src/Utils/constant.original.js');
    const htmlPath = path.resolve(__dirname, '../public/index.html');
    const htmlBackupPath = path.resolve(__dirname, '../public/index.original.html');
    
    if (fs.existsSync(constantsBackupPath)) {
      fs.copyFileSync(constantsBackupPath, constantsPath);

    }
    
    if (fs.existsSync(htmlBackupPath)) {
      fs.copyFileSync(htmlBackupPath, htmlPath);

    }
  }
  
  // Esegui build per tutti i brand selezionati
// Esegui build per tutti i brand selezionati
async function buildAll() {
    try {
      // Genera prima le configurazioni

      execSync(`node "${path.join(__dirname, 'generate-config.js')}" ${selectedBrands.join(' ')}`, { 
        stdio: 'inherit',
        shell: true
      });
      
      // Genera i template HTML

      execSync(`node "${path.join(__dirname, 'enhance-html-config.js')}" ${selectedBrands.join(' ')}`, { 
        stdio: 'inherit',
        shell: true
      });
      
      // Esegui build per ogni brand
      const results = [];
      for (const brand of selectedBrands) {
        const success = await buildBrand(brand);
        results.push({ brand, success });
      }
      
      // Ripristina i file originali
      restoreOriginalFiles();
      
      // Mostra il resoconto

      for (const { brand, success } of results) {

      }

      for (const brand of selectedBrands) {
        const brandLower = brand.toLowerCase().replace('_and_', 'and');

      }
    } catch (error) {
      console.error('Errore nel processo di build:', error);
      restoreOriginalFiles();
    }
  }
  
  // Avvia il processo di build
  buildAll();