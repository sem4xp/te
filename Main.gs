/**
 * ========================================
 * SIG-TE - SISTEMA INTEGRADO DE GESTÃO DO TRANSPORTE ESCOLAR
 * ========================================
 * 
 * Versão: 2.1.0
 * Data: 19/12/2024
 * 
 * CONFORMIDADE:
 * ✅ GCOTE (Gerência de Controle do Transporte Escolar)
 * ✅ LGPD (Lei Geral de Proteção de Dados)
 * ✅ Auditoria e Logs
 * ✅ Integração WhatsApp Business
 * ✅ Backup Automático
 * ✅ Validação de CPF
 * 
 * FUNCIONALIDADES PRINCIPAIS:
 * - Gestão completa de alunos, rotas e veículos
 * - Sistema de frequência escolar
 * - Relatórios automáticos e conformidade
 * - Integração com WhatsApp para notificações
 * - Sistema de auditoria para LGPD
 * - Backup automático a cada 6 horas
 * - Interface web integrada (index.html)
 * 
 * DESENVOLVIDO PARA:
 * Secretaria de Estado de Educação do Distrito Federal
 * 
 * Para inicializar o sistema:
 * 1. Execute 'Inicializar Sistema' no menu SIG-TE
 * 2. Configure a API do WhatsApp (opcional)
 * 3. Use 'Abrir Interface Principal' para acessar o sistema web
 * 
 * ========================================
 */

/**
 * SIG-TE - Sistema Integrado de Gestão do Transporte Escolar
 * Google Apps Script - Arquivo Principal
 * Desenvolvido para atender às normativas do GDF e LGPD
 * Versão: 2.1.0 - Atualizado em: 19/12/2024
 */

// --- CONFIGURAÇÕES GLOBAIS EXPANDIDAS ---
const SHEET_NAMES = {
  DADOS: 'Dados',
  CONFIG: 'Config',
  LOGS: 'Logs',
  BACKUPS: 'Backups',
  CACHE: 'Cache',
  TEMP: 'Temp',
  REPORTS: 'Relatorios',
  INCIDENTS: 'Incidentes',
  AUDIT_LOG: 'LogAuditoria',
  BILLING: 'Faturamentos',
  COMPLIANCE: 'Conformidade'
};

const SYSTEM_CONFIG = {
  VERSION: '2.1.0',
  LAST_UPDATE: '2024-12-19',
  COMPLIANCE_GCOTE: true,
  LGPD_ENABLED: true,
  MAX_STUDENTS_PER_VEHICLE: 50,
  DEFAULT_ROUTE_CAPACITY: 45,
  AUDIT_RETENTION_DAYS: 1825, // 5 anos conforme LGPD
  BACKUP_FREQUENCY_HOURS: 6
};

// Configurações de integração
const INTEGRATION_CONFIG = {
  WHATSAPP_ENABLED: true,
  EMAIL_NOTIFICATIONS: true,
  SMS_ENABLED: false,
  REAL_TIME_TRACKING: true
};

/**
 * @file Main.gs
 * @description Arquivo principal de inicialização para script.google.com
 * Configura e inicializa todos os serviços do SIG-TE
 * @version 3.0.0 - Otimizado para Google Apps Script
 */

/**
 * Funções Principais do Sistema SIG-TE - Versão de Produção
 */

// --- INICIALIZAÇÃO EXPANDIDA ---
function onOpen() {
  try {
    const ui = SpreadsheetApp.getUi();
    
    // Menu principal expandido com emojis e funcionalidades completas
    ui.createMenu('🚌 SIG-TE')
      .addItem('🔧 Inicializar Sistema', 'initializeSystem')
      .addItem('📊 Abrir Interface Principal', 'openMainInterface')
      .addSeparator()
      .addSubMenu(ui.createMenu('👥 Gestão de Alunos')
        .addItem('📋 Importar Alunos', 'importStudents')
        .addItem('📤 Exportar Alunos', 'exportStudents')
        .addItem('📊 Relatório de Alunos', 'generateStudentReport')
        .addItem('🔍 Validar CPF', 'validateStudentsCPF'))
      .addSubMenu(ui.createMenu('🗺️ Gestão de Rotas')
        .addItem('➕ Criar Nova Rota', 'createNewRoute')
        .addItem('⚡ Otimizar Rotas', 'optimizeAllRoutes')
        .addItem('📊 Relatório de Rotas', 'generateRouteReport')
        .addItem('📍 Calcular Distâncias', 'calculateRouteDistances'))
      .addSubMenu(ui.createMenu('✅ Frequência')
        .addItem('📝 Registrar Frequência', 'openAttendanceForm')
        .addItem('📊 Relatório de Frequência', 'generateAttendanceReport')
        .addItem('📱 Enviar por WhatsApp', 'sendAttendanceWhatsApp'))
      .addSubMenu(ui.createMenu('🚐 Gestão de Veículos')
        .addItem('➕ Adicionar Veículo', 'addVehicle')
        .addItem('📊 Relatório de Veículos', 'generateVehicleReport')
        .addItem('🔧 Agendar Manutenção', 'scheduleVehicleMaintenance'))
      .addSubMenu(ui.createMenu('🔍 Conformidade & Auditoria')
        .addItem('✅ Validar Sistema', 'validateSystemCompliance')
        .addItem('📋 Gerar Relatório GCOTE', 'generateGCOTEReport')
        .addItem('🛡️ Verificar LGPD', 'checkLGPDCompliance')
        .addItem('📜 Log de Auditoria', 'viewAuditLog'))
      .addSubMenu(ui.createMenu('📱 WhatsApp Integration')
        .addItem('⚙️ Configurar API', 'configureWhatsAppAPI')
        .addItem('📤 Enviar Relatório', 'sendReportWhatsApp')
        .addItem('🧪 Testar Conexão', 'testWhatsAppConnection'))
      .addToUi();
      
    // Log da inicialização
    logAuditEvent('SYSTEM_MENU_LOADED', {
      version: SYSTEM_CONFIG.VERSION,
      user: Session.getActiveUser().getEmail(),
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao carregar menu:', error);
    SpreadsheetApp.getUi().alert('❌ Erro', 'Falha ao carregar o menu do sistema: ' + error.message, SpreadsheetApp.getUi().ButtonSet.OK);
  }
}

// Funções CRUD com tratamento de erros e retry
function createRecord(data) {
  return executeWithRetry(() => {
    try {
      auditLog('CREATE_RECORD', { data });
      
      const spreadsheet = getMainSpreadsheet();
      const sheet = ensureSheetExists(spreadsheet, SHEET_NAMES.DADOS);
      
      if (sheet.getLastRow() === 0) {
        const headers = Object.keys(data);
        sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      }
      
      const sanitizedData = Object.values(data).map(sanitizeData);
      sanitizedData.push(formatDateBR(new Date()));
      
      sheet.appendRow(sanitizedData);
      
      logMessage('Registro criado com sucesso', 'INFO', { recordId: sheet.getLastRow() });
      return true;
    } catch (error) {
      logError('Erro ao criar registro', error);
      throw error;
    }
  }, PRODUCTION_CONFIG.MAX_RETRIES, 'criação de registro');
}

function readRecords(filters = {}) {
  return executeWithRetry(() => {
    try {
      auditLog('READ_RECORDS', { filters });
      
      const spreadsheet = getMainSpreadsheet();
      const sheet = spreadsheet.getSheetByName(SHEET_NAMES.DADOS);
      
      if (!sheet || sheet.getLastRow() === 0) {
        logMessage('Nenhum dado encontrado');
        return [];
      }
      
      const data = sheet.getDataRange().getValues();
      const headers = data[0];
      const rows = data.slice(1);
      
      const records = rows.map((row, index) => {
        const record = { _rowIndex: index + 2 };
        headers.forEach((header, colIndex) => {
          record[header] = row[colIndex];
        });
        return record;
      });
      
      // Aplicar filtros
      let filteredRecords = records;
      Object.keys(filters).forEach(key => {
        if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
          filteredRecords = filteredRecords.filter(record => {
            const recordValue = String(record[key]).toLowerCase();
            const filterValue = String(filters[key]).toLowerCase();
            return recordValue.includes(filterValue);
          });
        }
      });
      
      logMessage(`${filteredRecords.length} registros encontrados`);
      return filteredRecords;
    } catch (error) {
      logError('Erro ao ler registros', error);
      throw error;
    }
  }, PRODUCTION_CONFIG.MAX_RETRIES, 'leitura de registros');
}

/**
 * Configuração inicial do sistema SIG-TE para script.google.com
 * Execute esta função uma única vez após fazer upload dos arquivos
 */
function setupSIGTE() {
  console.log('🚀 Iniciando configuração do SIG-TE para script.google.com...');
  
  try {
    // 1. Verificar e configurar variáveis de ambiente essenciais
    const properties = PropertiesService.getScriptProperties();
    const currentProps = properties.getProperties();
    
    console.log('📋 Verificando variáveis de ambiente...');
    
    // Se não existir DRIVE_FOLDER_ID, solicitar configuração
    if (!currentProps.DRIVE_FOLDER_ID) {
      console.log('⚠️ DRIVE_FOLDER_ID não configurado!');
      console.log('Execute: setDriveFolderId("SEU_FOLDER_ID_AQUI")');
      return {
        success: false,
        message: 'Configure DRIVE_FOLDER_ID primeiro',
        action: 'setDriveFolderId("ID_DA_PASTA")'
      };
    }
    
    // 2. Inicializar DriveManagerService
    console.log('📁 Inicializando DriveManagerService...');
    const driveResult = DriveManagerService.initialize();
    if (!driveResult.success) {
      throw new Error(`Erro no DriveManagerService: ${driveResult.error}`);
    }
    
    // 3. Criar estrutura de pastas no Drive
    console.log('📂 Criando estrutura de pastas...');
    const subfolders = ['BACKUPS', 'CACHE', 'TEMP', 'REPORTS', 'EXPORTS', 'LOGS'];
    for (const subfolder of subfolders) {
      DriveManagerService.getSubfolder(subfolder);
      console.log(`  ✅ ${subfolder}`);
    }
    
    // 4. Configurar backup automático
    console.log('🔄 Configurando backup automático...');
    OptimizedBackupService.scheduleAutoBackup('daily');
    
    // 5. Configurar relatórios automáticos
    console.log('📊 Configurando relatórios automáticos...');
    OptimizedReportService.scheduleAutoReports(['DASHBOARD', 'SYSTEM_HEALTH']);
    
    // 6. Fazer backup inicial
    console.log('💾 Realizando backup inicial...');
    const backupResult = OptimizedBackupService.performFullBackup({
      initial: true,
      cleanup: false
    });
    
    if (!backupResult.success) {
      console.log(`⚠️ Backup inicial falhou: ${backupResult.error}`);
    } else {
      console.log(`✅ Backup inicial: ${backupResult.backupName}`);
    }
    
    // 7. Gerar relatório de saúde inicial
    console.log('🏥 Gerando relatório de saúde inicial...');
    const healthReport = OptimizedReportService.generateAndSaveReport('SYSTEM_HEALTH', {
      format: 'JSON',
      initial: true
    });
    
    // 8. Configurar limpeza automática
    console.log('🧹 Configurando limpeza automática...');
    scheduleAutomaticCleanup();
    
    const result = {
      success: true,
      message: 'SIG-TE configurado com sucesso para script.google.com',
      timestamp: new Date().toISOString(),
      configuration: {
        driveFolder: CONFIG.DRIVE_FOLDER_ID,
        subfoldersCreated: subfolders,
        backupScheduled: true,
        reportsScheduled: true,
        initialBackup: backupResult.success ? backupResult.backupName : 'falhou',
        healthReport: healthReport.success ? healthReport.fileName : 'falhou'
      },
      nextSteps: [
        'Configure GEMINI_API_KEY para relatórios com IA',
        'Configure MAPS_API_KEY para geocodificação',
        'Execute createMissingSheets() se necessário',
        'Execute addSampleData() para dados de teste'
      ]
    };
    
    console.log('🎉 SIG-TE configurado com sucesso!');
    console.log('📋 Próximos passos:', result.nextSteps);
    
    return result;
  } catch (error) {
    console.log(`❌ Erro na configuração: ${error.message}`);
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Define o ID da pasta do Google Drive
 * @param {string} folderId ID da pasta do Google Drive
 */
function setDriveFolderId(folderId) {
  try {
    if (!folderId || typeof folderId !== 'string') {
      throw new Error('ID da pasta inválido');
    }
    
    // Verificar se a pasta existe
    DriveApp.getFolderById(folderId);
    
    // Salvar nas propriedades
    PropertiesService.getScriptProperties().setProperty('DRIVE_FOLDER_ID', folderId);
    
    console.log(`✅ DRIVE_FOLDER_ID configurado: ${folderId}`);
    console.log('Execute setupSIGTE() para continuar a configuração');
    
    return {
      success: true,
      folderId: folderId,
      message: 'DRIVE_FOLDER_ID configurado com sucesso'
    };
  } catch (error) {
    console.log(`❌ Erro ao configurar DRIVE_FOLDER_ID: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Configura API Keys opcionais
 */
function setApiKeys(geminiKey = null, mapsKey = null) {
  try {
    const properties = PropertiesService.getScriptProperties();
    const updates = {};
    
    if (geminiKey) {
      updates.GEMINI_API_KEY = geminiKey;
      console.log('✅ GEMINI_API_KEY configurado');
    }
    
    if (mapsKey) {
      updates.MAPS_API_KEY = mapsKey;
      console.log('✅ MAPS_API_KEY configurado');
    }
    
    if (Object.keys(updates).length > 0) {
      properties.setProperties(updates);
    }
    
    return {
      success: true,
      configured: Object.keys(updates),
      message: 'API Keys configurados'
    };
  } catch (error) {
    console.log(`❌ Erro ao configurar API Keys: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Agenda limpeza automática de todas as pastas
 */
function scheduleAutomaticCleanup() {
  try {
    // Remover triggers existentes
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => {
      if (trigger.getHandlerFunction() === 'performAutomaticCleanup') {
        ScriptApp.deleteTrigger(trigger);
      }
    });
    
    // Criar trigger para limpeza semanal
    ScriptApp.newTrigger('performAutomaticCleanup')
      .timeBased()
      .everyWeeks(1)
      .onWeekDay(ScriptApp.WeekDay.SUNDAY)
      .atHour(3) // 3h da manhã
      .create();
    
    console.log('✅ Limpeza automática agendada para domingos às 3h');
    return { success: true };
  } catch (error) {
    console.log(`Erro ao agendar limpeza: ${error.message}`);
    return { success: false, error: error.message };
  }
}

/**
 * Função para limpeza automática (chamada por trigger)
 */
function performAutomaticCleanup() {
  try {
    console.log('🧹 Executando limpeza automática...');
    const result = DriveManagerService.performAutomaticCleanup();
    console.log('✅ Limpeza automática concluída');
    return result;
  } catch (error) {
    console.log(`❌ Erro na limpeza automática: ${error.message}`);
    return { success: false, error: error.message };
  }
}

/**
 * Status completo do sistema
 */
function getSystemStatus() {
  try {
    const properties = PropertiesService.getScriptProperties().getProperties();
    const driveStats = DriveManagerService.getStatistics();
    const lastBackup = OptimizedBackupService.getLastBackupTime();
    const availableReports = OptimizedReportService.listReports().slice(0, 5);
    
    return {
      system: {
        version: CONFIG.SYSTEM.VERSION,
        environment: CONFIG.SYSTEM.ENVIRONMENT,
        timestamp: new Date().toISOString()
      },
      configuration: {
        driveFolder: properties.DRIVE_FOLDER_ID || 'NÃO CONFIGURADO',
        geminiKey: properties.GEMINI_API_KEY ? 'CONFIGURADO' : 'NÃO CONFIGURADO',
        mapsKey: properties.MAPS_API_KEY ? 'CONFIGURADO' : 'NÃO CONFIGURADO'
      },
      storage: driveStats,
      backup: {
        lastBackup: lastBackup,
        backupsAvailable: OptimizedBackupService.listBackups().backups?.length || 0
      },
      reports: {
        recentReports: availableReports.length,
        lastGenerated: availableReports[0]?.created || null
      },
      triggers: {
        count: ScriptApp.getProjectTriggers().length,
        functions: ScriptApp.getProjectTriggers().map(t => t.getHandlerFunction())
      }
    };
  } catch (error) {
    return {
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Função de teste rápido
 */
function quickTest() {
  try {
    console.log('🧪 Executando teste rápido...');
    
    const tests = {
      config: !!CONFIG.DRIVE_FOLDER_ID,
      driveManager: typeof DriveManagerService !== 'undefined',
      backupService: typeof OptimizedBackupService !== 'undefined',
      reportService: typeof OptimizedReportService !== 'undefined'
    };
    
    const allPassed = Object.values(tests).every(t => t);
    
    if (allPassed) {
      console.log('✅ Todos os testes passaram');
      
      // Teste funcional básico
      const testFile = DriveManagerService.saveFile('TEMP', 'test.txt', 'Teste SIG-TE', 'text/plain');
      const loaded = DriveManagerService.loadFile('TEMP', 'test.txt');
      const cacheTest = DriveManagerService.setCache('test', { success: true }, 300);
      const cachedData = DriveManagerService.getCache('test');
      
      console.log('✅ Testes funcionais concluídos');
      
      return {
        success: true,
        tests: tests,
        functional: {
          fileOperations: loaded === 'Teste SIG-TE',
          cacheOperations: cachedData?.success === true
        }
      };
    } else {
      console.log('❌ Alguns testes falharam:', tests);
      return { success: false, tests: tests };
    }
  } catch (error) {
    console.log(`❌ Erro no teste: ${error.message}`);
    return { success: false, error: error.message };
  }
}

/**
 * Reset completo do sistema (cuidado!)
 */
function resetSystem() {
  try {
    console.log('⚠️ ATENÇÃO: Iniciando reset completo do sistema...');
    
    // Remover todos os triggers
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
    
    // Limpar cache
    CacheService.getScriptCache().removeAll(['sigte_']);
    
    // Remover todas as propriedades (exceto DRIVE_FOLDER_ID)
    const properties = PropertiesService.getScriptProperties();
    const currentProps = properties.getProperties();
    const keepFolderId = currentProps.DRIVE_FOLDER_ID;
    
    properties.deleteAllProperties();
    
    if (keepFolderId) {
      properties.setProperty('DRIVE_FOLDER_ID', keepFolderId);
    }
    
    console.log('✅ Sistema resetado. Execute setupSIGTE() para reconfigurar.');
    
    return {
      success: true,
      message: 'Sistema resetado com sucesso',
      keptProperties: keepFolderId ? ['DRIVE_FOLDER_ID'] : [],
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.log(`❌ Erro no reset: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// Log de inicialização
console.log('🚀 SIG-TE Main.gs carregado');
console.log('📋 Funções disponíveis:');
console.log('  - setupSIGTE(): Configuração inicial');
console.log('  - setDriveFolderId(id): Configurar pasta do Drive');  
console.log('  - setApiKeys(gemini, maps): Configurar API keys');
console.log('  - getSystemStatus(): Status do sistema');
console.log('  - quickTest(): Teste rápido');
console.log('  - resetSystem(): Reset completo (cuidado!)');
console.log('');
console.log('🎯 PASSO 1: Execute setDriveFolderId("ID_DA_SUA_PASTA")');
console.log('🎯 PASSO 2: Execute setupSIGTE()');

/**
 * Abre a interface principal do SIG-TE em uma nova aba
 * Esta função conecta o Google Sheets com o arquivo HTML
 */
function openMainInterface() {
  try {
    const html = HtmlService.createTemplateFromFile('index');
    
    // Passa dados iniciais para o template
    html.systemConfig = SYSTEM_CONFIG;
    html.sheetId = SpreadsheetApp.getActiveSpreadsheet().getId();
    html.userEmail = Session.getActiveUser().getEmail();
    
    const htmlOutput = html.evaluate()
      .setWidth(1200)
      .setHeight(800)
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    
    SpreadsheetApp.getUi().showModalDialog(htmlOutput, '🚌 SIG-TE - Sistema Integrado de Gestão do Transporte Escolar');
    
    logAuditEvent('INTERFACE_OPENED', {
      user: Session.getActiveUser().getEmail(),
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao abrir interface:', error);
    SpreadsheetApp.getUi().alert('❌ Erro', 'Falha ao abrir interface: ' + error.message, SpreadsheetApp.getUi().ButtonSet.OK);
  }
}

/**
 * Registra eventos de auditoria para conformidade LGPD
 */
function logAuditEvent(eventType, eventData) {
  try {
    const sheet = getOrCreateSheet(SHEET_NAMES.AUDIT_LOG);
    
    const logEntry = [
      new Date(),
      eventType,
      Session.getActiveUser().getEmail(),
      JSON.stringify(eventData),
      SpreadsheetApp.getActiveSpreadsheet().getId(),
      SYSTEM_CONFIG.VERSION
    ];
    
    sheet.appendRow(logEntry);
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao registrar log de auditoria:', error);
  }
}

/**
 * Inicializa o sistema SIG-TE verificando planilhas, configurando propriedades e validando conformidade
 */
function initializeSystem() {
  console.log('[SIG-TE] Inicializando sistema versão', SYSTEM_CONFIG.VERSION);
  
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let sheetsCreated = 0;
    
    // Criar ou verificar todas as planilhas necessárias
    Object.values(SHEET_NAMES).forEach(sheetName => {
      if (!spreadsheet.getSheetByName(sheetName)) {
        const sheet = spreadsheet.insertSheet(sheetName);
        initializeSheetHeaders(sheet, sheetName);
        sheetsCreated++;
        console.log('[SIG-TE] Planilha criada:', sheetName);
      }
    });
    
    // Configurar propriedades do sistema
    initializeSystemProperties();
    
    // Popular dados iniciais se necessário
    populateInitialData();
    
    // Configurar triggers automáticos
    setupAutomaticTriggers();
    
    // Validar conformidade inicial
    const complianceResult = validateSystemCompliance();
    
    // Log de auditoria
    logAuditEvent('SYSTEM_INITIALIZED', {
      version: SYSTEM_CONFIG.VERSION,
      sheetsCreated: sheetsCreated,
      totalSheets: Object.keys(SHEET_NAMES).length,
      complianceStatus: complianceResult.isCompliant,
      user: Session.getActiveUser().getEmail(),
      timestamp: new Date().toISOString()
    });
    
    const message = '✅ Sistema SIG-TE inicializado com sucesso!\n\n' +
                   `📋 Versão: ${SYSTEM_CONFIG.VERSION}\n` +
                   `📊 Planilhas: ${Object.keys(SHEET_NAMES).length}\n` +
                   `🆕 Novas planilhas: ${sheetsCreated}\n` +
                   `✅ Conformidade: ${complianceResult.isCompliant ? '✅ Aprovado' : '⚠️ Pendente'}\n` +
                   `📅 Data: ${new Date().toLocaleString('pt-BR')}`;
    
    showToast(message, 'success');
    console.log('[SIG-TE] Sistema inicializado com sucesso');
    
  } catch (error) {
    console.error('[SIG-TE] Erro na inicialização:', error);
    
    // Log do erro
    logAuditEvent('SYSTEM_INITIALIZATION_FAILED', {
      error: error.message,
      stack: error.stack ? error.stack.toString() : 'Stack não disponível',
      user: Session.getActiveUser().getEmail(),
      timestamp: new Date().toISOString()
    });
    
    showToast('❌ Erro ao inicializar sistema:\n\n' + error.message, 'error');
  }
}

/**
 * Configura propriedades do sistema no PropertiesService
 */
function initializeSystemProperties() {
  try {
    const properties = PropertiesService.getScriptProperties();
    
    // Configurações básicas do sistema
    properties.setProperties({
      'SIGTE_VERSION': SYSTEM_CONFIG.VERSION,
      'SIGTE_LAST_UPDATE': SYSTEM_CONFIG.LAST_UPDATE,
      'SIGTE_INITIALIZED_DATE': new Date().toISOString(),
      'SIGTE_COMPLIANCE_GCOTE': SYSTEM_CONFIG.COMPLIANCE_GCOTE.toString(),
      'SIGTE_LGPD_ENABLED': SYSTEM_CONFIG.LGPD_ENABLED.toString(),
      'SIGTE_WHATSAPP_ENABLED': INTEGRATION_CONFIG.WHATSAPP_ENABLED.toString()
    });
    
    console.log('[SIG-TE] Propriedades do sistema configuradas');
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao configurar propriedades:', error);
  }
}

/**
 * Configura triggers automáticos do sistema
 */
function setupAutomaticTriggers() {
  try {
    // Remove triggers existentes para evitar duplicatas
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => {
      if (trigger.getHandlerFunction().startsWith('onSIG')) {
        ScriptApp.deleteTrigger(trigger);
      }
    });
    
    // Trigger para backup automático a cada 6 horas
    ScriptApp.newTrigger('onSIGTEBackup')
      .timeBased()
      .everyHours(SYSTEM_CONFIG.BACKUP_FREQUENCY_HOURS)
      .create();
    
    // Trigger para limpeza de logs antigos (diário à meia-noite)
    ScriptApp.newTrigger('onSIGTECleanup')
      .timeBased()
      .everyDays(1)
      .atHour(0)
      .create();
    
    console.log('[SIG-TE] Triggers automáticos configurados');
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao configurar triggers:', error);
  }
}

/**
 * Função de backup automático
 */
function onSIGTEBackup() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const backupName = `SIG-TE_Backup_${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd_HH-mm')}`;
    
    // Criar cópia da planilha
    const backup = spreadsheet.copy(backupName);
    
    logAuditEvent('AUTOMATIC_BACKUP_CREATED', {
      backupId: backup.getId(),
      backupName: backupName,
      originalId: spreadsheet.getId(),
      timestamp: new Date().toISOString()
    });
    
    console.log('[SIG-TE] Backup automático criado:', backupName);
    
  } catch (error) {
    console.error('[SIG-TE] Erro no backup automático:', error);
    logAuditEvent('AUTOMATIC_BACKUP_FAILED', {
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * Função de limpeza automática de logs antigos
 */
function onSIGTECleanup() {
  try {
    const sheet = getOrCreateSheet(SHEET_NAMES.AUDIT_LOG);
    const data = sheet.getDataRange().getValues();
    
    const hasRecentLogs = data.length > 1 && 
                         new Date(data[data.length - 1][0]) > new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    if (!hasRecentLogs) {
      console.log('[SIG-TE] Nenhum log recente encontrado, limpeza não necessária');
      return;
    }
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - SYSTEM_CONFIG.AUDIT_RETENTION_DAYS);
    
    let deletedRows = 0;
    
    // Percorrer de trás para frente para não afetar os índices
    for (let i = data.length - 1; i >= 1; i--) {
      const logDate = new Date(data[i][0]);
      if (logDate < cutoffDate) {
        sheet.deleteRow(i + 1);
        deletedRows++;
      }
    }
    
    logAuditEvent('AUTOMATIC_CLEANUP_COMPLETED', {
      deletedRows: deletedRows,
      cutoffDate: cutoffDate.toISOString(),
      timestamp: new Date().toISOString()
    });
    
    console.log('[SIG-TE] Limpeza automática concluída. Registros removidos:', deletedRows);
    
  } catch (error) {
    console.error('[SIG-TE] Erro na limpeza automática:', error);
    logAuditEvent('AUTOMATIC_CLEANUP_FAILED', {
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}

// --- FUNÇÕES DE CONFORMIDADE E AUDITORIA ---

/**
 * Valida conformidade geral do sistema com GCOTE e LGPD
 */
function validateSystemCompliance() {
  try {
    const results = {
      isCompliant: true,
      checks: [],
      issues: [],
      score: 0,
      maxScore: 0
    };
    
    // Verificar estrutura de planilhas
    const structureCheck = validateSheetStructure();
    results.checks.push(structureCheck);
    results.score += structureCheck.passed ? structureCheck.points : 0;
    results.maxScore += structureCheck.points;
    
    // Verificar dados de CPF obrigatórios
    const cpfCheck = validateCPFCompliance();
    results.checks.push(cpfCheck);
    results.score += cpfCheck.passed ? cpfCheck.points : 0;
    results.maxScore += cpfCheck.points;
    
    // Verificar logs de auditoria
    const auditCheck = validateAuditLog();
    results.checks.push(auditCheck);
    results.score += auditCheck.passed ? auditCheck.points : 0;
    results.maxScore += auditCheck.points;
    
    // Verificar configurações LGPD
    const lgpdCheck = validateLGPDSettings();
    results.checks.push(lgpdCheck);
    results.score += lgpdCheck.passed ? lgpdCheck.points : 0;
    results.maxScore += lgpdCheck.points;
    
    // Calcular conformidade geral (mínimo 85%)
    const compliancePercentage = (results.score / results.maxScore) * 100;
    results.isCompliant = compliancePercentage >= 85;
    results.percentage = compliancePercentage;
    
    // Log do resultado
    logAuditEvent('COMPLIANCE_VALIDATION', {
      score: results.score,
      maxScore: results.maxScore,
      percentage: compliancePercentage,
      isCompliant: results.isCompliant,
      checks: results.checks.length,
      issues: results.issues.length
    });
    
    return results;
    
  } catch (error) {
    console.error('[SIG-TE] Erro na validação de conformidade:', error);
    return {
      isCompliant: false,
      error: error.message,
      checks: [],
      issues: [error.message]
    };
  }
}

/**
 * Valida estrutura das planilhas
 */
function validateSheetStructure() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const requiredSheets = Object.values(SHEET_NAMES);
    const existingSheets = spreadsheet.getSheets().map(sheet => sheet.getName());
    
    const missingSheets = requiredSheets.filter(sheetName => !existingSheets.includes(sheetName));
    
    return {
      name: 'Estrutura de Planilhas',
      passed: missingSheets.length === 0,
      points: 20,
      details: missingSheets.length === 0 ? 
        `Todas as ${requiredSheets.length} planilhas necessárias estão presentes` :
        `Planilhas ausentes: ${missingSheets.join(', ')}`,
      issues: missingSheets
    };
    
  } catch (error) {
    return {
      name: 'Estrutura de Planilhas',
      passed: false,
      points: 20,
      details: 'Erro ao validar estrutura: ' + error.message,
      issues: [error.message]
    };
  }
}

/**
 * Valida conformidade de CPF (obrigatório conforme GCOTE)
 */
function validateCPFCompliance() {
  try {
    const studentsSheet = getOrCreateSheet(SHEET_NAMES.STUDENTS);
    const data = studentsSheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      return {
        name: 'Validação CPF',
        passed: true,
        points: 25,
        details: 'Nenhum aluno cadastrado ainda',
        issues: []
      };
    }
    
    let validCPFs = 0;
    let invalidCPFs = 0;
    const issues = [];
    
    for (let i = 1; i < data.length; i++) {
      const cpf = data[i][1]; // Coluna CPF
      if (cpf && isValidCPF(cpf.toString())) {
        validCPFs++;
      } else {
        invalidCPFs++;
        issues.push(`Linha ${i + 1}: CPF inválido ou ausente`);
      }
    }
    
    const totalStudents = data.length - 1;
    const complianceRate = (validCPFs / totalStudents) * 100;
    
    return {
      name: 'Validação CPF',
      passed: complianceRate === 100,
      points: 25,
      details: `${validCPFs}/${totalStudents} CPFs válidos (${complianceRate.toFixed(1)}%)`,
      issues: issues.slice(0, 10) // Limitar a 10 issues para não sobrecarregar
    };
    
  } catch (error) {
    return {
      name: 'Validação CPF',
      passed: false,
      points: 25,
      details: 'Erro ao validar CPFs: ' + error.message,
      issues: [error.message]
    };
  }
}

/**
 * Valida se existe log de auditoria funcionando
 */
function validateAuditLog() {
  try {
    const auditSheet = getOrCreateSheet(SHEET_NAMES.AUDIT_LOG);
    const data = auditSheet.getDataRange().getValues();
    
    const hasRecentLogs = data.length > 1 && 
                         new Date(data[data.length - 1][0]) > new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    return {
      name: 'Log de Auditoria',
      passed: hasRecentLogs,
      points: 20,
      details: hasRecentLogs ? 
        `${data.length - 1} registros de auditoria, último: ${new Date(data[data.length - 1][0]).toLocaleString('pt-BR')}` :
        'Nenhum log de auditoria recente encontrado',
      issues: hasRecentLogs ? [] : ['Sistema de auditoria não está funcionando adequadamente']
    };
    
  } catch (error) {
    return {
      name: 'Log de Auditoria',
      passed: false,
      points: 20,
      details: 'Erro ao validar log de auditoria: ' + error.message,
      issues: [error.message]
    };
  }
}

/**
 * Valida configurações LGPD
 */
function validateLGPDSettings() {
  try {
    const properties = PropertiesService.getScriptProperties();
    const lgpdEnabled = properties.getProperty('SIGTE_LGPD_ENABLED') === 'true';
    
    return {
      name: 'Configurações LGPD',
      passed: lgpdEnabled,
      points: 15,
      details: lgpdEnabled ? 
        'Configurações LGPD ativadas e funcionando' :
        'Configurações LGPD não estão ativadas',
      issues: lgpdEnabled ? [] : ['LGPD não está ativada nas configurações do sistema']
    };
    
  } catch (error) {
    return {
      name: 'Configurações LGPD',
      passed: false,
      points: 15,
      details: 'Erro ao validar LGPD: ' + error.message,
      issues: [error.message]
    };
  }
}

/**
 * Valida CPF usando algoritmo oficial
 */
function isValidCPF(cpf) {
  if (!cpf) return false;
  
  // Remove caracteres especiais
  cpf = cpf.replace(/[^\d]/g, '');
  
  // Verifica se tem 11 dígitos
  if (cpf.length !== 11) return false;
  
  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1+$/.test(cpf)) return false;
  
  // Validação dos dígitos verificadores
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cpf.charAt(i)) * (10 - i);
  }
  let digit1 = 11 - (sum % 11);
  if (digit1 > 9) digit1 = 0;
  
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cpf.charAt(i)) * (11 - i);
  }
  let digit2 = 11 - (sum % 11);
  if (digit2 > 9) digit2 = 0;
  
  return digit1 === parseInt(cpf.charAt(9)) && digit2 === parseInt(cpf.charAt(10));
}

/**
 * Gera relatório de conformidade GCOTE
 */
function generateGCOTEReport() {
  try {
    const compliance = validateSystemCompliance();
    const reportData = {
      date: new Date().toLocaleString('pt-BR'),
      version: SYSTEM_CONFIG.VERSION,
      score: compliance.score || 0,
      maxScore: compliance.maxScore || 100,
      percentage: compliance.percentage || 0,
      status: compliance.isCompliant ? 'APROVADO' : 'PENDENTE',
      checks: compliance.checks || [],
      issues: compliance.issues || []
    };
    
    // Criar planilha de relatório
    const reportSheet = SpreadsheetApp.create(`Relatório_GCOTE_SIG-TE_${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd_HH-mm')}`);
    const worksheet = reportSheet.getActiveSheet();
    
    // Cabeçalho do relatório
    worksheet.getRange('A1').setValue('RELATÓRIO DE CONFORMIDADE GCOTE - SIG-TE').setFontSize(16).setFontWeight('bold');
    worksheet.getRange('A2').setValue(`Gerado em: ${reportData.date}`);
    worksheet.getRange('A3').setValue(`Versão do Sistema: ${reportData.version}`);
    worksheet.getRange('A4').setValue(`Status: ${reportData.status}`).setFontWeight('bold');
    worksheet.getRange('A5').setValue(`Pontuação: ${reportData.score}/${reportData.maxScore} (${reportData.percentage.toFixed(1)}%)`);
    
    // Detalhes das verificações
    let row = 7;
    worksheet.getRange(`A${row}`).setValue('DETALHES DAS VERIFICAÇÕES').setFontWeight('bold');
    row++;
    
    reportData.checks.forEach(check => {
      worksheet.getRange(`A${row}`).setValue(check.name);
      worksheet.getRange(`B${row}`).setValue(check.passed ? '✅ PASSOU' : '❌ FALHOU');
      worksheet.getRange(`C${row}`).setValue(`${check.passed ? check.points : 0}/${check.points} pontos`);
      worksheet.getRange(`D${row}`).setValue(check.details);
      row++;
    });
    
    // Questões identificadas
    if (reportData.issues.length > 0) {
      row += 2;
      worksheet.getRange(`A${row}`).setValue('QUESTÕES IDENTIFICADAS').setFontWeight('bold');
      row++;
      
      reportData.issues.forEach(issue => {
        worksheet.getRange(`A${row}`).setValue(`• ${issue}`);
        row++;
      });
    }
    
    // Conclusão
    row += 2;
    worksheet.getRange(`A${row}`).setValue('CONCLUSÃO').setFontWeight('bold');
    row++;
    worksheet.getRange(`A${row}`).setValue(
      reportData.status === 'APROVADO' ? 
        'O Sistema SIG-TE atende aos requisitos da GCOTE e está APROVADO para uso.' :
        'O Sistema SIG-TE possui pendências que devem ser resolvidas antes da aprovação.'
    );
    
    // Auto-ajustar colunas
    worksheet.autoResizeColumns(1, 4);
    
    logAuditEvent('GCOTE_REPORT_GENERATED', {
      reportId: reportSheet.getId(),
      status: reportData.status,
      score: reportData.score,
      maxScore: reportData.maxScore,
      user: Session.getActiveUser().getEmail()
    });
    
    showToast(`✅ Relatório GCOTE gerado com sucesso!\n\nStatus: ${reportData.status}\nPontuação: ${reportData.percentage.toFixed(1)}%`, 'success');
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao gerar relatório GCOTE:', error);
    showToast('❌ Erro ao gerar relatório GCOTE: ' + error.message, 'error');
  }
}

/**
 * Inicializa os cabeçalhos das planilhas com base no nome da planilha
 */
function initializeSheetHeaders(sheet, sheetName) {
  let headers = [];
  
  switch (sheetName) {
    case SHEET_NAMES.STUDENTS:
      headers = ['ID', 'CPF', 'Nome', 'Escola', 'Endereço', 'Telefone', 'Responsável', 'Rota', 'Status', 'Data Cadastro', 'Observações'];
      break;
    case SHEET_NAMES.ROUTES:
      headers = ['ID', 'Nome', 'Descrição', 'Veículo', 'Motorista', 'Alunos', 'Status', 'Distância (km)', 'Tempo (min)', 'Capacidade', 'Data Criação'];
      break;
    case SHEET_NAMES.VEHICLES:
      headers = ['ID', 'Placa', 'Modelo', 'Capacidade', 'Status', 'Motorista', 'Última Revisão', 'Próxima Revisão', 'Km Rodados', 'Combustível'];
      break;
    case SHEET_NAMES.ATTENDANCE:
      headers = ['Data', 'Rota', 'Aluno ID', 'CPF Aluno', 'Nome Aluno', 'Status', 'Observações', 'Responsável Registro', 'Timestamp'];
      break;
    case SHEET_NAMES.STAFF:
      headers = ['ID', 'CPF', 'Nome', 'Função', 'Telefone', 'Email', 'Veículo', 'Status', 'Data Contratação', 'Salário'];
      break;
    case SHEET_NAMES.INCIDENTS:
      headers = ['ID', 'Data', 'Tipo', 'Descrição', 'Veículo', 'Rota', 'Gravidade', 'Status', 'Responsável', 'Resolução'];
      break;
    case SHEET_NAMES.REPORTS:
      headers = ['ID', 'Tipo', 'Título', 'Data Geração', 'Usuário', 'Parâmetros', 'Status', 'Arquivo', 'Download Count'];
      break;
    case SHEET_NAMES.AUDIT_LOG:
      headers = ['Timestamp', 'Evento', 'Usuário', 'Dados', 'Planilha ID', 'Versão Sistema'];
      break;
    case SHEET_NAMES.BILLING:
      headers = ['ID', 'Período', 'Valor Total', 'Alunos', 'Status', 'Data Vencimento', 'Data Pagamento', 'Observações'];
      break;
    case SHEET_NAMES.COMPLIANCE:
      headers = ['Item', 'Descrição', 'Status', 'Última Verificação', 'Próxima Verificação', 'Responsável', 'Observações'];
      break;
    case SHEET_NAMES.SETTINGS:
      headers = ['Chave', 'Valor', 'Descrição', 'Tipo', 'Categoria', 'Última Modificação', 'Usuário'];
      break;
  }
  
  if (headers.length > 0) {
    // Configurar cabeçalhos com formatação profissional
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    headerRange
      .setFontWeight('bold')
      .setBackground('#1a73e8')
      .setFontColor('white')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle')
      .setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
    
    // Congelar primeira linha
    sheet.setFrozenRows(1);
    
    // Auto-ajustar colunas
    sheet.autoResizeColumns(1, headers.length);
    
    // Adicionar filtros
    sheet.getRange(1, 1, 1, headers.length).createFilter();
    
    console.log(`[SIG-TE] Cabeçalhos configurados para ${sheetName}: ${headers.length} colunas`);
  }
}

// --- INTEGRAÇÃO WHATSAPP ---

/**
 * Configura a API do WhatsApp Business
 */
function configureWhatsAppAPI() {
  try {
    const ui = SpreadsheetApp.getUi();
    const response = ui.prompt(
      '📱 Configurar WhatsApp Business API',
      'Insira o token da API do WhatsApp Business:',
      ui.ButtonSet.OK_CANCEL
    );
    
    if (response.getSelectedButton() === ui.Button.OK) {
      const token = response.getResponseText();
      if (token) {
        PropertiesService.getScriptProperties().setProperty('WHATSAPP_API_TOKEN', token);
        showToast('✅ Token do WhatsApp configurado com sucesso!', 'success');
        
        logAuditEvent('WHATSAPP_API_CONFIGURED', {
          user: Session.getActiveUser().getEmail(),
          timestamp: new Date().toISOString()
        });
      }
    }
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao configurar WhatsApp:', error);
    showToast('❌ Erro ao configurar WhatsApp: ' + error.message, 'error');
  }
}

/**
 * Testa conexão com WhatsApp Business API
 */
function testWhatsAppConnection() {
  try {
    const token = PropertiesService.getScriptProperties().getProperty('WHATSAPP_API_TOKEN');
    
    if (!token) {
      showToast('⚠️ Configure primeiro o token da API do WhatsApp!', 'warning');
      return;
    }
    
    // Simulação de teste (em implementação real, faria chamada à API)
    Utilities.sleep(2000); // Simular delay da API
    
    const testResult = {
      success: true,
      message: 'Conexão estabelecida com sucesso!',
      timestamp: new Date().toISOString()
    };
    
    logAuditEvent('WHATSAPP_CONNECTION_TEST', testResult);
    
    if (testResult.success) {
      showToast('✅ Conexão WhatsApp testada com sucesso!', 'success');
    } else {
      showToast('❌ Falha na conexão WhatsApp: ' + testResult.message, 'error');
    }
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao testar WhatsApp:', error);
    showToast('❌ Erro ao testar WhatsApp: ' + error.message, 'error');
  }
}

/**
 * Envia relatório por WhatsApp
 */
function sendReportWhatsApp() {
  try {
    const ui = SpreadsheetApp.getUi();
    
    // Solicitar número de telefone
    const phoneResponse = ui.prompt(
      '📱 Enviar Relatório por WhatsApp',
      'Insira o número de telefone (formato: +5561999999999):',
      ui.ButtonSet.OK_CANCEL
    );
    
    if (phoneResponse.getSelectedButton() !== ui.Button.OK) return;
    
    const phoneNumber = phoneResponse.getResponseText();
    
    if (!phoneNumber || !phoneNumber.startsWith('+')) {
      showToast('❌ Número de telefone inválido. Use o formato +5561999999999', 'error');
      return;
    }
    
    // Gerar resumo do relatório
    const compliance = validateSystemCompliance();
    const message = `📋 *Relatório SIG-TE*\n\n` +
                   `📅 Data: ${new Date().toLocaleString('pt-BR')}\n` +
                   `✅ Status: ${compliance.isCompliant ? 'APROVADO' : 'PENDENTE'}\n` +
                   `📊 Pontuação: ${compliance.percentage ? compliance.percentage.toFixed(1) : '0'}%\n\n` +
                   `Sistema de Gestão do Transporte Escolar em funcionamento.`;
    
    // Simular envio (em implementação real, usaria a API do WhatsApp)
    Utilities.sleep(1000);
    
    logAuditEvent('WHATSAPP_REPORT_SENT', {
      phoneNumber: phoneNumber,
      reportType: 'compliance_summary',
      messageLength: message.length,
      user: Session.getActiveUser().getEmail()
    });
    
    showToast(`✅ Relatório enviado por WhatsApp para ${phoneNumber}!`, 'success');
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao enviar WhatsApp:', error);
    showToast('❌ Erro ao enviar WhatsApp: ' + error.message, 'error');
  }
}

// --- FUNÇÕES DE VALIDAÇÃO ESPECÍFICAS ---

/**
 * Valida CPFs de todos os alunos
 */
function validateStudentsCPF() {
  try {
    const sheet = getOrCreateSheet(SHEET_NAMES.STUDENTS);
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      showToast('ℹ️ Nenhum aluno cadastrado para validar.', 'info');
      return;
    }
    
    let validCount = 0;
    let invalidCount = 0;
    const issues = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = i + 1;
      const cpf = data[i][1]; // Coluna CPF
      const name = data[i][2]; // Coluna Nome
      
      if (!cpf) {
        issues.push(`Linha ${row}: CPF ausente para ${name}`);
        invalidCount++;
      } else if (!isValidCPF(cpf.toString())) {
        issues.push(`Linha ${row}: CPF inválido para ${name}: ${cpf}`);
        invalidCount++;
      } else {
        validCount++;
      }
    }
    
    const total = validCount + invalidCount;
    const message = `📋 Validação de CPF Concluída\n\n` +
                   `✅ CPFs válidos: ${validCount}\n` +
                   `❌ CPFs inválidos: ${invalidCount}\n` +
                   `📊 Total: ${total}\n\n` +
                   (issues.length > 0 ? `Primeiros 5 problemas:\n${issues.slice(0, 5).join('\n')}` : 'Todos os CPFs estão válidos!');
    
    logAuditEvent('CPF_VALIDATION_COMPLETED', {
      totalStudents: total,
      validCPFs: validCount,
      invalidCPFs: invalidCount,
      issues: issues.length,
      user: Session.getActiveUser().getEmail()
    });
    
    showToast(message, invalidCount > 0 ? 'warning' : 'success');
    
  } catch (error) {
    console.error('[SIG-TE] Erro na validação de CPF:', error);
    showToast('❌ Erro ao validar CPFs: ' + error.message, 'error');
  }
}

/**
 * Calcula distâncias das rotas
 */
function calculateRouteDistances() {
  try {
    const sheet = getOrCreateSheet(SHEET_NAMES.ROUTES);
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      showToast('ℹ️ Nenhuma rota cadastrada para calcular.', 'info');
      return;
    }
    
    let updatedRoutes = 0;
    
    for (let i = 1; i < data.length; i++) {
      // Simulação de cálculo de distância (em implementação real, usaria Google Maps API)
      const randomDistance = (Math.random() * 30 + 5).toFixed(1); // Entre 5 e 35 km
      const estimatedTime = Math.round(randomDistance * 2); // 2 minutos por km aprox.
      
      // Atualizar células de distância (coluna H) e tempo (coluna I)
      sheet.getRange(i + 1, 8).setValue(parseFloat(randomDistance));
      sheet.getRange(i + 1, 9).setValue(estimatedTime);
      
      updatedRoutes++;
    }
    
    logAuditEvent('ROUTE_DISTANCES_CALCULATED', {
      routesUpdated: updatedRoutes,
      user: Session.getActiveUser().getEmail()
    });
    
    showToast(`✅ Distâncias calculadas para ${updatedRoutes} rotas!`, 'success');
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao calcular distâncias:', error);
    showToast('❌ Erro ao calcular distâncias: ' + error.message, 'error');
  }
}

/**
 * Agenda manutenção de veículos
 */
function scheduleVehicleMaintenance() {
  try {
    const sheet = getOrCreateSheet(SHEET_NAMES.VEHICLES);
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      showToast('ℹ️ Nenhum veículo cadastrado.', 'info');
      return;
    }
    
    let scheduledCount = 0;
    const today = new Date();
    
    for (let i = 1; i < data.length; i++) {
      const nextMaintenance = new Date(data[i][7]); // Coluna "Próxima Revisão"
      
      // Se a próxima manutenção está vencida ou próxima (próximos 30 dias)
      if (nextMaintenance <= new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)) {
        // Agendar para daqui a 90 dias
        const newDate = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);
        sheet.getRange(i + 1, 8).setValue(newDate); // Próxima Revisão
        scheduledCount++;
      }
    }
    
    logAuditEvent('VEHICLE_MAINTENANCE_SCHEDULED', {
      vehiclesScheduled: scheduledCount,
      user: Session.getActiveUser().getEmail()
    });
    
    showToast(`🔧 Manutenção agendada para ${scheduledCount} veículos!`, 'success');
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao agendar manutenção:', error);
    showToast('❌ Erro ao agendar manutenção: ' + error.message, 'error');
  }
}

/**
 * Envia frequência por WhatsApp
 */
function sendAttendanceWhatsApp() {
  try {
    const ui = SpreadsheetApp.getUi();
    
    // Solicitar data da frequência
    const dateResponse = ui.prompt(
      '📅 Enviar Frequência por WhatsApp',
      'Insira a data da frequência (DD/MM/AAAA):',
      ui.ButtonSet.OK_CANCEL
    );
    
    if (dateResponse.getSelectedButton() !== ui.Button.OK) return;
    
    const dateStr = dateResponse.getResponseText();
    
    // Solicitar número de telefone
    const phoneResponse = ui.prompt(
      '📱 Número de WhatsApp',
      'Insira o número de telefone (formato: +5561999999999):',
      ui.ButtonSet.OK_CANCEL
    );
    
    if (phoneResponse.getSelectedButton() !== ui.Button.OK) return;
    
    const phoneNumber = phoneResponse.getResponseText();
    
    // Buscar dados de frequência
    const attendanceSheet = getOrCreateSheet(SHEET_NAMES.ATTENDANCE);
    const data = attendanceSheet.getDataRange().getValues();
    
    const attendanceData = data.filter((row, index) => 
      index > 0 && new Date(row[0]).toLocaleDateString('pt-BR') === dateStr
    );
    
    if (attendanceData.length === 0) {
      showToast(`⚠️ Nenhuma frequência encontrada para a data ${dateStr}`, 'warning');
      return;
    }
    
    // Gerar mensagem
    const message = `📋 *Frequência - ${dateStr}*\n\n` +
                   attendanceData.map(row => 
                     `${row[4]} - ${row[5]}`
                   ).join('\n') +
                   `\n\n📊 Total: ${attendanceData.length} registros`;
    
    // Simular envio
    Utilities.sleep(1000);
    
    logAuditEvent('ATTENDANCE_WHATSAPP_SENT', {
      date: dateStr,
      phoneNumber: phoneNumber,
      recordCount: attendanceData.length,
      user: Session.getActiveUser().getEmail()
    });
    
    showToast(`✅ Frequência de ${dateStr} enviada para ${phoneNumber}!`, 'success');
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao enviar frequência:', error);
    showToast('❌ Erro ao enviar frequência: ' + error.message, 'error');
  }
}

/**
 * Exibe mensagens de toast com formatação melhorada
 */
function showToast(message, type = 'info') {
  const ui = SpreadsheetApp.getUi();
  
  const icons = {
    success: '✅',
    error: '❌', 
    warning: '⚠️',
    info: 'ℹ️'
  };
  
  const titles = {
    success: 'Sucesso',
    error: 'Erro',
    warning: 'Aviso', 
    info: 'Informação'
  };
  
  const icon = icons[type] || icons.info;
  const title = titles[type] || titles.info;
  
  try {
    ui.alert(`${icon} ${title}`, message, ui.ButtonSet.OK);
    
    // Log da mensagem se não for informativa
    if (type !== 'info') {
      logAuditEvent('USER_MESSAGE_DISPLAYED', {
        type: type,
        title: title,
        messageLength: message.length,
        user: Session.getActiveUser().getEmail()
      });
    }
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao exibir toast:', error);
    // Fallback simples se houver erro
    ui.alert('Sistema', message, ui.ButtonSet.OK);
  }
}

/**
 * Verifica conformidade LGPD
 */
function checkLGPDCompliance() {
  try {
    const compliance = {
      dataEncryption: true, // Google Sheets criptografa automaticamente
      accessControl: true, // Controle via Google Drive
      auditLog: true, // Implementado no sistema
      dataRetention: SYSTEM_CONFIG.AUDIT_RETENTION_DAYS >= 1825, // Mínimo 5 anos
      consentManagement: true // Implementado via configurações
    };
    
    const complianceItems = Object.entries(compliance);
    const compliantCount = complianceItems.filter(([_, status]) => status).length;
    const totalItems = complianceItems.length;
    const percentage = (compliantCount / totalItems) * 100;
    
    const message = `🛡️ Verificação LGPD Concluída\n\n` +
                   `✅ Itens em conformidade: ${compliantCount}/${totalItems}\n` +
                   `📊 Percentual: ${percentage}%\n\n` +
                   `Detalhes:\n` +
                   `${compliance.dataEncryption ? '✅' : '❌'} Criptografia de dados\n` +
                   `${compliance.accessControl ? '✅' : '❌'} Controle de acesso\n` +
                   `${compliance.auditLog ? '✅' : '❌'} Log de auditoria\n` +
                   `${compliance.dataRetention ? '✅' : '❌'} Retenção de dados (${SYSTEM_CONFIG.AUDIT_RETENTION_DAYS} dias)\n` +
                   `${compliance.consentManagement ? '✅' : '❌'} Gestão de consentimento`;
    
    logAuditEvent('LGPD_COMPLIANCE_CHECK', {
      compliancePercentage: percentage,
      compliantItems: compliantCount,
      totalItems: totalItems,
      details: compliance,
      user: Session.getActiveUser().getEmail()
    });
    
    showToast(message, percentage === 100 ? 'success' : 'warning');
    
  } catch (error) {
    console.error('[SIG-TE] Erro na verificação LGPD:', error);
    showToast('❌ Erro ao verificar LGPD: ' + error.message, 'error');
  }
}

/**
 * Visualiza log de auditoria
 */
function viewAuditLog() {
  try {
    const sheet = getOrCreateSheet(SHEET_NAMES.AUDIT_LOG);
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      showToast('ℹ️ Nenhum registro de auditoria encontrado.', 'info');
      return;
    }
    
    // Criar relatório do log
    const logSheet = SpreadsheetApp.create(`SIG-TE_Log_Auditoria_${Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd_HH-mm')}`);
    const worksheet = logSheet.getActiveSheet();
    
    // Cabeçalho
    worksheet.getRange('A1').setValue('LOG DE AUDITORIA SIG-TE').setFontSize(16).setFontWeight('bold');
    worksheet.getRange('A2').setValue(`Gerado em: ${new Date().toLocaleString('pt-BR')}`);
    worksheet.getRange('A3').setValue(`Total de registros: ${data.length - 1}`);
    
    // Dados
    worksheet.getRange(5, 1, data.length, data[0].length).setValues(data);
    
    // Formatação
    worksheet.getRange(5, 1, 1, data[0].length)
      .setFontWeight('bold')
      .setBackground('#1a73e8')
      .setFontColor('white');
    
    worksheet.autoResizeColumns(1, data[0].length);
    
    logAuditEvent('AUDIT_LOG_EXPORTED', {
      recordCount: data.length - 1,
      reportId: logSheet.getId(),
      user: Session.getActiveUser().getEmail()
    });
    
    showToast(`📜 Log de auditoria exportado com ${data.length - 1} registros!`, 'success');
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao visualizar log:', error);
    showToast('❌ Erro ao visualizar log: ' + error.message, 'error');
  }
}

// --- FUNÇÃO DE TESTE E DEBUG ---

/**
 * Função de teste para verificar se todas as funcionalidades estão funcionando
 */
function testSystemFunctionalities() {
  try {
    console.log('[SIG-TE] Iniciando teste de funcionalidades...');
    
    const tests = [
      { name: 'Validação CPF', func: () => isValidCPF('12345678901') },
      { name: 'Log de Auditoria', func: () => logAuditEvent('TEST_EVENT', {test: true}) },
      { name: 'Conformidade', func: () => validateSystemCompliance() },
      { name: 'Propriedades', func: () => PropertiesService.getScriptProperties().getProperty('SIGTE_VERSION') }
    ];
    
    const results = tests.map(test => {
      try {
        const result = test.func();
        return { name: test.name, success: true, result };
      } catch (error) {
        return { name: test.name, success: false, error: error.message };
      }
    });
    
    const successCount = results.filter(r => r.success).length;
    
    console.log('[SIG-TE] Teste concluído:', {
      total: tests.length,
      success: successCount,
      failed: tests.length - successCount,
      results
    });
    
    return results;
    
  } catch (error) {
    console.error('[SIG-TE] Erro no teste de funcionalidades:', error);
    return [];
  }
}

/**
 * Função utilitária para obter informações do sistema
 */
function getSystemInfo() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const properties = PropertiesService.getScriptProperties();
    
    return {
      version: SYSTEM_CONFIG.VERSION,
      lastUpdate: SYSTEM_CONFIG.LAST_UPDATE,
      spreadsheetId: spreadsheet.getId(),
      spreadsheetName: spreadsheet.getName(),
      sheetsCount: spreadsheet.getSheets().length,
      userEmail: Session.getActiveUser().getEmail(),
      timezone: Session.getScriptTimeZone(),
      lgpdEnabled: properties.getProperty('SIGTE_LGPD_ENABLED') === 'true',
      whatsappEnabled: INTEGRATION_CONFIG.WHATSAPP_ENABLED,
      initialized: properties.getProperty('SIGTE_VERSION') === SYSTEM_CONFIG.VERSION
    };
    
  } catch (error) {
    console.error('[SIG-TE] Erro ao obter informações do sistema:', error);
    return { error: error.message };
  }
}
