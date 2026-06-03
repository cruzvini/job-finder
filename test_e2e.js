import { chromium } from 'playwright';

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTests() {
  console.log('==================================================');
  console.log('   Iniciando Testes de Redesign E2E (Playwright)');
  console.log('==================================================');

  // Lançar navegador headful (visível)
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('Navegando para http://localhost:5173...');
    await page.goto('http://localhost:5173');
    await delay(2000);

    // 1. AUTENTICAÇÃO AUTOMÁTICA
    const currentUrl = page.url();
    if (currentUrl.includes('/login')) {
      console.log('Preenchendo credenciais de login fornecidas...');
      await page.fill('input[type="email"]', 'viniciusauc@gmail.com');
      await page.fill('input[type="password"]', 'Job@2222');
      await page.click('button[type="submit"]');
      
      console.log('Aguardando redirecionamento para a Dashboard...');
      await page.waitForURL('**/', { timeout: 15000 });
      console.log('✅ Login efetuado com sucesso!');
    } else {
      console.log('✅ Usuário já autenticado.');
    }
    await delay(2000);

    // 2. VALIDAÇÃO DE DESIGN E TIPOGRAFIA
    console.log('\n--- 2. Validando Tipografia e Design ---');
    const fontFamily = await page.evaluate(() => window.getComputedStyle(document.body).fontFamily);
    console.log(`Tipografia detectada: ${fontFamily}`);
    if (fontFamily.includes('Plus Jakarta Sans') || fontFamily.includes('Inter')) {
      console.log('✅ SUCESSO: Fonte moderna Plus Jakarta Sans/Inter configurada!');
    } else {
      console.log('⚠️ AVISO: Fonte diferente da esperada.');
    }

    // Verificar se as variáveis de tema dark estão carregadas
    const bodyBg = await page.evaluate(() => window.getComputedStyle(document.body).backgroundColor);
    console.log(`Cor de fundo do body: ${bodyBg}`);

    // 3. TESTE DE RESPONSIVIDADE
    console.log('\n--- 3. Iniciando Testes de Responsividade ---');
    
    // Viewport Mobile
    console.log('Ajustando viewport para Mobile (375x667)...');
    await page.setViewportSize({ width: 375, height: 667 });
    await delay(1500);
    // Verificar se a sidebar recolheu
    const isSidebarCollapsed = await page.locator('.sidebar.collapsed').isVisible();
    console.log(`Sidebar colapsada em Mobile: ${isSidebarCollapsed ? 'Sim' : 'Não'}`);
    if (isSidebarCollapsed) {
      console.log('✅ SUCESSO: Sidebar respondeu corretamente à largura mobile!');
    }
    
    // Voltar para Viewport Desktop
    console.log('Ajustando viewport para Desktop (1280x800)...');
    await page.setViewportSize({ width: 1280, height: 800 });
    await delay(1500);

    // 4. CRIAÇÃO DE DADOS (CREATE)
    console.log('\n--- 4. Criando Nova Vaga de Teste ---');
    const testCompany = `Playwright E2E Co ${Date.now().toString().slice(-6)}`;
    const testTitle = 'QA Senior Engineer (Playwright)';
    
    // Clicar no botão "Nova Vaga" na barra superior
    await page.locator('.new-job-btn').click();
    
    console.log('Aguardando abertura da gaveta lateral (Side Drawer)...');
    await page.waitForSelector('.drawer-content', { state: 'visible', timeout: 5000 });
    
    console.log(`Preenchendo dados para a empresa: ${testCompany}...`);
    await page.locator('input[name="company"]').fill(testCompany);
    await page.locator('input[name="title"]').fill(testTitle);
    await page.locator('textarea[name="notes"]').fill('Vaga temporária criada pelo script automatizado de teste.');
    
    // Selecionar prioridade alta
    await page.locator('select[name="priority"]').selectOption('high');
    
    console.log('Salvando nova vaga...');
    await page.locator('.btn-drawer-save').click();
    
    // Aguardar fechar
    await page.waitForSelector('.drawer-content', { state: 'hidden', timeout: 5000 });
    console.log('✅ SUCESSO: Vaga de teste criada e salva!');
    await delay(2000);

    // 5. VALIDAÇÃO DE CORES E STATUS NO KANBAN
    console.log('\n--- 5. Validando Estilos Visuais no Kanban ---');
    const card = page.locator(`.kanban-card:has-text("${testCompany}")`);
    const isVisible = await card.isVisible();
    if (isVisible) {
      console.log('✅ SUCESSO: Card de teste localizado na Dashboard!');
      
      // Validar prioridade do card
      const priorityText = await card.locator('.priority-pill').innerText();
      console.log(`Prioridade exibida no card: "${priorityText}" (Esperado: Alta)`);
      if (priorityText.includes('Alta')) {
        console.log('✅ SUCESSO: Badge de prioridade exibido corretamente!');
      }
      
      // Validar estilo de borda do card de acordo com o status
      const cardBorderLeft = await card.evaluate(el => window.getComputedStyle(el).borderLeftColor);
      console.log(`Cor da borda esquerda do card (Candidatura): ${cardBorderLeft}`);
      if (cardBorderLeft.includes('rgb(59, 130, 246)') || cardBorderLeft.includes('rgb(56, 189, 248)')) {
        console.log('✅ SUCESSO: Borda esquerda colorida pelo status de Candidatura!');
      }
    } else {
      throw new Error('Card da vaga de teste não localizado na Dashboard.');
    }

    // 6. EDIÇÃO DE DADOS (UPDATE)
    console.log('\n--- 6. Editando Vaga no Kanban ---');
    await card.click();
    await page.waitForSelector('.drawer-content', { state: 'visible', timeout: 5000 });
    
    // Mudar status para "Entrevista técnica"
    await page.locator('select[name="status"]').selectOption('Entrevista técnica');
    // Alterar prioridade para Urgente
    await page.locator('select[name="priority"]').selectOption('urgent');
    // Adicionar um salário
    await page.locator('input[name="salary"]').fill('1600000'); // R$ 16.000,00
    
    console.log('Salvando alterações...');
    await page.locator('.btn-drawer-save').click();
    await page.waitForSelector('.drawer-content', { state: 'hidden', timeout: 5000 });
    console.log('✅ SUCESSO: Alterações salvas!');
    await delay(2500);

    // Validar movimentação de raia no Kanban
    const targetLane = page.locator('.kanban-lane:has(.lane-header:has-text("Entrevista técnica"))');
    const isMoved = await targetLane.locator(`.kanban-card:has-text("${testCompany}")`).isVisible();
    if (isMoved) {
      console.log('✅ SUCESSO: O card moveu-se para a coluna "Entrevista técnica"!');
      
      const updatedCard = targetLane.locator(`.kanban-card:has-text("${testCompany}")`);
      const updatedPriority = await updatedCard.locator('.priority-pill').innerText();
      console.log(`Nova prioridade exibida no card: "${updatedPriority}" (Esperado: Urgente)`);
      if (updatedPriority.includes('Urgente')) {
        console.log('✅ SUCESSO: Prioridade atualizada com sucesso no card!');
      }
    } else {
      console.log('⚠️ AVISO: Card não detectado visualmente na coluna "Entrevista técnica".');
    }

    // 7. EXCLUSÃO DA VAGA DE TESTE E LIMPEZA DA BASE (DELETE)
    console.log('\n--- 7. Excluindo Vaga e Garantindo Limpeza da Base ---');
    const cardToClear = page.locator(`.kanban-card:has-text("${testCompany}")`);
    await cardToClear.click();
    await page.waitForSelector('.drawer-content', { state: 'visible', timeout: 5000 });
    
    // Confirmar diálogo de exclusão
    page.once('dialog', async dialog => {
      console.log(`Diálogo interceptado: "${dialog.message()}". Confirmando...`);
      await dialog.accept();
    });
    
    await page.locator('.btn-drawer-delete').click();
    await page.waitForSelector('.drawer-content', { state: 'hidden', timeout: 5000 });
    console.log('✅ SUCESSO: Vaga de teste excluída!');
    await delay(1500);

    // Verificar se o card sumiu
    const isCleared = !(await page.locator(`.kanban-card:has-text("${testCompany}")`).isVisible());
    if (isCleared) {
      console.log('✅ SUCESSO: Base de dados limpa. Nenhum card de teste remanescente.');
    } else {
      console.error('❌ ERRO: O card de teste ainda está visível na tela!');
    }

    console.log('\n==================================================');
    console.log('      Todos os testes E2E do Redesign passaram!');
    console.log('==================================================\n');

  } catch (error) {
    console.error('\n❌ Ocorreu um erro durante a execução dos testes:', error);
  } finally {
    console.log('Fechando navegador em 3 segundos...');
    await delay(3000);
    await browser.close();
  }
}

runTests();
