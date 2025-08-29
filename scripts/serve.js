// scripts/serve.js
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');
const readline = require('readline');
const os = require('os');

// Crea interfaccia per input utente
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Definisci brand disponibili
const brands = ['SAFILO', 'ARSHADES', 'BOSS', 'HUGO', 'YOU_AND_SAFILO', 'SMITH'];

// Normalizza i nomi dei brand per i path delle directory
const normalizedBrands = brands.map(brand => ({
  name: brand,
  dir: brand.toLowerCase().replace('_and_', 'and')
}));

// Ottieni argomenti dalla linea di comando
const args = process.argv.slice(2);
const requestedBrand = args[0];

// Configurazione SSL
function getSSLOptions() {
  const certDir = path.resolve(__dirname, '../certificates');
  
  // Possibili nomi dei file di certificato
  const possibleCertFiles = [
    'server.cert', 'cert.pem', 'certificate.pem', 'server.crt', 'localhost.crt', 'ssl.crt'
  ];
  
  const possibleKeyFiles = [
    'server.key', 'key.pem', 'private-key.pem', 'localhost.key', 'ssl.key'
  ];
  
  let certFile = null;
  let keyFile = null;
  
  // Cerca i file di certificato
  for (const fileName of possibleCertFiles) {
    const filePath = path.join(certDir, fileName);
    if (fs.existsSync(filePath)) {
      certFile = filePath;
      break;
    }
  }
  
  // Cerca i file della chiave privata
  for (const fileName of possibleKeyFiles) {
    const filePath = path.join(certDir, fileName);
    if (fs.existsSync(filePath)) {
      keyFile = filePath;
      break;
    }
  }
  
  if (!certFile || !keyFile) {
    console.error('\n❌ Certificati SSL non trovati!');
    console.error(`Assicurati di avere i file di certificato nella directory: ${certDir}`);
    console.error('File cercati:');
    console.error('- Certificato:', possibleCertFiles.join(', '));
    console.error('- Chiave privata:', possibleKeyFiles.join(', '));
    console.error('\nPer generare certificati self-signed per localhost:');
    console.error('openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes');
    process.exit(1);
  }
  
  try {
    return {
      key: fs.readFileSync(keyFile),
      cert: fs.readFileSync(certFile)
    };
  } catch (error) {
    console.error('Errore nella lettura dei certificati SSL:', error);
    process.exit(1);
  }
}

// Funzione per ottenere l'indirizzo IP locale
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if ('IPv4' === iface.family && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

// Funzione per servire file statici
function serveStaticFile(filePath, contentType, response) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        // Se il file non esiste, prova a servire index.html (per SPA routing)
        const indexPath = path.dirname(filePath) + '/index.html';
        fs.readFile(indexPath, (err, content) => {
          if (err) {
            response.writeHead(404, {
              'Content-Type': 'text/plain',
              'Access-Control-Allow-Origin': '*'
            });
            response.end('File non trovato: ' + filePath);
          } else {
            response.writeHead(200, { 
              'Content-Type': 'text/html',
              'Access-Control-Allow-Origin': '*',
              'Cache-Control': 'no-cache, no-store, must-revalidate',
              'Pragma': 'no-cache',
              'Expires': '0'
            });
            response.end(content, 'utf-8');
          }
        });
      } else {
        response.writeHead(500, {
          'Content-Type': 'text/plain',
          'Access-Control-Allow-Origin': '*'
        });
        response.end('Errore del server: ' + error.code);
      }
    } else {
      response.writeHead(200, { 
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': contentType.includes('html') ? 'no-cache, no-store, must-revalidate' : 'max-age=3600'
      });
      response.end(content, 'utf-8');
    }
  });
}

// Mappa delle estensioni dei file ai tipi MIME
const contentTypeMap = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.otf': 'font/otf',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
  '.pdf': 'application/pdf'
};

// Funzione per servire un brand specifico
function serveBrand(brandDir) {
  const port = 5000;
  
  // Directory con i file statici
  const staticDir = path.resolve(__dirname, `../dist/${brandDir}`);
  
  // Verifica se la directory esiste
  if (!fs.existsSync(staticDir)) {
    console.error(`Build per ${brandDir} non trovato in ${staticDir}`);
    console.error(`Esegui prima "npm run build:${brandDir}"`);
    process.exit(1);
  }
  
  // Ottieni le opzioni SSL
  const sslOptions = getSSLOptions();
  
  // Crea server HTTPS
  const server = https.createServer(sslOptions, (request, response) => {
    // Gestisci CORS preflight requests
    if (request.method === 'OPTIONS') {
      response.writeHead(200, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      });
      response.end();
      return;
    }
    
    // Ottieni il percorso del file richiesto
    let filePath = staticDir + url.parse(request.url).pathname;
    
    // Se il percorso termina con '/', servi index.html
    if (filePath.endsWith('/')) {
      filePath += 'index.html';
    }
    
    // Ottieni l'estensione del file
    const extname = path.extname(filePath);
    const contentType = contentTypeMap[extname] || 'application/octet-stream';
    
    // Servi il file
    serveStaticFile(filePath, contentType, response);
  });
  
  server.listen(port, () => {
    const localIp = getLocalIP();
    const localUrl = `https://localhost:${port}`;
    const networkUrl = `https://${localIp}:${port}`;
}`);

  });
  
  // Gestione errori del server
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Porta ${port} già in uso. Prova a chiudere altre applicazioni o usa una porta diversa.`);
    } else if (err.code === 'EACCES') {
      console.error(`❌ Permessi insufficienti per usare la porta ${port}. Prova una porta > 1024.`);
    } else {
      console.error('❌ Errore del server:', err);
    }
    process.exit(1);
  });
}

// Logica principale
if (requestedBrand) {
  // Normalizza il nome del brand richiesto
  const brandDir = requestedBrand.toLowerCase().replace('_and_', 'and');
  
  // Verifica se il brand richiesto esiste
  const brandExists = normalizedBrands.find(b => b.dir === brandDir || b.name.toLowerCase() === brandDir.toLowerCase());
  
  if (brandExists) {
    serveBrand(brandDir);
  } else {
    console.error(`Brand "${requestedBrand}" non trovato o non supportato.`);
    console.error(`Brand supportati: ${brands.join(', ')}`);
    rl.close();
    process.exit(1);
  }
} else {
  // Se non è stato specificato un brand, mostra la lista e chiedi all'utente

  normalizedBrands.forEach((brand, index) => {

  });
  
  rl.question('\n📝 Inserisci il numero del brand: ', (answer) => {
    const selection = parseInt(answer, 10);
    
    if (isNaN(selection) || selection < 1 || selection > normalizedBrands.length) {
      console.error('❌ Selezione non valida');
      rl.close();
      return;
    }
    
    const selectedBrand = normalizedBrands[selection - 1];
    rl.close();
    serveBrand(selectedBrand.dir);
  });
}