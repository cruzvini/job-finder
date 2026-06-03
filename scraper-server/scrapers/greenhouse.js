import { chromium } from 'playwright';

export async function scrapeGreenhouse(url) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });

    // Aguardar carregamento da vaga
    try {
      await page.waitForSelector('#main, #content, .app-title, .heading', { timeout: 8000 });
    } catch (e) {
      console.log('Greenhouse timeout esperando seletores, prosseguindo...');
    }

    const jobData = await page.evaluate(() => {
      // 1. TÍTULO
      let title = '';
      const titleEl = document.querySelector('.app-title, h1.heading, h1');
      if (titleEl) {
        title = titleEl.innerText.trim();
      }

      // 2. EMPRESA
      let company = '';
      const companyEl = document.querySelector('.company-name, .company-name a, span.company-name');
      if (companyEl) {
        // Exemplo: "at Google" -> remover "at "
        company = companyEl.innerText.replace(/^\s*at\s+/i, '').trim();
      } else {
        // Tentar extrair do título da página
        const docTitle = document.title;
        if (docTitle.includes('at ')) {
          company = docTitle.split('at ').pop().trim();
        } else if (docTitle.includes('Job Application for ')) {
          // "Job Application for Senior QA at Vercel"
          const split = docTitle.split(' at ');
          if (split.length > 1) {
            company = split[1].trim();
          }
        }
      }

      // 3. DESCRIÇÃO
      let description = '';
      const descEl = document.querySelector('#content, #details, .job-board, #main, article');
      if (descEl) {
        description = descEl.innerText.trim();
      }

      return { title, company, description };
    });

    if (!jobData.title) {
      throw new Error('Não foi possível extrair dados estruturados deste link do Greenhouse.');
    }

    // Extração heurística simples de requisitos
    let requirements = '';
    if (jobData.description) {
      const lines = jobData.description.split('\n');
      const reqKeywords = ['requirement', 'qualification', 'skills', 'what you bring', 'requisito', 'experiência', 'conhecimento'];
      const matched = [];
      let isCapturing = false;
      let captureCount = 0;
      
      for (const line of lines) {
        const cleanLine = line.trim().toLowerCase();
        if (reqKeywords.some(kw => cleanLine.includes(kw)) && cleanLine.length < 50) {
          isCapturing = true;
          matched.push(line.trim());
          continue;
        }
        
        if (isCapturing) {
          if (line.trim().startsWith('-') || line.trim().startsWith('*') || line.trim().match(/^\d+\./) || (line.trim().length > 15 && line.trim().length < 150)) {
            matched.push(line.trim());
            captureCount++;
            if (captureCount > 15) break;
          } else {
            isCapturing = false;
          }
        }
      }
      requirements = matched.join('\n');
    }

    return {
      company: jobData.company || 'Empresa no Greenhouse',
      title: jobData.title || 'Vaga no Greenhouse',
      description: jobData.description || '',
      requirements: requirements || 'Requisitos não puderam ser extraídos automaticamente.',
      origin: 'Site da Empresa',
      url
    };

  } finally {
    await browser.close();
  }
}
