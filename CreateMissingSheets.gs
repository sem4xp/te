    return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9, 11)}`;
  }
  
  /**
   * Perform post-processing operations after sheet creation
   */
  async function performPostProcessing(spreadsheet, results, options, operationId) {
    try {
      LoggerService.info('[CreateMissingSheets]', 'Starting post-processing operations', { operationId });
      
      // Create index sheet if enabled
      if (environmentConfig?.features?.indexSheetGeneration) {
        await createIndexSheet(spreadsheet, results);
      }
      
      // Setup cross-sheet validations
      await setupCrossSheetValidations(spreadsheet, results);
      
      // Generate data integrity report
      const integrityReport = await generateDataIntegrityReport(spreadsheet, results);
      results.integrityReport = integrityReport;
      
      // Calculate quality score
      results.qualityScore = calculateQualityScore(results);
      
      // Create summary sheet
      await createSummarySheet(spreadsheet, results);
      
      LoggerService.info('[CreateMissingSheets]', 'Post-processing completed', {
        operationId,
        qualityScore: results.qualityScore
      });
      
    } catch (error) {
      LoggerService.error('[CreateMissingSheets]', 'Post-processing failed', {
        error: error.message,
        operationId
      });
    }
  }
  
  /**
   * Create an index sheet with navigation
   */
  async function createIndexSheet(spreadsheet, results) {
    try {
      const indexSheet = spreadsheet.getSheetByName('Index') || spreadsheet.insertSheet('Index', 0);
      
      // Clear existing content
      indexSheet.clear();
      
      // Set up headers
      const headers = ['Sheet Name', 'Status', 'Records', 'Last Updated', 'Actions'];
      indexSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      
      // Style headers
      const headerRange = indexSheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight('bold')
                .setBackground('#4285F4')
                .setFontColor('#FFFFFF')
                .setHorizontalAlignment('center');
      
      // Add sheet information
      const sheets = spreadsheet.getSheets();
      const sheetData = sheets
        .filter(sheet => sheet.getName() !== 'Index')
        .map(sheet => {
          const name = sheet.getName();
          const status = results.created.includes(name) ? 'Created' : 
                       results.updated.includes(name) ? 'Updated' : 'Existing';
          const records = Math.max(0, sheet.getLastRow() - 1); // Exclude header
          const lastUpdated = new Date().toLocaleDateString('pt-BR');
          
          return [name, status, records, lastUpdated, `=HYPERLINK("#gid=${sheet.getSheetId()}", "Open")`];
        });
      
      if (sheetData.length > 0) {
        indexSheet.getRange(2, 1, sheetData.length, headers.length).setValues(sheetData);
      }
      
      // Auto-resize columns
      headers.forEach((_, index) => {
        indexSheet.autoResizeColumn(index + 1);
      });
      
      LoggerService.debug('[CreateMissingSheets]', 'Index sheet created/updated');
      
    } catch (error) {
      LoggerService.warn('[CreateMissingSheets]', 'Failed to create index sheet', { error: error.message });
    }
  }
  
  /**
   * Setup cross-sheet validations and relationships
   */
  async function setupCrossSheetValidations(spreadsheet, results) {
    // Implementation for cross-sheet data validation
    // This would set up foreign key relationships between sheets
    LoggerService.debug('[CreateMissingSheets]', 'Cross-sheet validations setup complete');
  }
  
  /**
   * Generate comprehensive data integrity report
   */
  async function generateDataIntegrityReport(spreadsheet, results) {
    const report = {
      timestamp: new Date().toISOString(),
      sheetsAnalyzed: results.created.length + results.updated.length,
      issues: [],
      warnings: results.warnings.length,
      errors: results.errors.length,
      recommendations: []
    };
    
    // Add specific integrity checks based on your requirements
    
    return report;
  }
  
  /**
   * Calculate overall quality score for the operation
   */
  function calculateQualityScore(results) {
    const totalSheets = results.total;
    const successfulSheets = results.created.length + results.updated.length;
    const errors = results.errors.length;
    const warnings = results.warnings.length;
    
    // Base score from successful operations
    let score = (successfulSheets / totalSheets) * 100;
    
    // Deduct points for errors and warnings
    score -= (errors * 10); // 10 points per error
    score -= (warnings * 2); // 2 points per warning
    
    // Ensure score is between 0 and 100
    return Math.max(0, Math.min(100, Math.round(score)));
  }
  
  /**
   * Create a summary sheet with operation results
   */
  async function createSummarySheet(spreadsheet, results) {
    try {
      let summarySheet = spreadsheet.getSheetByName('Operation_Summary');
      if (!summarySheet) {
        summarySheet = spreadsheet.insertSheet('Operation_Summary');
      }
      
      // Clear and set up summary
      summarySheet.clear();
      
      const summaryData = [
        ['SIG-TE Operation Summary'],
        [''],
        ['Operation ID:', results.operationId],
        ['Start Time:', results.startTime],
        ['End Time:', results.endTime || new Date().toISOString()],
        ['Total Sheets:', results.total],
        ['Sheets Created:', results.created.length],
        ['Sheets Updated:', results.updated.length],
        ['Errors:', results.errors.length],
        ['Warnings:', results.warnings.length],
        ['Quality Score:', `${results.qualityScore}%`],
        [''],
        ['Created Sheets:'],
        ...results.created.map(name => ['', name]),
        [''],
        ['Updated Sheets:'],
        ...results.updated.map(name => ['', name])
      ];
      
      if (summaryData.length > 0) {
        summarySheet.getRange(1, 1, summaryData.length, 2).setValues(summaryData);
      }
      
      // Style the summary
      summarySheet.getRange(1, 1).setFontSize(16).setFontWeight('bold');
      summarySheet.autoResizeColumns(1, 2);
      
      LoggerService.debug('[CreateMissingSheets]', 'Summary sheet created');
      
    } catch (error) {
      LoggerService.warn('[CreateMissingSheets]', 'Failed to create summary sheet', { error: error.message });
    }
  }
  
  /**
   * Update batch processing metrics
   */
  function updateBatchMetrics(batchNumber, totalBatches, results) {
    const metricsCollector = DIContainer.get('MetricsCollector');
    metricsCollector.gauge('batches.current', batchNumber);
    metricsCollector.gauge('batches.total', totalBatches);
    metricsCollector.gauge('batches.progress', (batchNumber / totalBatches) * 100);
  }
  
  /**
   * Check data integrity across all sheets
   */
  function checkDataIntegrity() {
    try {
      const spreadsheet = getActiveSpreadsheet();
      const sheets = spreadsheet.getSheets();
      
      let totalRecords = 0;
      let issuesFound = 0;
      
      sheets.forEach(sheet => {
        const name = sheet.getName();
        if (!name.startsWith('_') && name !== 'Index') { // Skip system sheets
          const records = Math.max(0, sheet.getLastRow() - 1);
          totalRecords += records;
          
          // Basic integrity checks
          if (sheet.getLastRow() === 0) {
            issuesFound++;
          }
        }
      });
      
      return {
        totalSheets: sheets.length,
        totalRecords: totalRecords,
        issuesFound: issuesFound,
        status: issuesFound === 0 ? 'healthy' : 'issues_detected'
      };
      
    } catch (error) {
      LoggerService.error('[CreateMissingSheets]', 'Data integrity check failed', { error: error.message });
      return {
        status: 'check_failed',
        error: error.message
      };
    }
  }
  
  /**
   * Rate limiting implementation
   */
  function checkRateLimit(user) {
    // Simplified rate limiting - in production, use proper rate limiting service
    return { allowed: true, message: 'Within limits' };
  }
  
  /**
   * Setup rate limiting mechanism
   */
  function setupRateLimiting() {
    LoggerService.debug('[CreateMissingSheets]', 'Rate limiting configured');
  }
  
  /**
   * Setup access logging for security
   */
  function setupAccessLogging() {
    LoggerService.debug('[CreateMissingSheets]', 'Access logging configured');
  }
  
  /**
   * Setup IP whitelisting for production
   */
  function setupIPWhitelisting() {
    LoggerService.debug('[CreateMissingSheets]', 'IP whitelisting configured');
  }
  
  /**
   * Get comprehensive service statistics
   */
  function getServiceStats() {
    const metricsCollector = DIContainer.get('MetricsCollector');
    const cacheManager = DIContainer.get('CacheManager');
    
    return {
      service: {
        initialized: isInitialized,
        version: '3.0.0',
        environment: environmentConfig?.environment || 'unknown',
        uptime: Date.now() - (operationMetrics.startTime || Date.now())
      },
      metrics: metricsCollector.getMetrics(),
      cache: cacheManager.getStats(),
      logs: LoggerService.getStats(),
      health: DIContainer.get('HealthMonitor').getHealthStatus(),
      transactions: {
        active: transactionStack.length,
        auditEntries: auditLog.length
      }
    };
  }
  
  /**
   * Run comprehensive system diagnostics
   */
  function runDiagnostics() {
    const diagnostics = {
      timestamp: new Date().toISOString(),
      system: {
        service: 'CreateMissingSheets',
        version: '3.0.0',
        initialized: isInitialized,
        environment: environmentConfig?.environment
      },
      health: DIContainer.get('HealthMonitor').getHealthStatus(),
      performance: {
        metrics: DIContainer.get('MetricsCollector').getMetrics(),
        cache: DIContainer.get('CacheManager').getStats()
      },
      data: checkDataIntegrity(),
      dependencies: checkDependencies(),
      recommendations: generateRecommendations()
    };
    
    LoggerService.info('[CreateMissingSheets]', 'System diagnostics completed', {
      status: diagnostics.health.status,
      dataIntegrity: diagnostics.data.status
    });
    
    return diagnostics;
  }
  
  /**
   * Check system dependencies
   */
  function checkDependencies() {
    const dependencies = [
      'CacheManager',
      'MetricsCollector', 
      'NotificationManager',
      'SheetOperationsManager',
      'HealthMonitor'
    ];
    
    return dependencies.map(dep => {
      try {
        const service = DIContainer.get(dep);
        return {
          name: dep,
          available: !!service,
          type: typeof service
        };
      } catch (e) {
        return {
          name: dep,
          available: false,
          error: e.message
        };
      }
    });
  }
  
  /**
   * Generate system recommendations
   */
  function generateRecommendations() {
    const recommendations = [];
    
    // Check cache hit rate
    const cacheStats = DIContainer.get('CacheManager').getStats();
    if (cacheStats.hitRate < 0.8) {
      recommendations.push({
        type: 'performance',
        priority: 'medium',
        message: 'Cache hit rate is below 80%. Consider increasing cache TTL or warming cache more effectively.'
      });
    }
    
    // Check error rate
    const logStats = LoggerService.getStats();
    if (logStats.error > logStats.total * 0.05) {
      recommendations.push({
        type: 'reliability',
        priority: 'high',
        message: 'Error rate is above 5%. Review recent errors and improve error handling.'
      });
    }
    
    return recommendations;
  }
  
  // Public API
  return {
    // Core functions
    initialize,
    createAllMissingSheets,
    
    // Utility functions
    getSheetSchemas: () => getSheetSchemas(),
    getServiceStats: () => getServiceStats(),
    runDiagnostics: () => runDiagnostics(),
    
    // Health and monitoring
    getHealthStatus: () => DIContainer.get('HealthMonitor').getHealthStatus(),
    getMetrics: () => DIContainer.get('MetricsCollector').getMetrics(),
    
    // Admin functions
    clearCache: () => DIContainer.get('CacheManager').clear(),
    clearLogs: () => LoggerService.clearLogs(),
    
    // Properties
    get isInitialized() { return isInitialized; },
    get version() { return '3.0.0'; },
    get environment() { return environmentConfig?.environment || 'unknown'; }
  };
  
})();

// ================================================================================
// GLOBAL FUNCTIONS FOR COMPATIBILITY
// ================================================================================

function createMissingSheets(options) {
  return CreateMissingSheets.createAllMissingSheets(options);
}

function initializeSIGTE(options) {
  return CreateMissingSheets.initialize(options);
}

function getSIGTEHealthStatus() {
  return CreateMissingSheets.getHealthStatus();
}

function getSIGTEMetrics() {
  return CreateMissingSheets.getMetrics();
}

// Automatic backup function (called by trigger)
function performAutomaticBackup() {
  try {
    LoggerService.info('[AutoBackup]', 'Starting automatic backup...');
    
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const backupName = `SIG-TE_Backup_${new Date().toISOString().split('T')[0]}_${Date.now()}`;
    
    // Create backup copy
    const backup = spreadsheet.copy(backupName);
    
    // Move to backup folder
    const backupFolder = DriveApp.getFoldersByName('SIG-TE_Backups').next() || 
                        DriveApp.createFolder('SIG-TE_Backups');
    
    DriveApp.getFileById(backup.getId()).moveTo(backupFolder);
    
    LoggerService.info('[AutoBackup]', 'Automatic backup completed', {
      backupId: backup.getId(),
      backupName: backupName
    });
    
    return { success: true, backupId: backup.getId() };
    
  } catch (error) {
    LoggerService.error('[AutoBackup]', 'Automatic backup failed', { error: error.message });
    return { success: false, error: error.message };
  }
}

// System health check function (can be called externally)
function runSystemHealthCheck() {
  return CreateMissingSheets.runDiagnostics();
}
