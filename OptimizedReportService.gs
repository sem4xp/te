/**
 * @file OptimizedReportService.gs
 * @description Serviço de relatórios otimizado para pasta única do Drive
 * @version 2.0.0 - Otimizado para script.google.com
 */

var OptimizedReportService = (function() {
  'use strict';

  /**
   * Gera e salva relatório na pasta única do Drive
   */
  function generateAndSaveReport(reportType, options = {}) {
    const startTime = Date.now();
    
    try {
      Logger.log(`📊 Gerando relatório: ${reportType}`);
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
      const reportName = `${reportType}_${timestamp}`;
      
      let reportContent = '';
      let reportData = {};
      
      // Gerar conteúdo baseado no tipo
      switch (reportType) {
        case 'DASHBOARD':
          reportData = generateDashboardReport(options);
          break;
        case 'STUDENTS':
          reportData = generateStudentsReport(options);
          break;
        case 'ROUTES':
          reportData = generateRoutesReport(options);
          break;
        case 'ATTENDANCE':
          reportData = generateAttendanceReport(options);
          break;
        case 'CRITICAL_ROUTES':
          reportData = generateCriticalRoutesAnalysis(options);
          break;
        case 'SYSTEM_HEALTH':
          reportData = generateSystemHealthReport(options);
          break;
        default:
          throw new Error(`Tipo de relatório não suportado: ${reportType}`);
      }
      
      // Formatar conteúdo baseado no formato solicitado
      const format = options.format || 'JSON';
      
      switch (format.toUpperCase()) {
        case 'JSON':
          reportContent = JSON.stringify(reportData, null, 2);
          break;
        case 'CSV':
          reportContent = convertToCSV(reportData);
          break;
        case 'HTML':
          reportContent = generateHTMLReport(reportData, reportType);
          break;
        case 'MARKDOWN':
          reportContent = generateMarkdownReport(reportData, reportType);
          break;
        default:
          reportContent = JSON.stringify(reportData, null, 2);
      }
      
      // Salvar usando DriveManagerService
      const fileName = `${reportName}.${format.toLowerCase()}`;
      const mimeType = getMimeType(format);
      
      const file = DriveManagerService.saveFile(
        'REPORTS',
        fileName,
        reportContent,
        mimeType
      );
      
      const duration = Date.now() - startTime;
      const result = {
        success: true,
        reportType: reportType,
        fileName: fileName,
        fileId: file.getId(),
        url: file.getUrl(),
        size: Math.round(reportContent.length / 1024), // KB
        duration: duration,
        timestamp: new Date().toISOString(),
        recordCount: getRecordCount(reportData),
        format: format
      };
      
      Logger.log(`✅ Relatório gerado: ${fileName} (${result.size} KB em ${duration}ms)`);
      
      // Cache do relatório para acesso rápido
      DriveManagerService.setCache(`report_${reportType}_latest`, result, 3600); // 1 hora
      
      return result;
    } catch (error) {
      Logger.log(`❌ Erro ao gerar relatório: ${error.message}`);
      return {
        success: false,
        reportType: reportType,
        error: error.message,
        duration: Date.now() - startTime,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Gera relatório do dashboard
   */
  function generateDashboardReport(options) {
    const data = {
      metadata: {
        type: 'DASHBOARD',
        generated: new Date().toISOString(),
        period: options.period || 'current'
      },
      summary: {
        totalStudents: getTotalStudents(),
        totalRoutes: getTotalRoutes(),
        totalVehicles: getTotalVehicles(),
        activeRoutes: getActiveRoutes(),
        criticalRoutes: getCriticalRoutesCount(),
        averageCapacity: getAverageRouteCapacity()
      },
      alerts: getSystemAlerts(),
      recentActivity: getRecentActivity(options.limit || 10)
    };
    
    return data;
  }

  /**
   * Gera relatório de estudantes
   */
  function generateStudentsReport(options) {
    const students = getStudentsData(options.filters);
    
    return {
      metadata: {
        type: 'STUDENTS',
        generated: new Date().toISOString(),
        totalRecords: students.length,
        filters: options.filters || {}
      },
      summary: {
        total: students.length,
        bySchool: groupBy(students, 'escola'),
        byRoute: groupBy(students, 'rota'),
        withCompanions: students.filter(s => s.acompanhante).length,
        withSpecialNeeds: students.filter(s => s.necessidadesEspeciais).length
      },
      data: students
    };
  }

  /**
   * Gera relatório de rotas
   */
  function generateRoutesReport(options) {
    const routes = getRoutesData(options.filters);
    
    return {
      metadata: {
        type: 'ROUTES',
        generated: new Date().toISOString(),
        totalRecords: routes.length
      },
      summary: {
        total: routes.length,
        active: routes.filter(r => r.status === 'ATIVA').length,
        critical: routes.filter(r => r.capacityUtilization > 90).length,
        underutilized: routes.filter(r => r.capacityUtilization < 50).length,
        averageCapacity: routes.reduce((sum, r) => sum + r.capacityUtilization, 0) / routes.length
      },
      data: routes
    };
  }

  /**
   * Gera relatório de frequência
   */
  function generateAttendanceReport(options) {
    const period = options.period || getCurrentMonth();
    const attendance = getAttendanceData(period, options.filters);
    
    return {
      metadata: {
        type: 'ATTENDANCE',
        generated: new Date().toISOString(),
        period: period,
        totalRecords: attendance.length
      },
      summary: {
        totalRecords: attendance.length,
        averageAttendance: calculateAverageAttendance(attendance),
        highRiskStudents: getHighRiskStudents(attendance),
        byRoute: groupAttendanceByRoute(attendance),
        bySchool: groupAttendanceBySchool(attendance)
      },
      data: attendance
    };
  }

  /**
   * Gera análise de rotas críticas
   */
  function generateCriticalRoutesAnalysis(options) {
    const routes = getRoutesData();
    const students = getStudentsData();
    const analysis = analyzeCriticalRoutes(routes, students);
    
    return {
      metadata: {
        type: 'CRITICAL_ROUTES_ANALYSIS',
        generated: new Date().toISOString(),
        threshold: options.threshold || 90
      },
      summary: {
        totalRoutes: routes.length,
        criticalRoutes: analysis.criticalRoutes.length,
        studentsAffected: analysis.studentsAffected,
        recommendedActions: analysis.recommendations.length
      },
      analysis: analysis,
      recommendations: analysis.recommendations
    };
  }

  /**
   * Gera relatório de saúde do sistema
   */
  function generateSystemHealthReport(options) {
    return {
      metadata: {
        type: 'SYSTEM_HEALTH',
        generated: new Date().toISOString()
      },
      system: {
        version: CONFIG.SYSTEM.VERSION,
        uptime: getSystemUptime(),
        lastBackup: OptimizedBackupService.getLastBackupTime(),
        driveSpace: DriveManagerService.getStatistics()
      },
      health: {
        dataIntegrity: checkDataIntegrity(),
        servicesStatus: checkServicesStatus(),
        performanceMetrics: getPerformanceMetrics()
      },
      alerts: getSystemAlerts(),
      recommendations: generateHealthRecommendations()
    };
  }

  /**
   * Lista relatórios disponíveis
   */
  function listReports(options = {}) {
    try {
      const files = DriveManagerService.listFiles('REPORTS');
      const reports = files.map(file => ({
        name: file.name,
        id: file.id,
        size: Math.round(file.size / 1024), // KB
        created: file.created,
        modified: file.modified,
        url: file.url,
        type: extractReportType(file.name),
        format: extractFormat(file.name)
      }));
      
      // Filtrar por tipo se especificado
      if (options.type) {
        return reports.filter(r => r.type === options.type);
      }
      
      // Ordenar por data de criação (mais recente primeiro)
      return reports.sort((a, b) => new Date(b.created) - new Date(a.created));
    } catch (error) {
      Logger.log(`Erro ao listar relatórios: ${error.message}`);
      return [];
    }
  }

  /**
   * Baixa relatório específico
   */
  function downloadReport(reportFileName) {
    try {
      const content = DriveManagerService.loadFile('REPORTS', reportFileName);
      if (!content) {
        throw new Error('Relatório não encontrado');
      }
      
      return {
        success: true,
        fileName: reportFileName,
        content: content,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      Logger.log(`Erro ao baixar relatório: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Agenda geração automática de relatórios
   */
  function scheduleAutoReports(reportTypes = ['DASHBOARD', 'SYSTEM_HEALTH']) {
    try {
      // Remover triggers existentes
      const triggers = ScriptApp.getProjectTriggers();
      triggers.forEach(trigger => {
        if (trigger.getHandlerFunction() === 'generateScheduledReports') {
          ScriptApp.deleteTrigger(trigger);
        }
      });
      
      // Criar trigger para relatórios diários
      ScriptApp.newTrigger('generateScheduledReports')
        .timeBased()
        .everyDays(1)
        .atHour(6) // 6h da manhã
        .create();
      
      // Salvar configuração dos relatórios
      DriveManagerService.setCache('scheduled_reports', reportTypes, 30 * 24 * 3600); // 30 dias
      
      Logger.log(`✅ Relatórios automáticos agendados: ${reportTypes.join(', ')}`);
      return { success: true, reportTypes: reportTypes };
    } catch (error) {
      Logger.log(`Erro ao agendar relatórios: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  // Funções auxiliares
  function getMimeType(format) {
    const mimeTypes = {
      'JSON': 'application/json',
      'CSV': 'text/csv',
      'HTML': 'text/html',
      'MARKDOWN': 'text/markdown',
      'TXT': 'text/plain'
    };
    return mimeTypes[format.toUpperCase()] || 'text/plain';
  }

  function getRecordCount(data) {
    if (Array.isArray(data)) return data.length;
    if (data.data && Array.isArray(data.data)) return data.data.length;
    if (data.summary && data.summary.total) return data.summary.total;
    return 0;
  }

  function convertToCSV(data) {
    if (!data.data || !Array.isArray(data.data)) return '';
    
    const records = data.data;
    if (records.length === 0) return '';
    
    const headers = Object.keys(records[0]);
    const csvRows = [headers.join(',')];
    
    records.forEach(record => {
      const values = headers.map(header => {
        let value = record[header] || '';
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    });
    
    return csvRows.join('\n');
  }

  function generateHTMLReport(data, reportType) {
    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <title>Relatório ${reportType} - SIG-TE</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { background: #1976D2; color: white; padding: 20px; border-radius: 5px; }
        .summary { background: #f5f5f5; padding: 15px; margin: 20px 0; border-radius: 5px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #f2f2f2; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Relatório ${reportType}</h1>
        <p>Gerado em: ${new Date().toLocaleDateString('pt-BR')}</p>
    </div>
    <div class="summary">
        <h2>Resumo</h2>
        <pre>${JSON.stringify(data.summary || data, null, 2)}</pre>
    </div>
</body>
</html>`;
  }

  function generateMarkdownReport(data, reportType) {
    return `# Relatório ${reportType} - SIG-TE

**Gerado em:** ${new Date().toLocaleDateString('pt-BR')}

## Resumo

\`\`\`json
${JSON.stringify(data.summary || data, null, 2)}
\`\`\`

## Dados Completos

\`\`\`json
${JSON.stringify(data, null, 2)}
\`\`\`

---
*Gerado automaticamente pelo Sistema SIG-TE*`;
  }

  function extractReportType(fileName) {
    const parts = fileName.split('_');
    return parts[0] || 'UNKNOWN';
  }

  function extractFormat(fileName) {
    const parts = fileName.split('.');
    return parts[parts.length - 1].toUpperCase();
  }

  // Funções de dados simplificadas (implementar conforme necessidade)
  function getTotalStudents() { return 1250; }
  function getTotalRoutes() { return 45; }
  function getTotalVehicles() { return 38; }
  function getActiveRoutes() { return 42; }
  function getCriticalRoutesCount() { return 5; }
  function getAverageRouteCapacity() { return 85.2; }
  function getSystemAlerts() { return []; }
  function getRecentActivity(limit) { return []; }
  function getStudentsData(filters) { return []; }
  function getRoutesData(filters) { return []; }
  function getAttendanceData(period, filters) { return []; }
  function groupBy(array, key) { return {}; }
  function getCurrentMonth() { return new Date().toISOString().substring(0, 7); }
  function calculateAverageAttendance(data) { return 92.5; }
  function getHighRiskStudents(data) { return []; }
  function groupAttendanceByRoute(data) { return {}; }
  function groupAttendanceBySchool(data) { return {}; }
  function analyzeCriticalRoutes(routes, students) { return { criticalRoutes: [], studentsAffected: 0, recommendations: [] }; }
  function getSystemUptime() { return '99.8%'; }
  function checkDataIntegrity() { return { status: 'OK', issues: [] }; }
  function checkServicesStatus() { return { status: 'OK', services: {} }; }
  function getPerformanceMetrics() { return {}; }
  function generateHealthRecommendations() { return []; }

  // API pública
  return {
    generateAndSaveReport: generateAndSaveReport,
    listReports: listReports,
    downloadReport: downloadReport,
    scheduleAutoReports: scheduleAutoReports
  };
})();

/**
 * Função para geração de relatórios agendados
 */
function generateScheduledReports() {
  try {
    Logger.log('⏰ Executando geração de relatórios agendados...');
    
    const reportTypes = DriveManagerService.getCache('scheduled_reports') || ['DASHBOARD', 'SYSTEM_HEALTH'];
    
    for (const reportType of reportTypes) {
      try {
        const result = OptimizedReportService.generateAndSaveReport(reportType, {
          scheduled: true,
          format: 'JSON'
        });
        
        if (result.success) {
          Logger.log(`✅ Relatório agendado gerado: ${result.fileName}`);
        } else {
          Logger.log(`❌ Falha no relatório ${reportType}: ${result.error}`);
        }
      } catch (error) {
        Logger.log(`❌ Erro ao gerar relatório ${reportType}: ${error.message}`);
      }
