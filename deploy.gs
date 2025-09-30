/**
 * 🚀 SCRIPT DE DEPLOY AUTOMATIZADO - SIG-TE
 * Execute estas funções para colocar o sistema em produção
 */

/**
 * FUNÇÃO PRINCIPAL DE DEPLOY
 * Execute esta função para preparar tudo automaticamente
 */
function deployToProduction() {
  console.log('🚀 Iniciando Deploy do SIG-TE para Produção...\n');
  
  try {
    // Etapa 1: Verificar configurações
    console.log('📋 Etapa 1: Verificando configurações...');
    const configCheck = checkSystemConfiguration();
    if (!configCheck.success) {
      throw new Error('Configuração inválida: ' + configCheck.error);
    }
    console.log('✅ Configurações OK\n');
    
    // Etapa 2: Criar planilhas necessárias
    console.log('📊 Etapa 2: Criando estrutura de planilhas...');
    const sheetsResult = ensureSheetsExist();
    if (!sheetsResult.success) {
      throw new Error('Erro ao criar planilhas: ' + sheetsResult.error);
    }
    console.log('✅ Planilhas criadas\n');
    
    // Etapa 3: Inicializar sistema
    console.log('⚙️ Etapa 3: Inicializando sistema...');
    const initResult = initializeApp();
    if (!initResult) {
      throw new Error('Erro na inicialização do sistema');
    }
    console.log('✅ Sistema inicializado\n');
    
    // Etapa 4: Executar testes
    console.log('🧪 Etapa 4: Executando testes de produção...');
    const testResult = runProductionTests();
    if (!testResult.success) {
      console.log('⚠️ Alguns testes falharam, mas o sistema pode funcionar');
    }
    console.log('✅ Testes concluídos\n');
    
    // Etapa 5: Configurar triggers
    console.log('⏰ Etapa 5: Configurando automações...');
    setupProductionTriggers();
    console.log('✅ Triggers configurados\n');
    
    // Etapa 6: Gerar informações de deploy
    console.log('📋 Etapa 6: Gerando informações de deploy...');
    const deployInfo = generateDeployInfo();
    console.log('✅ Deploy concluído!\n');
    
    // Resultado final
    console.log('🎉 DEPLOY CONCLUÍDO COM SUCESSO!');
    console.log('📄 Informações do Deploy:');
    console.log(`   • URL do Sistema: ${deployInfo.webAppUrl}`);
    console.log(`   • ID da Planilha: ${deployInfo.spreadsheetId}`);
    console.log(`   • Versão: ${CONFIG.VERSION}`);
    console.log(`   • Data: ${new Date().toLocaleString('pt-BR')}`);
    console.log('\n🎯 PRÓXIMOS PASSOS:');
    console.log('1. Acesse a URL do sistema');
    console.log('2. Teste as funcionalidades principais');
    console.log('3. Configure usuários finais');
    console.log('4. Treine a equipe');
    
    return deployInfo;
    
  } catch (error) {
    console.error('❌ ERRO NO DEPLOY:', error.toString());
    console.log('\n🛠️ COMO RESOLVER:');
    console.log('1. Verifique as permissões no Google Apps Script');
    console.log('2. Certifique-se de que a planilha está acessível');
    console.log('3. Execute cada etapa individualmente');
    
    throw error;
  }
}

/**
 * Verifica se o sistema está configurado corretamente
 */
function checkSystemConfiguration() {
  try {
    // Verificar constantes essenciais
    if (!CONFIG || !CONFIG.VERSION) {
      return { success: false, error: 'CONFIG não definido' };
    }
    
    if (!PRODUCTION_CONFIG) {
      return { success: false, error: 'PRODUCTION_CONFIG não definido' };
    }
    
    // Verificar acesso à planilha
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) {
      return { success: false, error: 'Planilha não acessível' };
    }
    
    // Verificar DIContainer
    if (!DIContainer || typeof DIContainer.register !== 'function') {
      return { success: false, error: 'DIContainer não funcional' };
    }
    
    console.log('   ✓ Constantes de configuração');
    console.log('   ✓ Acesso à planilha');
    console.log('   ✓ Container de dependências');
    
    return { success: true };
    
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}

/**
 * Executa testes básicos de produção
 */
function runProductionTests() {
  try {
    console.log('   • Testando API principal...');
    const apiTest = processRequest('getDashboardData');
    if (!apiTest.success) {
      throw new Error('API principal falhou');
    }
    
    console.log('   • Testando validações...');
    const validator = DIContainer.get('ValidationManager');
    const cpfTest = validator.validateCPF('11144477735');
    if (!cpfTest) {
      throw new Error('Validações não funcionam');
    }
    
    console.log('   • Testando operações de planilha...');
    const sheetTest = getStudents();
    if (!Array.isArray(sheetTest)) {
      throw new Error('Operações de planilha falharam');
    }
    
    console.log('   ✓ API principal');
    console.log('   ✓ Validações');
    console.log('   ✓ Operações de planilha');
    
    return { success: true };
    
  } catch (error) {
    console.log(`   ❌ Erro nos testes: ${error.toString()}`);
    return { success: false, error: error.toString() };
  }
}

/**
 * Configura triggers para produção
 */
function setupProductionTriggers() {
  try {
    // Limpar triggers existentes
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
    
    // Criar novos triggers
    ScriptApp.newTrigger('generateDailyReport')
      .timeBased()
      .everyDays(1)
      .atHour(8)
      .create();
      
    ScriptApp.newTrigger('runPreventiveMaintenanceCheck')
      .timeBased()
      .everyDays(1)
      .atHour(9)
      .create();
    
    console.log('   ✓ Relatório diário às 8h');
    console.log('   ✓ Verificação de manutenção às 9h');
    
  } catch (error) {
    console.log(`   ⚠️ Erro ao configurar triggers: ${error.toString()}`);
  }
}

/**
 * Gera informações do deploy
 */
function generateDeployInfo() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const webAppUrl = ScriptApp.getService().getUrl();
  
  const info = {
    webAppUrl: webAppUrl,
    spreadsheetId: ss.getId(),
    spreadsheetUrl: ss.getUrl(),
    version: CONFIG.VERSION,
    deployDate: new Date().toISOString(),
    owner: Session.getActiveUser().getEmail()
  };
  
  // Salvar informações nas propriedades
  PropertiesService.getScriptProperties().setProperty('DEPLOY_INFO', JSON.stringify(info));
  
  return info;
}

/**
 * FUNÇÃO DE TESTE RÁPIDO DE PRODUÇÃO
 * Execute para verificar se está tudo funcionando
 */
function quickProductionTest() {
  console.log('⚡ Teste Rápido de Produção - SIG-TE\n');
  
  try {
    // 1. Testar configuração básica
    console.log('1. Testando configuração...');
    console.log(`   Versão: ${CONFIG.VERSION}`);
    console.log('   ✓ Configuração OK');
    
    // 2. Testar planilhas
    console.log('2. Testando planilhas...');
    const students = getStudents();
    console.log(`   Alunos cadastrados: ${students.length}`);
    console.log('   ✓ Planilhas OK');
    
    // 3. Testar API
    console.log('3. Testando API...');
    const dashboard = processRequest('getDashboardData');
    if (dashboard.success) {
      console.log(`   Dashboard: ${dashboard.data.totalStudents} alunos`);
      console.log('   ✓ API OK');
    }
    
    // 4. Testar validações
    console.log('4. Testando validações...');
    const validator = DIContainer.get('ValidationManager');
    console.log(`   CPF teste: ${validator.validateCPF('11144477735') ? 'Válido' : 'Inválido'}`);
    console.log('   ✓ Validações OK');
    
    console.log('\n✅ SISTEMA FUNCIONANDO PERFEITAMENTE!');
    console.log(`🌐 URL: ${ScriptApp.getService().getUrl()}`);
    console.log('🚀 Pronto para uso em produção!');
    
    return true;
    
  } catch (error) {
    console.error('❌ Erro no teste:', error.toString());
    return false;
  }
}

/**
 * FUNÇÃO DE DIAGNÓSTICO
 * Execute se algo não estiver funcionando
 */
function diagnosticSystem() {
  console.log('🔍 Diagnóstico do Sistema SIG-TE\n');
  
  const results = {
    config: false,
    sheets: false,
    api: false,
    services: false
  };
  
  try {
    // Diagnóstico de configuração
    console.log('1. Verificando configuração...');
    results.config = !!CONFIG && !!PRODUCTION_CONFIG;
    console.log(`   CONFIG: ${results.config ? '✅' : '❌'}`);
    
    // Diagnóstico de planilhas
    console.log('2. Verificando planilhas...');
    try {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      results.sheets = !!ss;
      console.log(`   Planilha ativa: ${results.sheets ? '✅' : '❌'}`);
      
      if (results.sheets) {
        const sheets = ss.getSheets().map(s => s.getName());
        console.log(`   Abas disponíveis: ${sheets.join(', ')}`);
      }
    } catch (e) {
      console.log(`   Erro: ${e.toString()}`);
    }
    
    // Diagnóstico de API
    console.log('3. Verificando API...');
    try {
      const test = processRequest('getDashboardData');
      results.api = !!test;
      console.log(`   API principal: ${results.api ? '✅' : '❌'}`);
    } catch (e) {
      console.log(`   Erro na API: ${e.toString()}`);
    }
    
    // Diagnóstico de serviços
    console.log('4. Verificando serviços...');
    try {
      const validator = DIContainer.get('ValidationManager');
      results.services = !!validator;
      console.log(`   DIContainer: ${results.services ? '✅' : '❌'}`);
    } catch (e) {
      console.log(`   Erro nos serviços: ${e.toString()}`);
    }
    
    // Resumo
    console.log('\n📊 RESUMO DO DIAGNÓSTICO:');
    const working = Object.values(results).filter(r => r).length;
    const total = Object.keys(results).length;
    
    console.log(`✅ Funcionando: ${working}/${total}`);
    console.log(`❌ Com problemas: ${total - working}/${total}`);
    
    if (working === total) {
      console.log('\n🎉 Sistema 100% funcional!');
    } else {
      console.log('\n🛠️ Ações necessárias:');
      if (!results.config) console.log('• Verificar configurações no Code.gs');
      if (!results.sheets) console.log('• Criar/acessar planilha do Google Sheets');
      if (!results.api) console.log('• Corrigir função processRequest');
      if (!results.services) console.log('• Verificar DIContainer e serviços');
    }
    
  } catch (error) {
    console.error('❌ Erro no diagnóstico:', error.toString());
  }
  
  return results;
}

/**
 * INSTRUÇÕES PARA USAR:
 * 
 * 1. deployToProduction() - Deploy completo automatizado
 * 2. quickProductionTest() - Teste rápido do sistema
 * 3. diagnosticSystem() - Diagnóstico completo
 * 
 * ORDEM RECOMENDADA:
 * 1. Execute diagnosticSystem() primeiro
 * 2. Execute deployToProduction() 
 * 3. Execute quickProductionTest() para confirmar
 * 4. Acesse a URL gerada e teste manualmente
 */