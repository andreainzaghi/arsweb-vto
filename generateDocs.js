const fs = require('fs');
const path = require('path');

// Percorso della cartella src del progetto React da documentare
const srcDir = 'C:/Users/inzag/OneDrive/Desktop/Spaarkly/ARS_WebVto/src';

// Percorso della cartella docs del progetto Docusaurus
const docsDir = 'C:/Users/inzag/OneDrive/Desktop/Spaarkly_2/ARS_Documentation/docs/arshades-developer/arshades-webvto';

function generateDocs(dir, docsPath) {
    fs.readdirSync(dir).forEach(file => {
        const filePath = path.join(dir, file);
        const docPath = path.join(docsPath, file.replace('.js', '.md'));

        if (fs.statSync(filePath).isDirectory()) {
            // Ricorsione per sottocartelle
            if (!fs.existsSync(docPath)) fs.mkdirSync(docPath);
            generateDocs(filePath, docPath);
        } else if (file.endsWith('.js')) {
            // Crea il file `.md` per ogni file `.js`
            const content = `---
title: ${file.replace('.js', '')}
---

# ${file.replace('.js', '')}

Descrizione del componente.

## Funzioni
- **EsempioFunzione**: Descrizione della funzione.`;
            
            fs.writeFileSync(docPath, content);
        }
    });
}

// Genera la documentazione
generateDocs(srcDir, docsDir);