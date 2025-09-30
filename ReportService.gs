/**
 * Serviço de Relatórios para Google Apps Script
 * Gerencia geração e exportação de relatórios
 */

/**
 * Gera relatório completo do sistema
 */
function generateSystemReport() {
  try {
    const analytics = getSystemAnalytics();
    const performance = monitorSystemPerformance();
    const auditLogs = getRecentAuditLogs(20);
    const config = getConfiguration();
    
    const report = {
      metadata: {
        title: 'Relatório do Sistema SIG-TE',
        generated: new Date().toISOString(),
        version: '1.0.0',
        type: 'SYSTEM_OVERVIEW'
      },
      summary: {
        systemHealth: analytics.systemHealth,
        totalSheets: analytics.totalSheets,
        totalRows: analytics.totalRows,
        totalCols: analytics.totalCols,
        performance: performance.status,
        lastActivity: analytics.lastModified
      },
      details: {
        analytics: analytics,
        performance: performance,
        configuration: config,
        recentActivity: auditLogs
      }
    };
    
    // Registrar geração do relatório
    logAuditEvent('REPORT_GENERATED', { type: 'SYSTEM_OVERVIEW' });
    
    return report;
  } catch (error) {
    console.error('Erro ao gerar relatório:', error);
    return { error: error.message };
  }
}

/**
 * Exporta relatório para planilha
 */
function exportReportToSheet(reportData, sheetName = 'Relatório_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss')) {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    
    // Criar nova aba para o relatório
    let sheet;
    try {
      sheet = spreadsheet.getSheetByName(sheetName);
      if (sheet) {
        spreadsheet.deleteSheet(sheet);
      }
    } catch (e) {
      // Aba não existe, continuamos
    }
    
    sheet = spreadsheet.insertSheet(sheetName);
    
    // Cabeçalho do relatório
    sheet.getRange('A1').setValue('RELATÓRIO DO SISTEMA SIG-TE');
    sheet.getRange('A1:E1').merge();
    sheet.getRange('A1').setFontSize(16).setFontWeight('bold').setHorizontalAlignment('center');
    
    sheet.getRange('A2').setValue('Gerado em: ' + new Date().toLocaleString());
    sheet.getRange('A2:E2').merge();
    
    let row = 4;
    
    // Seção: Resumo
    sheet.getRange(row, 1).setValue('RESUMO DO SISTEMA').setFontWeight('bold').setBackground('#e3f2fd');
    sheet.getRange(row, 1, 1, 5).merge();
    row++;
    
    const summary = reportData.summary || {};
    Object.keys(summary).forEach(key => {
      sheet.getRange(row, 1).setValue(key);
      sheet.getRange(row, 2).setValue(summary[key]);
      row++;
    });
    
    row += 2;
    
    // Seção: Analytics
    sheet.getRange(row, 1).setValue('ESTATÍSTICAS DETALHADAS').setFontWeight('bold').setBackground('#e8f5e8');
    sheet.getRange(row, 1, 1, 5).merge();
    row++;
    
    const analytics = reportData.details?.analytics || {};
    Object.keys(analytics).forEach(key => {
      if (typeof analytics[key] !== 'object') {
        sheet.getRange(row, 1).setValue(key);
        sheet.getRange(row, 2).setValue(analytics[key]);
        row++;
      }
    });
    
    // Aplicar formatação
    sheet.autoResizeColumns(1, 5);
    sheet.getRange('A1:E' + row).setBorder(true, true, true, true, true, true);
    
    return {
      success: true,
      sheetName: sheetName,
      url: spreadsheet.getUrl() + '#gid=' + sheet.getSheetId()
    };
  } catch (error) {
    console.error('Erro ao exportar relatório:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Gera relatório de dados específicos de uma aba
 */
function generateSheetDataReport(sheetName) {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = spreadsheet.getSheetByName(sheetName);
    
    if (!sheet) {
      throw new Error(`Aba '${sheetName}' não encontrada`);
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0] || [];
    const rows = data.slice(1);
    
    const report = {
      sheetName: sheetName,
      totalRows: rows.length,
      totalColumns: headers.length,
      headers: headers,
      summary: {
        emptyRows: rows.filter(row => row.every(cell => cell === '')).length,
        filledRows: rows.filter(row => row.some(cell => cell !== '')).length,
        lastUpdated: sheet.getLastUpdated?.() || 'N/A'
      },
      columnAnalysis: headers.map((header, index) => {
        const columnData = rows.map(row => row[index]).filter(cell => cell !== '');
        return {
          name: header,
          filledCells: columnData.length,
          emptyPercentage: Math.round(((rows.length - columnData.length) / rows.length) * 100)
        };
      })
    };
    
    logAuditEvent('SHEET_REPORT_GENERATED', { sheetName: sheetName });
    
    return report;
  } catch (error) {
    console.error('Erro ao gerar relatório da aba:', error);
    return { error: error.message };
  }
}

/**
 * Programa geração automática de relatórios
 */
function scheduleAutomaticReports() {
  try {
    // Remover triggers existentes
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => {
      if (trigger.getHandlerFunction() === 'generateScheduledReport') {
        ScriptApp.deleteTrigger(trigger);
      }
    });
    
    // Criar trigger para relatório diário
    ScriptApp.newTrigger('generateScheduledReport')
      .timeBased()
      .everyDays(1)
      .atHour(8) // 8h da manhã
      .create();
    
    logAuditEvent('REPORT_SCHEDULE_CREATED', { frequency: 'daily', hour: 8 });
    
    return { success: true, message: 'Relatórios automáticos agendados para 8h diariamente' };
  } catch (error) {
    console.error('Erro ao agendar relatórios:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Função chamada pelo trigger para gerar relatório automático
 */
function generateScheduledReport() {
  try {
    const report = generateSystemReport();
    const exportResult = exportReportToSheet(report);
    
    if (exportResult.success) {
      // Enviar email com relatório (opcional)
      const user = Session.getActiveUser().getEmail();
      const subject = 'Relatório Automático SIG-TE - ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy');
      const body = `
        Olá,
        
        O relatório automático do SIG-TE foi gerado com sucesso.
        
        Resumo:
        - Aba criada: ${exportResult.sheetName}
        - Link: ${exportResult.url}
        - Gerado em: ${new Date().toLocaleString()}
        
        Acesse a planilha para visualizar os detalhes completos.
        
        Atenciosamente,
        Sistema SIG-TE
      `;
      
      // Verificar se notificações estão habilitadas
      const config = getConfiguration();
      if (config.notificationsEnabled) {
        MailApp.sendEmail(user, subject, body);
      }
      
      logAuditEvent('SCHEDULED_REPORT_SENT', { 
        recipient: user, 
        sheetName: exportResult.sheetName 
      });
    }
    
    return exportResult;
  } catch (error) {
    console.error('Erro no relatório agendado:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Lista relatórios disponíveis (abas com prefixo 'Relatório_')
 */
function listAvailableReports() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheets = spreadsheet.getSheets();
    
    const reports = sheets
      .filter(sheet => sheet.getName().startsWith('Relatório_'))
      .map(sheet => ({
        name: sheet.getName(),
        created: sheet.getLastUpdated?.() || 'N/A',
        rows: sheet.getLastRow(),
        cols: sheet.getLastColumn(),
        url: spreadsheet.getUrl() + '#gid=' + sheet.getSheetId()
      }))
      .sort((a, b) => b.name.localeCompare(a.name)); // Mais recentes primeiro
    
    return reports;
  } catch (error) {
    console.error('Erro ao listar relatórios:', error);
    return [];
  }
}

/**
 * Remove relatórios antigos (manter apenas os últimos 10)
 */
function cleanupOldReports() {
  try {
    const reports = listAvailableReports();
    
    if (reports.length > 10) {
      const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
      const toDelete = reports.slice(10); // Manter apenas os primeiros 10
      
      toDelete.forEach(report => {
        const sheet = spreadsheet.getSheetByName(report.name);
        if (sheet) {
          spreadsheet.deleteSheet(sheet);
        }
      });
      
      logAuditEvent('REPORTS_CLEANUP', { deleted: toDelete.length });
      
      return { success: true, deleted: toDelete.length };
    }
    
    return { success: true, deleted: 0 };
  } catch (error) {
    console.error('Erro ao limpar relatórios antigos:', error);
    return { success: false, error: error.message };
  }
}