/**
 * Serviço de Validação para Google Apps Script
 * Validações de sistema, integridade de dados e diagnósticos
 */

/**
 * Executa validação completa do sistema
 */
function validateSystem() {
  try {
    const results = {
      timestamp: new Date().toISOString(),
      overall: 'success',
      checks: []
    };
    
    // 1. Validar estrutura da planilha
    const spreadsheetCheck = validateSpreadsheetStructure();
    results.checks.push({
      name: 'Estrutura da Planilha',
      status: spreadsheetCheck.success ? 'success' : 'error',
      message: spreadsheetCheck.message,
      details: spreadsheetCheck.details
    });
    
    // 2. Validar configurações
    const configCheck = validateConfiguration();
    results.checks.push({
      name: 'Configurações',
      status: configCheck.success ? 'success' : 'warning',
      message: configCheck.message,
      details: configCheck.details
    });
    
    // 3. Validar performance
    const performanceCheck = validatePerformance();
    results.checks.push({
      name: 'Performance',
      status: performanceCheck.success ? 'success' : 'warning',
      message: performanceCheck.message,
      details: performanceCheck.details
    });
    
    // 4. Validar integridade dos dados
    const dataCheck = validateDataIntegrity();
    results.checks.push({
      name: 'Integridade dos Dados',
      status: dataCheck.success ? 'success' : 'warning',
      message: dataCheck.message,
      details: dataCheck.details
    });
    
    // 5. Validar triggers e automações
    const triggersCheck = validateTriggers();
    results.checks.push({
      name: 'Triggers e Automações',
      status: triggersCheck.success ? 'success' : 'info',
      message: triggersCheck.message,
      details: triggersCheck.details
    });
    
    // Determinar status geral
    const hasErrors = results.checks.some(check => check.status === 'error');
    const hasWarnings = results.checks.some(check => check.status === 'warning');
    
    if (hasErrors) {
      results.overall = 'error';
    } else if (hasWarnings) {
      results.overall = 'warning';
    }
    
    logAuditEvent('SYSTEM_VALIDATION', {
      overall: results.overall,
      checks: results.checks.length,
      errors: results.checks.filter(c => c.status === 'error').length,
      warnings: results.checks.filter(c => c.status === 'warning').length
    });
    
    return results;
  } catch (error) {
    console.error('Erro na validação do sistema:', error);
    return {
      overall: 'error',
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Valida estrutura da planilha
 */
function validateSpreadsheetStructure() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheets = spreadsheet.getSheets();
    
    const details = {
      totalSheets: sheets.length,
      sheetsInfo: [],
      issues: []
    };
    
    sheets.forEach(sheet => {
      const sheetInfo = {
        name: sheet.getName(),
        rows: sheet.getLastRow(),
        cols: sheet.getLastColumn(),
        hasData: sheet.getLastRow() > 1
      };
      
      // Verificar possíveis problemas
      if (sheet.getLastRow() === 0) {
        details.issues.push(`Aba '${sheet.getName()}' está vazia`);
      }
      
      if (sheet.getName().includes(' ') && sheet.getName().length > 20) {
        details.issues.push(`Aba '${sheet.getName()}' tem nome muito longo`);
      }
      
      details.sheetsInfo.push(sheetInfo);
    });
    
    return {
      success: details.issues.length === 0,
      message: details.issues.length === 0 
        ? `Estrutura válida: ${sheets.length} abas encontradas`
        : `${details.issues.length} problemas encontrados na estrutura`,
      details: details
    };
  } catch (error) {
    return {
      success: false,
      message: 'Erro ao validar estrutura: ' + error.message,
      details: { error: error.message }
    };
  }
}

/**
 * Valida configurações do sistema
 */
function validateConfiguration() {
  try {
    const config = getConfiguration();
    const details = {
      hasConfig: !!config,
      configItems: 0,
      missing: [],
      recommendations: []
    };
    
    if (!config) {
      return {
        success: false,
        message: 'Nenhuma configuração encontrada',
        details: details
      };
    }
    
    details.configItems = Object.keys(config).length;
    
    // Verificar itens essenciais
    const essentialItems = ['refreshInterval'];
    essentialItems.forEach(item => {
      if (!config[item]) {
        details.missing.push(item);
      }
    });
    
    // Recomendações
    if (!config.apiKey) {
      details.recommendations.push('Configure uma API Key para funcionalidades avançadas');
    }
    
    if (!config.notificationsEnabled) {
      details.recommendations.push('Considere ativar notificações para monitoramento');
    }
    
    if (config.refreshInterval && (config.refreshInterval < 1 || config.refreshInterval > 60)) {
      details.recommendations.push('Intervalo de atualização deve estar entre 1 e 60 minutos');
    }
    
    return {
      success: details.missing.length === 0,
      message: details.missing.length === 0 
        ? `Configuração válida: ${details.configItems} itens configurados`
        : `${details.missing.length} itens essenciais faltando`,
      details: details
    };
  } catch (error) {
    return {
      success: false,
      message: 'Erro ao validar configuração: ' + error.message,
      details: { error: error.message }
    };
  }
}

/**
 * Valida performance do sistema
 */
function validatePerformance() {
  try {
    const startTime = new Date().getTime();
    
    // Teste de operações básicas
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = spreadsheet.getActiveSheet();
    const dataRange = sheet.getDataRange();
    const cellCount = dataRange.getNumRows() * dataRange.getNumColumns();
    
    const endTime = new Date().getTime();
    const responseTime = endTime - startTime;
    
    const details = {
      responseTime: responseTime,
      cellCount: cellCount,
      sheetsCount: spreadsheet.getSheets().length,
      recommendations: []
    };
    
    // Análise de performance
    let status = 'success';
    let message = `Performance boa: ${responseTime}ms`;
    
    if (responseTime > 5000) {
      status = 'warning';
      message = `Performance lenta: ${responseTime}ms`;
      details.recommendations.push('Considere otimizar a quantidade de dados na planilha');
    }
    
    if (cellCount > 100000) {
      details.recommendations.push('Grande quantidade de células pode impactar performance');
    }
    
    if (spreadsheet.getSheets().length > 20) {
      details.recommendations.push('Muitas abas podem tornar a navegação lenta');
    }
    
    return {
      success: status === 'success',
      message: message,
      details: details
    };
  } catch (error) {
    return {
      success: false,
      message: 'Erro ao validar performance: ' + error.message,
      details: { error: error.message }
    };
  }
}

/**
 * Valida integridade dos dados
 */
function validateDataIntegrity() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheets = spreadsheet.getSheets();
    
    const details = {
      totalSheets: sheets.length,
      dataSheets: 0,
      issues: [],
      summary: {}
    };
    
    sheets.forEach(sheet => {
      if (sheet.getLastRow() > 1) {
        details.dataSheets++;
        
        const data = sheet.getDataRange().getValues();
        const headers = data[0];
        const rows = data.slice(1);
        
        // Verificar duplicação de cabeçalhos
        const duplicateHeaders = headers.filter((header, index) => 
          headers.indexOf(header) !== index && header !== ''
        );
        
        if (duplicateHeaders.length > 0) {
          details.issues.push(`Aba '${sheet.getName()}': Cabeçalhos duplicados encontrados`);
        }
        
        // Verificar linhas completamente vazias
        const emptyRows = rows.filter(row => row.every(cell => cell === '')).length;
        if (emptyRows > 0) {
          details.issues.push(`Aba '${sheet.getName()}': ${emptyRows} linhas vazias encontradas`);
        }
        
        // Verificar consistência de tipos de dados
        headers.forEach((header, colIndex) => {
          const columnData = rows.map(row => row[colIndex]).filter(cell => cell !== '');
          if (columnData.length > 1) {
            const types = new Set(columnData.map(cell => typeof cell));
            if (types.size > 2) { // Mais de 2 tipos diferentes (considerando string/number como normais)
              details.issues.push(`Aba '${sheet.getName()}', Coluna '${header}': Tipos de dados inconsistentes`);
            }
          }
        });
      }
    });
    
    details.summary = {
      totalIssues: details.issues.length,
      dataSheets: details.dataSheets,
      emptySheets: details.totalSheets - details.dataSheets
    };
    
    return {
      success: details.issues.length === 0,
      message: details.issues.length === 0 
        ? `Integridade OK: ${details.dataSheets} abas com dados verificadas`
        : `${details.issues.length} problemas de integridade encontrados`,
      details: details
    };
  } catch (error) {
    return {
      success: false,
      message: 'Erro ao validar integridade: ' + error.message,
      details: { error: error.message }
    };
  }
}

/**
 * Valida triggers e automações
 */
function validateTriggers() {
  try {
    const triggers = ScriptApp.getProjectTriggers();
    
    const details = {
      totalTriggers: triggers.length,
      triggerTypes: {},
      functions: [],
      recommendations: []
    };
    
    triggers.forEach(trigger => {
      const handlerFunction = trigger.getHandlerFunction();
      const triggerSource = trigger.getTriggerSource();
      
      details.functions.push(handlerFunction);
      
      if (!details.triggerTypes[triggerSource]) {
        details.triggerTypes[triggerSource] = 0;
      }
      details.triggerTypes[triggerSource]++;
    });
    
    // Recomendações
    if (triggers.length === 0) {
      details.recommendations.push('Considere configurar triggers para automação');
    }
    
    if (triggers.length > 10) {
      details.recommendations.push('Muitos triggers podem impactar performance');
    }
    
    return {
      success: true,
      message: `${triggers.length} triggers configurados`,
      details: details
    };
  } catch (error) {
    return {
      success: false,
      message: 'Erro ao validar triggers: ' + error.message,
      details: { error: error.message }
    };
  }
}

/**
 * Executa diagnóstico rápido do sistema
 */
function quickDiagnostic() {
  try {
    const startTime = new Date().getTime();
    
    // Testes básicos
    const tests = {
      spreadsheetAccess: false,
      dataRead: false,
      configAccess: false,
      propertiesAccess: false
    };
    
    // Teste 1: Acesso à planilha
    try {
      const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
      tests.spreadsheetAccess = !!spreadsheet.getName();
    } catch (e) {
      tests.spreadsheetAccess = false;
    }
    
    // Teste 2: Leitura de dados
    try {
      const sheet = SpreadsheetApp.getActiveSheet();
      sheet.getDataRange();
      tests.dataRead = true;
    } catch (e) {
      tests.dataRead = false;
    }
    
    // Teste 3: Acesso às configurações
    try {
      getConfiguration();
      tests.configAccess = true;
    } catch (e) {
      tests.configAccess = false;
    }
    
    // Teste 4: Acesso ao PropertiesService
    try {
      PropertiesService.getScriptProperties().getProperties();
      tests.propertiesAccess = true;
    } catch (e) {
      tests.propertiesAccess = false;
    }
    
    const endTime = new Date().getTime();
    const totalTime = endTime - startTime;
    
    const passedTests = Object.values(tests).filter(result => result).length;
    const totalTests = Object.keys(tests).length;
    
    return {
      success: passedTests === totalTests,
      message: `${passedTests}/${totalTests} testes aprovados em ${totalTime}ms`,
      details: {
        tests: tests,
        totalTime: totalTime,
        passedTests: passedTests,
        totalTests: totalTests
      }
    };
  } catch (error) {
    return {
      success: false,
      message: 'Erro no diagnóstico: ' + error.message,
      details: { error: error.message }
    };
  }
}

/**
 * Gera relatório de saúde do sistema
 */
function generateHealthReport() {
  try {
    const validation = validateSystem();
    const diagnostic = quickDiagnostic();
    const analytics = getSystemAnalytics();
    
    const healthReport = {
      timestamp: new Date().toISOString(),
      overallHealth: validation.overall,
      summary: {
        systemValidation: validation.overall,
        quickDiagnostic: diagnostic.success ? 'success' : 'error',
        systemAnalytics: analytics.systemHealth
      },
      details: {
        validation: validation,
        diagnostic: diagnostic,
        analytics: analytics
      },
      recommendations: []
    };
    
    // Compilar recomendações
    validation.checks?.forEach(check => {
      if (check.details?.recommendations) {
        healthReport.recommendations.push(...check.details.recommendations);
      }
    });
    
    logAuditEvent('HEALTH_REPORT_GENERATED', {
      overallHealth: healthReport.overallHealth,
      recommendations: healthReport.recommendations.length
    });
    
    return healthReport;
  } catch (error) {
    console.error('Erro ao gerar relatório de saúde:', error);
    return {
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}