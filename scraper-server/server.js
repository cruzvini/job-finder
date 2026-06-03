import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { scrapeLinkedIn } from './scrapers/linkedin.js';
import { scrapeGreenhouse } from './scrapers/greenhouse.js';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env file from the root directory
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const app = express();
const PORT = process.env.SCRAPER_PORT || 3001;

app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Generic Scraper fallback
async function scrapeGeneric(url) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    
    const data = await page.evaluate(() => {
      const title = document.title || '';
      const h1El = document.querySelector('h1');
      const h1Text = h1El ? h1El.innerText.trim() : '';
      
      // Try to estimate company name from URL domain
      let company = '';
      try {
        const urlObj = new URL(window.location.href);
        const parts = urlObj.hostname.replace('www.', '').split('.');
        company = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
      } catch (e) {}

      // Description is inner text of body minus script tags
      const bodyClone = document.body.cloneNode(true);
      const scripts = bodyClone.querySelectorAll('script, style, nav, footer, header');
      scripts.forEach(s => s.remove());
      const description = bodyClone.innerText.trim();

      return { title: h1Text || title, company, description };
    });

    return {
      company: data.company || 'Empresa desconhecida',
      title: data.title || 'Vaga desconhecida',
      description: data.description || '',
      requirements: 'Requisitos não puderam ser extraídos automaticamente.',
      origin: 'Outros',
      url
    };
  } finally {
    await browser.close();
  }
}

app.post('/api/scrape', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'URL é obrigatória.' });
  }

  console.log(`Iniciando scraping para a URL: ${url}`);
  
  try {
    let result;
    if (url.includes('linkedin.com')) {
      result = await scrapeLinkedIn(url);
    } else if (url.includes('greenhouse.io') || url.includes('boards.greenhouse.io')) {
      result = await scrapeGreenhouse(url);
    } else {
      console.log('URL não reconhecida como específica (LinkedIn/Greenhouse). Utilizando generic scraper...');
      result = await scrapeGeneric(url);
    }

    console.log(`Scraping finalizado com sucesso para: ${result.company} - ${result.title}`);
    return res.json(result);

  } catch (error) {
    console.error('Erro durante o scraping:', error);
    return res.status(500).json({ 
      error: 'Falha ao buscar detalhes da vaga.', 
      details: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`===========================================`);
  console.log(`Servidor local de Scraping rodando na porta ${PORT}`);
  console.log(`Acesse através de http://localhost:${PORT}`);
  console.log(`LinkedIn Cookie configurado: ${process.env.LINKEDIN_LI_AT ? 'SIM' : 'NÃO'}`);
  console.log(`===========================================`);
});
