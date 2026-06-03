import { chromium } from 'playwright';

export async function scrapeLinkedIn(url) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    locale: 'pt-BR',
    viewport: { width: 1280, height: 800 }
  });

  // Inject li_at cookie if set in environment
  const liAtCookie = process.env.LINKEDIN_LI_AT;
  if (liAtCookie) {
    await context.addCookies([
      {
        name: 'li_at',
        value: liAtCookie,
        domain: '.linkedin.com',
        path: '/',
        httpOnly: true,
        secure: true,
        sameSite: 'None'
      }
    ]);
  }

  const page = await context.newPage();
  
  try {
    // Normalizar link para o formato simplificado view se possível
    let targetUrl = url;
    const match = url.match(/linkedin\.com\/jobs\/view\/(\d+)/);
    if (match) {
      targetUrl = `https://www.linkedin.com/jobs/view/${match[1]}/`;
    }

    await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Check for login wall
    const currentUrl = page.url();
    if (currentUrl.includes('linkedin.com/signup') || currentUrl.includes('linkedin.com/login')) {
      if (liAtCookie) {
        throw new Error('O cookie LINKEDIN_LI_AT expirou ou é inválido. Atualize-o no seu arquivo .env.local.');
      } else {
        throw new Error('Acesse esta vaga autenticado. Configure a variável LINKEDIN_LI_AT no seu arquivo .env.local.');
      }
    }

    // Aguardar seletores de descrição carregar (autenticado ou público)
    try {
      await page.waitForSelector('.jobs-description, .show-more-less-html__markup, .jobs-description__content', { timeout: 8000 });
    } catch (e) {
      console.log('Timeout esperando seletores padrão, continuando parsing...');
    }

    // Extrair dados usando avaliadores no navegador
    const jobData = await page.evaluate(() => {
      // 1. TÍTULO
      let title = '';
      const titleSelectors = [
        '.job-details-jobs-unified-top-card__job-title',
        '.jobs-unified-top-card__job-title h1',
        '.top-card-layout__title',
        '.topcard__title',
        'h1'
      ];
      for (const sel of titleSelectors) {
        const el = document.querySelector(sel);
        if (el && el.innerText.trim()) {
          title = el.innerText.trim();
          break;
        }
      }

      // 2. EMPRESA
      let company = '';
      const companySelectors = [
        '.job-details-jobs-unified-top-card__company-name',
        '.job-details-jobs-unified-top-card__company-name a',
        '.jobs-unified-top-card__company-name',
        '.topcard__org-name-link',
        '.top-card-layout__card .topcard__flavor',
        '.jobs-unified-top-card__company-name a'
      ];
      for (const sel of companySelectors) {
        const el = document.querySelector(sel);
        if (el && el.innerText.trim()) {
          company = el.innerText.trim();
          break;
        }
      }

      // 3. DESCRIÇÃO
      let description = '';
      const descSelectors = [
        '.jobs-description__content',
        '.jobs-description-content__text',
        '.show-more-less-html__markup',
        '.jobs-description'
      ];
      for (const sel of descSelectors) {
        const el = document.querySelector(sel);
        if (el && el.innerText.trim()) {
          // Usar textContent para manter quebras de linha limpas
          description = el.innerText.trim();
          break;
        }
      }

      return { title, company, description };
    });

    // Sanitizar títulos duplicados (comum em tags do LinkedIn)
    if (jobData.title) {
      const half = Math.floor(jobData.title.length / 2);
      const left = jobData.title.substring(0, half).trim();
      const right = jobData.title.substring(half).trim();
      if (left && left === right) {
        jobData.title = left;
      }
    }

    if (!jobData.company && !jobData.title) {
      throw new Error('Não foi possível extrair os dados da vaga. A página pode ter bloqueado o acesso.');
    }

    // Tentar estruturar alguns requisitos principais de forma heurística simples
    let requirements = '';
    if (jobData.description) {
      // Extrair linhas que parecem com requisitos
      const lines = jobData.description.split('\n');
      const reqKeywords = ['requisito', 'qualificação', 'desejável', 'experiência', 'conhecimento', 'requisitos', 'qualificações', 'requirements', 'skills', 'experience'];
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
          if (line.trim().startsWith('-') || line.trim().startsWith('*') || line.trim().match(/^\d+\./) || (line.trim().length > 10 && line.trim().length < 150)) {
            matched.push(line.trim());
            captureCount++;
            if (captureCount > 15) break; // limite
          } else {
            isCapturing = false;
          }
        }
      }
      requirements = matched.join('\n');
    }

    return {
      company: jobData.company || 'Empresa desconhecida',
      title: jobData.title || 'Vaga desconhecida',
      description: jobData.description || '',
      requirements: requirements || 'Requisitos não puderam ser extraídos automaticamente.',
      origin: 'LinkedIn',
      url
    };

  } finally {
    await browser.close();
  }
}
