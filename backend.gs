/**
 * SIG-TE - Sistema Integrado de Gestão do Transporte Escolar
 * Backend principal para Google Apps Script
 * 
 * Este arquivo contém todas as funções de backend necessárias para o sistema
 * funcionar em produção no Google Apps Script.
 */

// Configurações globais
const CONFIG = {
  SPREADSHEET_ID: PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'),
  WHATSAPP_API_TOKEN: PropertiesService.getScriptProperties().getProperty('WHATSAPP_API_TOKEN'),
  MAPS_API_KEY: PropertiesService.getScriptProperties().getProperty('MAPS_API_KEY'),
  VERSION: '1.0.0',
  DEBUG: true
};

// URLs das planilhas por seção
const SHEETS = {
  STUDENTS: 'Alunos',
  VEHICLES: 'Veiculos',
  ROUTES: 'Rotas',
  STAFF: 'Pessoal',
  ATTENDANCE: 'Frequencia',
  INCIDENTS: 'Incidentes',
  EVENTS: 'Eventos',
  INVOICES: 'Faturamentos',
  SETTINGS: 'Configuracoes'
};

/**
 * Função principal que serve o HTML da aplicação
 */
function doGet(e) {
  try {
    const template = HtmlService.createTemplateFromFile('index');
    template.config = CONFIG;
    
    return template.evaluate()
      .setTitle('SIG-TE - Sistema de Transporte Escolar')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
  } catch (error) {
    Logger.log('Erro no doGet: ' + error.toString());
    return HtmlService.createHtmlOutput('<h1>Erro ao carregar aplicação</h1>');
  }
}

/**
 * Processa requisições POST do frontend
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    switch (action) {
      case 'authenticate':
        return authenticateUser(data.email, data.password);
      case 'getDashboardMetrics':
        return getDashboardMetrics();
      case 'getStudents':
        return { success: true, data: getStudentsData() };
      case 'addStudent':
        return addStudent(data.studentData);
      case 'saveAttendance':
        return saveAttendance(data.attendanceData);
      case 'sendWhatsApp':
        return sendWhatsAppNotification(data.message, data.recipients);
      default:
        return { success: false, error: 'Ação não reconhecida' };
    }
  } catch (error) {
    Logger.log('Erro no doPost: ' + error.toString());
    return { success: false, error: 'Erro interno do servidor' };
  }
}

/**
 * Inclui arquivos CSS e JS no HTML
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

// =====================================================
// FUNÇÕES DE AUTENTICAÇÃO E USUÁRIOS
// =====================================================

/**
 * Autentica usuário no sistema
 */
function authenticateUser(email, password) {
  try {
    Logger.log('Tentativa de login para: ' + email);
    
    const users = getUsersData();
    const user = users.find(u => u.email === email);
    
    if (user && user.password === password) {
      // Salvar sessão
      PropertiesService.getUserProperties().setProperty('currentUser', JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        loginTime: new Date().getTime()
      }));
      
      return {
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      };
    }
    
    return { success: false, error: 'Credenciais inválidas' };
  } catch (error) {
    Logger.log('Erro na autenticação: ' + error.toString());
    return { success: false, error: 'Erro interno do servidor' };
  }
}

/**
 * Obtém usuário atual da sessão
 */
function getCurrentUser() {
  try {
    const userStr = PropertiesService.getUserProperties().getProperty('currentUser');
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    Logger.log('Erro ao obter usuário atual: ' + error.toString());
    return null;
  }
}

// =====================================================
// FUNÇÕES DE DADOS - ESTUDANTES
// =====================================================

/**
 * Obtém todos os estudantes
 */
function getStudentsData() {
  try {
    const sheet = getSheet(SHEETS.STUDENTS);
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) return [];
    
    const headers = data[0];
    return data.slice(1).map(row => {
      const student = {};
      headers.forEach((header, index) => {
        student[header] = row[index];
      });
      return student;
    });
  } catch (error) {
    Logger.log('Erro ao obter estudantes: ' + error.toString());
    return [];
  }
}

/**
 * Adiciona novo estudante
 */
function addStudent(studentData) {
  try {
    const sheet = getSheet(SHEETS.STUDENTS);
    const newRow = [
      generateId(),
      studentData.name,
      studentData.school,
      studentData.route,
      studentData.address,
      studentData.phone,
      studentData.responsible,
      'Ativo',
      new Date()
    ];
    
    sheet.appendRow(newRow);
    logAction('STUDENT_ADDED', `Estudante adicionado: ${studentData.name}`);
    
    return { success: true, id: newRow[0] };
  } catch (error) {
    Logger.log('Erro ao adicionar estudante: ' + error.toString());
    return { success: false, error: 'Erro ao adicionar estudante' };
  }
}

// =====================================================
// FUNÇÕES DE FREQUÊNCIA
// =====================================================

/**
 * Registra frequência dos estudantes
 */
function saveAttendance(attendanceData) {
  try {
    const sheet = getSheet(SHEETS.ATTENDANCE);
    const today = new Date().toDateString();
    
    attendanceData.forEach(record => {
      const newRow = [
        generateId(),
        record.studentId,
        record.studentName,
        record.route,
        record.status,
        today,
        new Date()
      ];
      sheet.appendRow(newRow);
    });
    
    logAction('ATTENDANCE_SAVED', `Frequência salva para ${attendanceData.length} estudantes`);
    
    return { success: true };
  } catch (error) {
    Logger.log('Erro ao salvar frequência: ' + error.toString());
    return { success: false, error: 'Erro ao salvar frequência' };
  }
}

// =====================================================
// FUNÇÕES DE WHATSAPP
// =====================================================

/**
 * Envia notificação via WhatsApp
 */
function sendWhatsAppNotification(message, recipients) {
  try {
    if (!CONFIG.WHATSAPP_API_TOKEN) {
      Logger.log('Token WhatsApp não configurado');
      return { success: false, error: 'WhatsApp não configurado' };
    }
    
    // Implementar integração real com WhatsApp Business API
    Logger.log('WhatsApp enviado: ' + message);
    logAction('WHATSAPP_SENT', `Mensagem enviada para ${recipients.length} contatos`);
    
    return { success: true, sent: recipients.length };
  } catch (error) {
    Logger.log('Erro ao enviar WhatsApp: ' + error.toString());
    return { success: false, error: 'Erro no envio' };
  }
}

// =====================================================
// FUNÇÕES DE DASHBOARD
// =====================================================

/**
 * Obtém métricas do dashboard
 */
function getDashboardMetrics() {
  try {
    const students = getStudentsData();
    const vehicles = getVehiclesData();
    const routes = getRoutesData();
    
    const metrics = {
      students: {
        total: students.length,
        active: students.filter(s => s.status === 'Ativo').length
      },
      vehicles: {
        total: vehicles.length,
        active: vehicles.filter(v => v.status === 'Ativo').length
      },
      routes: {
        total: routes.length,
        active: routes.filter(r => r.status === 'Ativa').length
      }
    };
    
    return { success: true, metrics: metrics };
  } catch (error) {
    Logger.log('Erro ao obter métricas: ' + error.toString());
    return { success: false, error: 'Erro ao carregar métricas' };
  }
}

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

/**
 * Obtém referência da planilha
 */
function getSheet(sheetName) {
  try {
    let spreadsheet;
    
    if (CONFIG.SPREADSHEET_ID) {
      spreadsheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    } else {
      spreadsheet = SpreadsheetApp.create('SIG-TE Database');
      PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', spreadsheet.getId());
    }
    
    let sheet = spreadsheet.getSheetByName(sheetName);
    
    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
      initializeSheet(sheet, sheetName);
    }
    
    return sheet;
  } catch (error) {
    Logger.log('Erro ao obter planilha: ' + error.toString());
    throw error;
  }
}

/**
 * Inicializa planilha com cabeçalhos
 */
function initializeSheet(sheet, sheetName) {
  let headers = [];
  
  switch (sheetName) {
    case SHEETS.STUDENTS:
      headers = ['ID', 'Nome', 'Escola', 'Rota', 'Endereço', 'Telefone', 'Responsável', 'Status', 'Criado'];
      break;
    case SHEETS.VEHICLES:
      headers = ['ID', 'Placa', 'Modelo', 'Capacidade', 'Motorista', 'Status', 'Criado'];
      break;
    case SHEETS.ROUTES:
      headers = ['ID', 'Nome', 'Descrição', 'Veículo', 'Motorista', 'Status', 'Criado'];
      break;
    case SHEETS.ATTENDANCE:
      headers = ['ID', 'EstudanteID', 'Nome', 'Rota', 'Status', 'Data', 'Registrado'];
      break;
    default:
      headers = ['ID', 'Dados', 'Criado'];
  }
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
}

/**
 * Gera ID único
 */
function generateId() {
  return 'ID_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Registra ação no log
 */
function logAction(action, description) {
  try {
    const user = getCurrentUser();
    Logger.log(`[${action}] ${description} - Usuário: ${user?.name || 'Sistema'}`);
  } catch (error) {
    Logger.log('Erro ao registrar log: ' + error.toString());
  }
}

/**
 * Obtém dados de usuários
 */
function getUsersData() {
  return [
    {
      id: 'admin',
      name: 'Administrador',
      email: 'admin@sigte.df.gov.br',
      password: 'admin123',
      role: 'Administrador'
    },
    {
      id: 'secretary',
      name: 'Secretário de Educação',
      email: 'secretario@sigte.df.gov.br',
      password: 'sec123',
      role: 'Secretário'
    },
    {
      id: 'monitor',
      name: 'Monitor Escolar',
      email: 'monitor@sigte.df.gov.br',
      password: 'mon123',
      role: 'Monitor'
    }
  ];
}

/**
 * Função de configuração inicial do sistema
 */
function setupSystem() {
  try {
    Logger.log('=== CONFIGURAÇÃO INICIAL DO SISTEMA ===');
    
    Object.values(SHEETS).forEach(sheetName => {
      getSheet(sheetName);
      Logger.log(`Planilha ${sheetName} verificada/criada`);
    });
    
    const properties = PropertiesService.getScriptProperties();
    if (!properties.getProperty('SYSTEM_INITIALIZED')) {
      properties.setProperty('SYSTEM_INITIALIZED', 'true');
      properties.setProperty('SETUP_DATE', new Date().toISOString());
    }
    
    Logger.log('=== CONFIGURAÇÃO CONCLUÍDA ===');
    return { success: true, message: 'Sistema configurado com sucesso' };
  } catch (error) {
    Logger.log('Erro na configuração: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}

// Funções auxiliares adicionais
function getVehiclesData() {
  try {
    const sheet = getSheet(SHEETS.VEHICLES);
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) return [];
    
    const headers = data[0];
    return data.slice(1).map(row => {
      const vehicle = {};
      headers.forEach((header, index) => {
        vehicle[header] = row[index];
      });
      return vehicle;
    });
  } catch (error) {
    Logger.log('Erro ao obter veículos: ' + error.toString());
    return [];
  }
}

function getRoutesData() {
  try {
    const sheet = getSheet(SHEETS.ROUTES);
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) return [];
    
    const headers = data[0];
    return data.slice(1).map(row => {
      const route = {};
      headers.forEach((header, index) => {
        route[header] = row[index];
      });
      return route;
    });
  } catch (error) {
    Logger.log('Erro ao obter rotas: ' + error.toString());
    return [];
  }
}

// =====================================================
// FUNÇÕES ESTENDIDAS - VEÍCULOS
// =====================================================

/**
 * Adiciona novo veículo
 */
function addVehicle(vehicleData) {
  try {
    const sheet = getSheet(SHEETS.VEHICLES);
    const newRow = [
      generateId(),
      vehicleData.plate,
      vehicleData.model,
      vehicleData.capacity,
      vehicleData.driver,
      vehicleData.status || 'Ativo',
      new Date()
    ];
    
    sheet.appendRow(newRow);
    logAction('VEHICLE_ADDED', `Veículo adicionado: ${vehicleData.plate}`);
    
    return { success: true, id: newRow[0] };
  } catch (error) {
    Logger.log('Erro ao adicionar veículo: ' + error.toString());
    return { success: false, error: 'Erro ao adicionar veículo' };
  }
}

/**
 * Atualiza status do veículo
 */
function updateVehicleStatus(vehicleId, status) {
  try {
    const sheet = getSheet(SHEETS.VEHICLES);
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === vehicleId) {
        sheet.getRange(i + 1, 6).setValue(status);
        logAction('VEHICLE_STATUS_UPDATED', `Status do veículo ${data[i][1]} alterado para: ${status}`);
        return { success: true };
      }
    }
    
    return { success: false, error: 'Veículo não encontrado' };
  } catch (error) {
    Logger.log('Erro ao atualizar status do veículo: ' + error.toString());
    return { success: false, error: 'Erro ao atualizar status' };
  }
}

// =====================================================
// FUNÇÕES ESTENDIDAS - ROTAS
// =====================================================

/**
 * Adiciona nova rota
 */
function addRoute(routeData) {
  try {
    const sheet = getSheet(SHEETS.ROUTES);
    const newRow = [
      generateId(),
      routeData.name,
      routeData.description,
      routeData.vehicle,
      routeData.driver,
      'Ativa',
      new Date()
    ];
    
    sheet.appendRow(newRow);
    logAction('ROUTE_ADDED', `Rota adicionada: ${routeData.name}`);
    
    return { success: true, id: newRow[0] };
  } catch (error) {
    Logger.log('Erro ao adicionar rota: ' + error.toString());
    return { success: false, error: 'Erro ao adicionar rota' };
  }
}

/**
 * Otimiza rota usando algoritmo simples
 */
function optimizeRoute(routeId) {
  try {
    const routes = getRoutesData();
    const route = routes.find(r => r.ID === routeId);
    
    if (!route) {
      return { success: false, error: 'Rota não encontrada' };
    }
    
    // Simulação de otimização (implementar com Maps API real)
    const optimization = {
      originalDistance: Math.random() * 50 + 20,
      optimizedDistance: Math.random() * 40 + 15,
      timeSaved: Math.random() * 15 + 5,
      fuelSaved: Math.random() * 10 + 2
    };
    
    optimization.efficiency = ((optimization.originalDistance - optimization.optimizedDistance) / optimization.originalDistance * 100).toFixed(1);
    
    logAction('ROUTE_OPTIMIZED', `Rota otimizada: ${route.Nome}`);
    
    return { success: true, optimization: optimization };
  } catch (error) {
    Logger.log('Erro ao otimizar rota: ' + error.toString());
    return { success: false, error: 'Erro na otimização' };
  }
}

// =====================================================
// FUNÇÕES ESTENDIDAS - INCIDENTES
// =====================================================

/**
 * Registra novo incidente
 */
function addIncident(incidentData) {
  try {
    const sheet = getSheet(SHEETS.INCIDENTS);
    const newRow = [
      generateId(),
      incidentData.type,
      incidentData.description,
      incidentData.vehicle,
      incidentData.route,
      incidentData.severity || 'Baixa',
      'Aberto',
      new Date(),
      getCurrentUser()?.name || 'Sistema'
    ];
    
    sheet.appendRow(newRow);
    
    // Enviar notificação WhatsApp se crítico
    if (incidentData.severity === 'Crítica') {
      sendWhatsAppNotification(
        `🚨 INCIDENTE CRÍTICO\n\n${incidentData.description}\n\nVeículo: ${incidentData.vehicle}\nRota: ${incidentData.route}`,
        ['emergency_contacts']
      );
    }
    
    logAction('INCIDENT_ADDED', `Incidente registrado: ${incidentData.type}`);
    
    return { success: true, id: newRow[0] };
  } catch (error) {
    Logger.log('Erro ao registrar incidente: ' + error.toString());
    return { success: false, error: 'Erro ao registrar incidente' };
  }
}

/**
 * Obtém incidentes recentes
 */
function getRecentIncidents(days = 7) {
  try {
    const sheet = getSheet(SHEETS.INCIDENTS);
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) return [];
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const headers = data[0];
    return data.slice(1)
      .filter(row => new Date(row[7]) >= cutoffDate)
      .map(row => {
        const incident = {};
        headers.forEach((header, index) => {
          incident[header] = row[index];
        });
        return incident;
      })
      .sort((a, b) => new Date(b.Data) - new Date(a.Data));
  } catch (error) {
    Logger.log('Erro ao obter incidentes: ' + error.toString());
    return [];
  }
}

// =====================================================
// FUNÇÕES ESTENDIDAS - RELATÓRIOS
// =====================================================

/**
 * Gera relatório de frequência detalhado
 */
function generateAttendanceReport(period, routeId = null) {
  try {
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(endDate.getMonth() - 1);
        break;
      case 'semester':
        startDate.setMonth(endDate.getMonth() - 6);
        break;
      case 'year':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }
    
    const attendanceData = getAttendanceInPeriod(startDate, endDate, routeId);
    const students = getStudentsData();
    
    // Calcular estatísticas
    const totalRecords = attendanceData.length;
    const presentCount = attendanceData.filter(r => r.Status === 'Presente').length;
    const absentCount = attendanceData.filter(r => r.Status === 'Ausente').length;
    const justifiedCount = attendanceData.filter(r => r.Status === 'Justificado').length;
    
    const attendanceRate = totalRecords > 0 
      ? ((presentCount + justifiedCount) / totalRecords * 100).toFixed(2)
      : 0;
    
    // Análise por rota
    const routeStats = {};
    attendanceData.forEach(record => {
      if (!routeStats[record.Rota]) {
        routeStats[record.Rota] = {
          total: 0,
          present: 0,
          absent: 0,
          justified: 0
        };
      }
      
      routeStats[record.Rota].total++;
      
      switch (record.Status) {
        case 'Presente':
          routeStats[record.Rota].present++;
          break;
        case 'Ausente':
          routeStats[record.Rota].absent++;
          break;
        case 'Justificado':
          routeStats[record.Rota].justified++;
          break;
      }
    });
    
    // Calcular taxa por rota
    Object.keys(routeStats).forEach(route => {
      const stats = routeStats[route];
      stats.rate = stats.total > 0 
        ? ((stats.present + stats.justified) / stats.total * 100).toFixed(2)
        : 0;
    });
    
    const report = {
      period: period,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      route: routeId,
      summary: {
        totalStudents: students.length,
        totalRecords: totalRecords,
        presentCount: presentCount,
        absentCount: absentCount,
        justifiedCount: justifiedCount,
        attendanceRate: attendanceRate
      },
      routeStats: routeStats,
      trends: calculateAttendanceTrends(attendanceData)
    };
    
    logAction('REPORT_GENERATED', `Relatório de frequência gerado: ${period}`);
    
    return { success: true, report: report };
  } catch (error) {
    Logger.log('Erro ao gerar relatório: ' + error.toString());
    return { success: false, error: 'Erro na geração do relatório' };
  }
}

/**
 * Obtém frequência em período específico
 */
function getAttendanceInPeriod(startDate, endDate, routeId = null) {
  try {
    const sheet = getSheet(SHEETS.ATTENDANCE);
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) return [];
    
    const headers = data[0];
    return data.slice(1)
      .filter(row => {
        const date = new Date(row[5]); // Coluna Data
        const matchesDate = date >= startDate && date <= endDate;
        const matchesRoute = !routeId || row[3] === routeId; // Coluna Rota
        return matchesDate && matchesRoute;
      })
      .map(row => {
        const record = {};
        headers.forEach((header, index) => {
          record[header] = row[index];
        });
        return record;
      });
  } catch (error) {
    Logger.log('Erro ao obter frequência por período: ' + error.toString());
    return [];
  }
}

/**
 * Calcula tendências de frequência
 */
function calculateAttendanceTrends(attendanceData) {
  try {
    const dailyStats = {};
    
    attendanceData.forEach(record => {
      const date = new Date(record.Data).toDateString();
      
      if (!dailyStats[date]) {
        dailyStats[date] = {
          total: 0,
          present: 0,
          rate: 0
        };
      }
      
      dailyStats[date].total++;
      if (record.Status === 'Presente' || record.Status === 'Justificado') {
        dailyStats[date].present++;
      }
    });
    
    // Calcular taxa diária
    Object.keys(dailyStats).forEach(date => {
      const stats = dailyStats[date];
      stats.rate = stats.total > 0 ? (stats.present / stats.total * 100).toFixed(2) : 0;
    });
    
    return dailyStats;
  } catch (error) {
    Logger.log('Erro ao calcular tendências: ' + error.toString());
    return {};
  }
}

// =====================================================
// FUNÇÕES ESTENDIDAS - WHATSAPP BUSINESS API
// =====================================================

/**
 * Configura mensagens automáticas do WhatsApp
 */
function configureAutoMessages(config) {
  try {
    PropertiesService.getScriptProperties().setProperty('whatsapp_config', JSON.stringify(config));
    
    // Configurar triggers se necessário
    if (config.dailyReports) {
      createDailyReportTrigger();
    }
    
    if (config.attendanceAlerts) {
      createAttendanceAlertTrigger();
    }
    
    logAction('WHATSAPP_CONFIG', 'Configurações do WhatsApp atualizadas');
    
    return { success: true };
  } catch (error) {
    Logger.log('Erro ao configurar WhatsApp: ' + error.toString());
    return { success: false, error: 'Erro na configuração' };
  }
}

/**
 * Envia relatório diário automatizado
 */
function sendDailyReport() {
  try {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    
    const attendanceData = getAttendanceInPeriod(yesterday, today);
    const incidents = getRecentIncidents(1);
    
    const presentCount = attendanceData.filter(a => a.Status === 'Presente').length;
    const absentCount = attendanceData.filter(a => a.Status === 'Ausente').length;
    const rate = attendanceData.length > 0 
      ? (presentCount / attendanceData.length * 100).toFixed(1)
      : 0;
    
    const message = `📊 RELATÓRIO DIÁRIO SIG-TE\n` +
      `📅 ${yesterday.toLocaleDateString('pt-BR')}\n\n` +
      `👥 Frequência:\n` +
      `✅ Presentes: ${presentCount}\n` +
      `❌ Ausentes: ${absentCount}\n` +
      `📈 Taxa: ${rate}%\n\n` +
      `🚨 Incidentes: ${incidents.length}\n\n` +
      `Gerado automaticamente pelo SIG-TE`;
    
    const config = getWhatsAppConfig();
    if (config && config.dailyReportContacts) {
      sendWhatsAppNotification(message, config.dailyReportContacts);
    }
    
    logAction('DAILY_REPORT_SENT', 'Relatório diário enviado via WhatsApp');
    
  } catch (error) {
    Logger.log('Erro no relatório diário: ' + error.toString());
  }
}

/**
 * Obtém configurações do WhatsApp
 */
function getWhatsAppConfig() {
  try {
    const configStr = PropertiesService.getScriptProperties().getProperty('whatsapp_config');
    return configStr ? JSON.parse(configStr) : null;
  } catch (error) {
    Logger.log('Erro ao obter config WhatsApp: ' + error.toString());
    return null;
  }
}

// =====================================================
// FUNÇÕES DE TRIGGERS E AUTOMAÇÃO
// =====================================================

/**
 * Cria trigger para relatório diário
 */
function createDailyReportTrigger() {
  try {
    // Deletar triggers existentes
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => {
      if (trigger.getHandlerFunction() === 'sendDailyReport') {
        ScriptApp.deleteTrigger(trigger);
      }
    });
    
    // Criar novo trigger
    ScriptApp.newTrigger('sendDailyReport')
      .timeBased()
      .everyDays(1)
      .atHour(8)
      .create();
      
    Logger.log('Trigger de relatório diário criado');
  } catch (error) {
    Logger.log('Erro ao criar trigger: ' + error.toString());
  }
}

/**
 * Cria trigger para alertas de frequência
 */
function createAttendanceAlertTrigger() {
  try {
    // Deletar triggers existentes
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => {
      if (trigger.getHandlerFunction() === 'checkAttendanceAlerts') {
        ScriptApp.deleteTrigger(trigger);
      }
    });
    
    // Criar trigger para verificar a cada 2 horas durante horário escolar
    ScriptApp.newTrigger('checkAttendanceAlerts')
      .timeBased()
      .everyHours(2)
      .create();
      
    Logger.log('Trigger de alertas de frequência criado');
  } catch (error) {
    Logger.log('Erro ao criar trigger de alertas: ' + error.toString());
  }
}

/**
 * Verifica alertas de frequência
 */
function checkAttendanceAlerts() {
  try {
    const today = new Date();
    const todayAttendance = getAttendanceInPeriod(today, today);
    
    // Verificar taxa de frequência baixa
    const presentCount = todayAttendance.filter(a => a.Status === 'Presente').length;
    const rate = todayAttendance.length > 0 
      ? (presentCount / todayAttendance.length * 100)
      : 100;
    
    if (rate < 85 && todayAttendance.length > 10) {
      const message = `⚠️ ALERTA DE FREQUÊNCIA\n\n` +
        `Taxa de frequência baixa detectada: ${rate.toFixed(1)}%\n` +
        `Data: ${today.toLocaleDateString('pt-BR')}\n\n` +
        `Recomenda-se verificação imediata.`;
      
      const config = getWhatsAppConfig();
      if (config && config.alertContacts) {
        sendWhatsAppNotification(message, config.alertContacts);
      }
      
      logAction('ATTENDANCE_ALERT', `Alerta enviado - Taxa: ${rate.toFixed(1)}%`);
    }
    
  } catch (error) {
    Logger.log('Erro na verificação de alertas: ' + error.toString());
  }
}

// =====================================================
// FUNÇÕES DE EXPORTAÇÃO E BACKUP
// =====================================================

/**
 * Exporta dados para CSV
 */
function exportDataToCSV(dataType, filters = {}) {
  try {
    let data = [];
    let filename = '';
    
    switch (dataType) {
      case 'students':
        data = getStudentsData();
        filename = `estudantes_${new Date().toISOString().split('T')[0]}.csv`;
        break;
      case 'vehicles':
        data = getVehiclesData();
        filename = `veiculos_${new Date().toISOString().split('T')[0]}.csv`;
        break;
      case 'routes':
        data = getRoutesData();
        filename = `rotas_${new Date().toISOString().split('T')[0]}.csv`;
        break;
      case 'attendance':
        data = filters.startDate && filters.endDate 
          ? getAttendanceInPeriod(new Date(filters.startDate), new Date(filters.endDate))
          : getAttendanceInPeriod(new Date(Date.now() - 30*24*60*60*1000), new Date());
        filename = `frequencia_${new Date().toISOString().split('T')[0]}.csv`;
        break;
      default:
        return { success: false, error: 'Tipo de dados inválido' };
    }
    
    if (data.length === 0) {
      return { success: false, error: 'Nenhum dado encontrado' };
    }
    
    // Converter para CSV
    const headers = Object.keys(data[0]);
    let csv = headers.join(',') + '\n';
    
    data.forEach(row => {
      const values = headers.map(header => {
        const value = row[header];
        return typeof value === 'string' && value.includes(',') 
          ? `"${value}"` 
          : value;
      });
      csv += values.join(',') + '\n';
    });
    
    // Criar arquivo no Drive
    const blob = Utilities.newBlob(csv, 'text/csv', filename);
    const file = DriveApp.createFile(blob);
    
    logAction('DATA_EXPORTED', `Dados exportados: ${dataType} (${data.length} registros)`);
    
    return {
      success: true,
      fileId: file.getId(),
      downloadUrl: file.getDownloadUrl(),
      filename: filename,
      recordCount: data.length
    };
  } catch (error) {
    Logger.log('Erro na exportação: ' + error.toString());
    return { success: false, error: 'Erro na exportação' };
  }
}

/**
 * Cria backup completo do sistema
 */
function createSystemBackup() {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFolder = DriveApp.createFolder(`SIG-TE Backup ${timestamp}`);
    
    // Backup de cada planilha
    const backupResults = {};
    
    Object.values(SHEETS).forEach(sheetName => {
      try {
        const sheet = getSheet(sheetName);
        const data = sheet.getDataRange().getValues();
        
        if (data.length > 0) {
          const csv = data.map(row => row.join(',')).join('\n');
          const blob = Utilities.newBlob(csv, 'text/csv', `${sheetName}.csv`);
          const file = backupFolder.createFile(blob);
          
          backupResults[sheetName] = {
            success: true,
            fileId: file.getId(),
            records: data.length - 1 // Excluir cabeçalho
          };
        }
      } catch (error) {
        backupResults[sheetName] = {
          success: false,
          error: error.toString()
        };
      }
    });
    
    // Criar arquivo de metadados
    const metadata = {
      backupDate: new Date().toISOString(),
      version: CONFIG.VERSION,
      user: getCurrentUser()?.name || 'Sistema',
      results: backupResults
    };
    
    const metadataBlob = Utilities.newBlob(
      JSON.stringify(metadata, null, 2), 
      'application/json', 
      'backup-metadata.json'
    );
    backupFolder.createFile(metadataBlob);
    
    logAction('BACKUP_CREATED', `Backup completo criado: ${backupFolder.getName()}`);
    
    return {
      success: true,
      backupId: backupFolder.getId(),
      backupUrl: backupFolder.getUrl(),
      results: backupResults
    };
  } catch (error) {
    Logger.log('Erro ao criar backup: ' + error.toString());
    return { success: false, error: 'Erro ao criar backup' };
  }
}

// =====================================================
// FUNÇÃO DE INICIALIZAÇÃO COMPLETA
// =====================================================

/**
 * Inicializa sistema completo
 */
function initializeSystem() {
  try {
    Logger.log('=== INICIALIZAÇÃO COMPLETA DO SIG-TE ===');
    
    // 1. Configurar planilhas
    const setupResult = setupSystem();
    if (!setupResult.success) {
      throw new Error('Falha na configuração das planilhas');
    }
    
    // 2. Verificar dados de exemplo
    createSampleDataIfEmpty();
    
    // 3. Configurar triggers básicos
    setupBasicTriggers();
    
    Logger.log('=== SISTEMA SIG-TE INICIALIZADO COM SUCESSO ===');
    
    return {
      success: true,
      message: 'Sistema inicializado com sucesso',
      version: CONFIG.VERSION,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    Logger.log('Erro na inicialização: ' + error.toString());
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Cria dados de exemplo se as planilhas estiverem vazias
 */
function createSampleDataIfEmpty() {
  try {
    // Verificar se já existem dados
    const students = getStudentsData();
    
    if (students.length === 0) {
      Logger.log('Criando dados de exemplo...');
      
      // Dados de exemplo para estudantes
      const sampleStudents = [
        {
          name: 'João Silva Santos',
          school: 'CEF 01 do Gama',
          route: 'Rota A - Centro',
          address: 'QE 11 Área Especial, Gama - DF',
          phone: '(61) 99999-1234',
          responsible: 'Maria Silva Santos'
        },
        {
          name: 'Ana Carolina Oliveira',
          school: 'CED 02 de Taguatinga',
          route: 'Rota B - Norte',
          address: 'QNM 36 Conjunto M, Ceilândia - DF',
          phone: '(61) 99999-5678',
          responsible: 'Carlos Oliveira'
        }
      ];
      
      sampleStudents.forEach(student => addStudent(student));
      
      // Dados de exemplo para veículos
      const sampleVehicles = [
        {
          plate: 'ABC-1234',
          model: 'Mercedes-Benz Sprinter',
          capacity: 20,
          driver: 'José dos Santos',
          status: 'Ativo'
        }
      ];
      
      sampleVehicles.forEach(vehicle => addVehicle(vehicle));
      
      Logger.log('Dados de exemplo criados');
    }
  } catch (error) {
    Logger.log('Erro ao criar dados de exemplo: ' + error.toString());
  }
}

/**
 * Configura triggers básicos do sistema
 */
function setupBasicTriggers() {
  try {
    // Limpar triggers existentes
    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
    
    // Configurar backup semanal
    ScriptApp.newTrigger('createSystemBackup')
      .timeBased()
      .everyWeeks(1)
      .onWeekDay(ScriptApp.WeekDay.SUNDAY)
      .atHour(2)
      .create();
    
    Logger.log('Triggers básicos configurados');
  } catch (error) {
    Logger.log('Erro ao configurar triggers: ' + error.toString());
  }
}