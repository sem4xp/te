/**
 * @file OptimizedBackupService.gs
 * @description Serviço de backup otimizado para pasta única do Drive
 * @version 2.0.0 - Otimizado para script.google.com
 */

var OptimizedBackupService = (function() {
  'use strict';

  /**
   * Realiza backup completo usando pasta única do Drive
   */
  function performFullBackup(options = {}) {
    const startTime = Date.now();
    
    try {
      Logger.log('🔄 Iniciando backup completo...');
      
      // Verificar se DriveManagerService está disponível
      if (typeof DriveManagerService === 'undefined') {
        throw new Error('DriveManagerService não disponível');
      }
      
      const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
      const backupName = `SIGTE_Backup_${timestamp}`;
      
      // Coletar dados de todas as abas
      const backupData = {
        metadata: {
          name: backupName,
          timestamp: new Date().toISOString(),
          spreadsheetId: spreadsheet.getId(),
          spreadsheetName: spreadsheet.getName(),
          version: CONFIG.SYSTEM.VERSION,
          totalSheets: 0
        },
        sheets: {}
      };
      
      const sheets = spreadsheet.getSheets();
      backupData.metadata.totalSheets = sheets.length;
      
      // Processar cada aba
      let processedSheets = 0;
      for (const sheet of sheets) {
        const sheetName = sheet.getName();
        Logger.log(`📄 Processando aba: ${sheetName}`);
        
        try {
          const range = sheet.getDataRange();
          const data = range.getValues();
          
          backupData.sheets[sheetName] = {
            data: data,
            rowCount: range.getNumRows(),
            columnCount: range.getNumColumns(),
            lastCell: range.getA1Notation()
          };
          processedSheets++;
        } catch (sheetError) {
          Logger.log(`⚠️ Erro na aba ${sheetName}: ${sheetError.message}`);
          backupData.sheets[sheetName] = {
            error: sheetError.message,
            timestamp: new Date().toISOString()
          };
        }
      }
      
      // Salvar usando DriveManagerService
      const backupContent = JSON.stringify(backupData, null, 2);
      const backupFile = DriveManagerService.saveFile(
        'BACKUPS', 
        `${backupName}.json`, 
        backupContent,
        'application/json'
      );
      
      const duration = Date.now() - startTime;
      const result = {
        success: true,
        backupName: backupName,
        fileId: backupFile.getId(),
        url: backupFile.getUrl(),
        size: Math.round(backupContent.length / 1024), // KB
        duration: duration,
        timestamp: new Date().toISOString(),
        sheetsTotal: sheets.length,
        sheetsProcessed: processedSheets,
        sheetsWithErrors: sheets.length - processedSheets
      };
      
      Logger.log(`✅ Backup concluído: ${result.backupName} (${result.size} KB em ${duration}ms)`);
      
      // Limpeza automática se solicitada
      if (options.cleanup !== false) {
        setTimeout(() => {
          DriveManagerService.cleanup('BACKUPS', CONFIG.BACKUP.RETENTION_DAYS, CONFIG.BACKUP.MAX_BACKUPS);
        }, 1000);
      }
      
      return result;
    } catch (error) {
      Logger.log(`❌ Erro no backup: ${error.message}`);
      return {
        success: false,
        error: error.message,
        duration: Date.now() - startTime,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Realiza backup incremental (apenas mudanças recentes)
   */
  function performIncrementalBackup() {
    try {
      const lastBackupTime = getLastBackupTime();
      const now = new Date();
      
      if (!lastBackupTime || (now - lastBackupTime) > 24 * 60 * 60 * 1000) {
        // Se não há backup nas últimas 24h, fazer backup completo
        return performFullBackup({ type: 'incremental' });
      }
      
      // Para incremental, por simplicidade, fazemos backup das abas mais críticas
      const criticalSheets = ['Alunos', 'Rotas', 'Frequencia', 'Incidentes'];
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
      const backupName = `SIGTE_Incremental_${timestamp}`;
      
      const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
      const backupData = {
        metadata: {
          name: backupName,
          type: 'incremental',
          timestamp: new Date().toISOString(),
          lastFullBackup: lastBackupTime.toISOString(),
          sheetsIncluded: criticalSheets
        },
        sheets: {}
      };
      
      // Backup apenas das abas críticas
      for (const sheetName of criticalSheets) {
        try {
          const sheet = spreadsheet.getSheetByName(sheetName);
          if (sheet) {
            const data = sheet.getDataRange().getValues();
            backupData.sheets[sheetName] = {
              data: data,
              rowCount: data.length,
              columnCount: data[0] ? data[0].length : 0
            };
          }
        } catch (error) {
          Logger.log(`Erro na aba ${sheetName}: ${error.message}`);
        }
      }
      
      // Salvar backup incremental
      const backupFile = DriveManagerService.saveFile(
        'BACKUPS',
        `${backupName}.json`,
        JSON.stringify(backupData, null, 2),
        'application/json'
      );
      
      Logger.log(`✅ Backup incremental concluído: ${backupName}`);
      
      return {
        success: true,
        type: 'incremental',
        backupName: backupName,
        fileId: backupFile.getId(),
        sheetsBackedUp: Object.keys(backupData.sheets).length
      };
    } catch (error) {
      Logger.log(`❌ Erro no backup incremental: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * Lista backups disponíveis
   */
  function listBackups() {
    try {
      const backupFiles = DriveManagerService.listFiles('BACKUPS');
      
      return {
        success: true,
        backups: backupFiles.map(file => ({
          name: file.name,
          id: file.id,
          size: Math.round(file.size / 1024), // KB
          created: file.created,
          modified: file.modified,
          url: file.url,
          type: file.name.includes('Incremental') ? 'incremental' : 'full'
        }))
      };
    } catch (error) {
      Logger.log(`Erro ao listar backups: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * Restaura dados de um backup
   */
  function restoreFromBackup(backupFileName) {
    try {
      Logger.log(`🔄 Iniciando restauração do backup: ${backupFileName}`);
      
      const backupContent = DriveManagerService.loadFile('BACKUPS', backupFileName);
      if (!backupContent) {
        throw new Error('Backup não encontrado');
      }
      
      const backupData = JSON.parse(backupContent);
      const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
      
      let restoredSheets = 0;
      let errors = [];
      
      // Restaurar cada aba
      Object.entries(backupData.sheets).forEach(([sheetName, sheetData]) => {
        try {
          if (sheetData.error) {
            errors.push(`Aba ${sheetName}: ${sheetData.error}`);
            return;
          }
          
          let sheet = spreadsheet.getSheetByName(sheetName);
          
          // Criar aba se não existir
          if (!sheet) {
            sheet = spreadsheet.insertSheet(sheetName);
          } else {
            // Limpar conteúdo existente
            sheet.clear();
          }
          
          // Restaurar dados
          if (sheetData.data && sheetData.data.length > 0) {
            const range = sheet.getRange(1, 1, sheetData.data.length, sheetData.data[0].length);
            range.setValues(sheetData.data);
          }
          
          restoredSheets++;
          Logger.log(`✅ Aba restaurada: ${sheetName}`);
        } catch (error) {
          errors.push(`Erro na aba ${sheetName}: ${error.message}`);
          Logger.log(`❌ Erro ao restaurar aba ${sheetName}: ${error.message}`);
        }
      });
      
      const result = {
        success: true,
        backupName: backupData.metadata.name,
        restoredSheets: restoredSheets,
        totalSheets: Object.keys(backupData.sheets).length,
        errors: errors,
        timestamp: new Date().toISOString()
      };
      
      Logger.log(`✅ Restauração concluída: ${restoredSheets} abas restauradas`);
      return result;
    } catch (error) {
      Logger.log(`❌ Erro na restauração: ${error.message}`);
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Obtém timestamp do último backup
   */
  function getLastBackupTime() {
    try {
      const backups = listBackups();
      if (backups.success && backups.backups.length > 0) {
        const latest = backups.backups.sort((a, b) => new Date(b.created) - new Date(a.created))[0];
        return new Date(latest.created);
      }
      return null;
    } catch (error) {
      Logger.log(`Erro ao obter último backup: ${error.message}`);
      return null;
    }
  }

  /**
   * Agenda backup automático
   */
  function scheduleAutoBackup(frequency = 'daily') {
    try {
      // Remover triggers existentes
      const triggers = ScriptApp.getProjectTriggers();
      triggers.forEach(trigger => {
        if (trigger.getHandlerFunction() === 'performScheduledBackup') {
          ScriptApp.deleteTrigger(trigger);
        }
      });
      
      // Criar novo trigger
      if (frequency === 'daily') {
        ScriptApp.newTrigger('performScheduledBackup')
          .timeBased()
          .everyDays(1)
          .atHour(2) // 2h da manhã
          .create();
      } else if (frequency === 'weekly') {
        ScriptApp.newTrigger('performScheduledBackup')
          .timeBased()
          .everyWeeks(1)
          .onWeekDay(ScriptApp.WeekDay.SUNDAY)
          .atHour(2)
          .create();
      }
      
      Logger.log(`✅ Backup automático agendado: ${frequency}`);
      return { success: true, frequency: frequency };
    } catch (error) {
      Logger.log(`Erro ao agendar backup: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  // API pública
  return {
    performFullBackup: performFullBackup,
    performIncrementalBackup: performIncrementalBackup,
    listBackups: listBackups,
    restoreFromBackup: restoreFromBackup,
    getLastBackupTime: getLastBackupTime,
    scheduleAutoBackup: scheduleAutoBackup
  };
})();

/**
 * Função para backup agendado (chamada pelos triggers)
 */
function performScheduledBackup() {
  try {
    Logger.log('⏰ Executando backup agendado...');
    
    // Decidir entre full e incremental baseado no último backup
    const lastBackup = OptimizedBackupService.getLastBackupTime();
    const now = new Date();
    
    let result;
    if (!lastBackup || (now - lastBackup) > 7 * 24 * 60 * 60 * 1000) {
      // Backup completo se não há backup nos últimos 7 dias
      result = OptimizedBackupService.performFullBackup({ scheduled: true });
    } else {
      // Backup incremental
      result = OptimizedBackupService.performIncrementalBackup();
    }
    
    if (result.success) {
      Logger.log(`✅ Backup agendado concluído: ${result.backupName || 'incremental'}`);
    } else {
      Logger.log(`❌ Falha no backup agendado: ${result.error}`);
    }
    
    return result;
  } catch (error) {
    Logger.log(`❌ Erro crítico no backup agendado: ${error.message}`);
    return { success: false, error: error.message };
  }
}

/**
 * Função de conveniência para backup manual
 */
function runManualBackup() {
  return OptimizedBackupService.performFullBackup({ manual: true, cleanup: true });
}

Logger.log('✅ OptimizedBackupService carregado - Backup integrado com pasta única do Drive');
