/**
 * SIG-TE - Sistema Integrado de Gestão do Transporte Escolar
 * Backend Google Apps Script
 * Versão: 2.0
 */

// Configurações globais
const CONFIG = {
  SPREADSHEET_ID: '1your-spreadsheet-id-here', // Altere para seu ID
  SHEETS: {
    STUDENTS: 'Alunos',
    VEHICLES: 'Veículos', 
    ROUTES: 'Rotas',
    ATTENDANCE: 'Frequência',
    INCIDENTS: 'Incidentes',
    STAFF: 'Funcionários',
    INVOICES: 'Faturamentos',
    LOGS: 'Logs'
  },
  VERSION: '2.0.0'
};

/**
 * Função principal para servir o HTML
 */
function doGet(e) {
  try {
    const template = HtmlService.createTemplateFromFile('index');
    template.config = CONFIG;
    
    return template.evaluate()
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .setTitle('SIG-TE - Sistema de Transporte Escolar')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  } catch (error) {
    Logger.log('Erro ao servir HTML: ' + error.toString());
    return HtmlService.createHtmlOutput('Erro interno do servidor');
  }
}

/**
 * Inclui arquivos HTML/JS externos
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Inicialização do sistema - cria planilhas se necessário
 */
function initializeSystem() {
  try {
    const ss = getOrCreateSpreadsheet();
    
    // Criar abas se não existirem
    Object.values(CONFIG.SHEETS).forEach(sheetName => {
      if (!ss.getSheetByName(sheetName)) {
        createSheet(ss, sheetName);
      }
    });
    
    // Popular com dados iniciais se vazio
    populateInitialData();
    
    logActivity('Sistema inicializado com sucesso');
    return { success: true, message: 'Sistema inicializado' };
    
  } catch (error) {
    Logger.log('Erro na inicialização: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * Obtém ou cria a planilha principal
 */
function getOrCreateSpreadsheet() {
  try {
    return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  } catch (error) {
    // Se não conseguir abrir, cria uma nova
    const ss = SpreadsheetApp.create('SIG-TE Database');
    Logger.log('Nova planilha criada: ' + ss.getId());
    return ss;
  }
}

/**
 * Cria uma nova aba com cabeçalhos apropriados
 */
function createSheet(spreadsheet, sheetName) {
  const sheet = spreadsheet.insertSheet(sheetName);
  
  const headers = getHeadersForSheet(sheetName);
  if (headers.length > 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  
  return sheet;
}

/**
 * Define cabeçalhos para cada tipo de aba
 */
function getHeadersForSheet(sheetName) {
  const headerMap = {
    'Alunos': ['ID', 'Nome', 'CPF', 'Data Nascimento', 'Endereço', 'Telefone', 'Escola', 'Rota', 'Status', 'Criado em'],
    'Veículos': ['ID', 'Placa', 'Modelo', 'Ano', 'Capacidade', 'Motorista', 'Monitor', 'Status', 'Última Manutenção'],
    'Rotas': ['ID', 'Nome', 'Descrição', 'Veículo', 'Horário Saída', 'Horário Retorno', 'Distância', 'Status'],
    'Frequência': ['Data', 'Aluno ID', 'Aluno Nome', 'Rota', 'Status', 'Observações', 'Registrado por'],
    'Incidentes': ['ID', 'Data/Hora', 'Tipo', 'Descrição', 'Veículo', 'Rota', 'Gravidade', 'Status', 'Responsável'],
    'Funcionários': ['ID', 'Nome', 'CPF', 'Função', 'Telefone', 'Email', 'Data Admissão', 'Status'],
    'Faturamentos': ['ID', 'Mês/Ano', 'Descrição', 'Valor', 'Status', 'Vencimento', 'Pagamento', 'Observações'],
    'Logs': ['Timestamp', 'Usuário', 'Ação', 'Detalhes', 'IP']
  };
  
  return headerMap[sheetName] || [];
}

/**
 * Popular dados iniciais para demonstração
 */
function populateInitialData() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    
    // Verificar se já tem dados
    const studentsSheet = ss.getSheetByName(CONFIG.SHEETS.STUDENTS);
    if (studentsSheet.getLastRow() > 1) {
      return; // Já tem dados
    }
    
    // Dados de exemplo para alunos
    const sampleStudents = [
      ['001', 'Ana Silva', '123.456.789-00', '2010-05-15', 'Rua A, 123', '(61) 99999-0001', 'Escola Central', 'Rota 01', 'Ativo', new Date()],
      ['002', 'João Santos', '987.654.321-00', '2011-03-22', 'Rua B, 456', '(61) 99999-0002', 'Escola Norte', 'Rota 02', 'Ativo', new Date()],
      ['003', 'Maria Costa', '456.789.123-00', '2009-11-08', 'Rua C, 789', '(61) 99999-0003', 'Escola Sul', 'Rota 01', 'Ativo', new Date()]
    ];
    
    studentsSheet.getRange(2, 1, sampleStudents.length, sampleStudents[0].length)
      .setValues(sampleStudents);
    
    // Dados de exemplo para veículos
    const vehiclesSheet = ss.getSheetByName(CONFIG.SHEETS.VEHICLES);
    const sampleVehicles = [
      ['V001', 'ABC-1234', 'Mercedes-Benz OF-1721', '2020', '44', 'Carlos Silva', 'Ana Lima', 'Ativo', new Date()],
      ['V002', 'DEF-5678', 'Volkswagen 17.230', '2019', '48', 'João Souza', 'Pedro Costa', 'Ativo', new Date()],
      ['V003', 'GHI-9012', 'Iveco Daily', '2021', '32', 'Maria Santos', 'Lucia Oliveira', 'Manutenção', new Date()]
    ];
    
    vehiclesSheet.getRange(2, 1, sampleVehicles.length, sampleVehicles[0].length)
      .setValues(sampleVehicles);
    
    logActivity('Dados iniciais populados');
    
  } catch (error) {
    Logger.log('Erro ao popular dados iniciais: ' + error.toString());
  }
}

/**
 * API - Obter todos os alunos
 */
function getStudents() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(CONFIG.SHEETS.STUDENTS);
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    const students = rows.map(row => {
      const student = {};
      headers.forEach((header, index) => {
        student[header] = row[index];
      });
      return student;
    });
    
    return { success: true, data: students };
    
  } catch (error) {
    Logger.log('Erro ao obter alunos: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * API - Adicionar novo aluno
 */
function addStudent(studentData) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(CONFIG.SHEETS.STUDENTS);
    
    // Gerar ID único
    const newId = generateId('STD');
    
    const row = [
      newId,
      studentData.nome,
      studentData.cpf,
      studentData.dataNascimento,
      studentData.endereco,
      studentData.telefone,
      studentData.escola,
      studentData.rota,
      'Ativo',
      new Date()
    ];
    
    sheet.appendRow(row);
    
    logActivity('Aluno adicionado', `ID: ${newId}, Nome: ${studentData.nome}`);
    
    return { success: true, id: newId };
    
  } catch (error) {
    Logger.log('Erro ao adicionar aluno: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * API - Obter veículos
 */
function getVehicles() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(CONFIG.SHEETS.VEHICLES);
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    const vehicles = rows.map(row => {
      const vehicle = {};
      headers.forEach((header, index) => {
        vehicle[header] = row[index];
      });
      return vehicle;
    });
    
    return { success: true, data: vehicles };
    
  } catch (error) {
    Logger.log('Erro ao obter veículos: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * API - Registrar frequência
 */
function saveAttendance(attendanceData) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(CONFIG.SHEETS.ATTENDANCE);
    
    // Limpar registros do dia se existirem
    const today = Utilities.formatDate(new Date(), 'GMT-3', 'yyyy-MM-dd');
    const data = sheet.getDataRange().getValues();
    
    // Filtrar registros que não são de hoje
    const filteredData = data.filter((row, index) => {
      if (index === 0) return true; // Manter cabeçalho
      const rowDate = Utilities.formatDate(new Date(row[0]), 'GMT-3', 'yyyy-MM-dd');
      return rowDate !== today;
    });
    
    // Limpar a aba e reescrever dados filtrados
    sheet.clear();
    if (filteredData.length > 0) {
      sheet.getRange(1, 1, filteredData.length, filteredData[0].length)
        .setValues(filteredData);
    }
    
    // Adicionar novos registros
    attendanceData.forEach(record => {
      const row = [
        new Date(),
        record.studentId,
        record.studentName,
        record.route,
        record.status,
        record.observations || '',
        Session.getActiveUser().getEmail()
      ];
      sheet.appendRow(row);
    });
    
    logActivity('Frequência salva', `${attendanceData.length} registros para ${today}`);
    
    return { success: true };
    
  } catch (error) {
    Logger.log('Erro ao salvar frequência: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * API - Obter estatísticas do dashboard
 */
function getDashboardStats() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    
    // Contar alunos ativos
    const studentsSheet = ss.getSheetByName(CONFIG.SHEETS.STUDENTS);
    const studentsData = studentsSheet.getDataRange().getValues();
    const activeStudents = studentsData.filter((row, index) => 
      index > 0 && row[8] === 'Ativo'
    ).length;
    
    // Contar veículos ativos
    const vehiclesSheet = ss.getSheetByName(CONFIG.SHEETS.VEHICLES);
    const vehiclesData = vehiclesSheet.getDataRange().getValues();
    const activeVehicles = vehiclesData.filter((row, index) => 
      index > 0 && row[7] === 'Ativo'
    ).length;
    
    // Calcular frequência de hoje
    const attendanceSheet = ss.getSheetByName(CONFIG.SHEETS.ATTENDANCE);
    const attendanceData = attendanceSheet.getDataRange().getValues();
    const today = Utilities.formatDate(new Date(), 'GMT-3', 'yyyy-MM-dd');
    
    const todayAttendance = attendanceData.filter((row, index) => {
      if (index === 0) return false;
      const rowDate = Utilities.formatDate(new Date(row[0]), 'GMT-3', 'yyyy-MM-dd');
      return rowDate === today;
    });
    
    const presentToday = todayAttendance.filter(row => row[4] === 'Presente').length;
    const attendanceRate = activeStudents > 0 ? (presentToday / activeStudents * 100).toFixed(1) : 0;
    
    return {
      success: true,
      data: {
        totalStudents: activeStudents,
        totalVehicles: activeVehicles,
        attendanceRate: parseFloat(attendanceRate),
        presentToday: presentToday
      }
    };
    
  } catch (error) {
    Logger.log('Erro ao obter estatísticas: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * Função para gerar IDs únicos
 */
function generateId(prefix) {
  const timestamp = new Date().getTime().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}${timestamp}${random}`;
}

/**
 * Registrar atividades do sistema
 */
function logActivity(action, details = '') {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(CONFIG.SHEETS.LOGS);
    
    const row = [
      new Date(),
      Session.getActiveUser().getEmail(),
      action,
      details,
      '' // IP não disponível no GAS
    ];
    
    sheet.appendRow(row);
    
  } catch (error) {
    Logger.log('Erro ao registrar log: ' + error.toString());
  }
}

/**
 * Função de teste da API
 */
function testAPI() {
  try {
    const result = {
      initialization: initializeSystem(),
      students: getStudents(),
      vehicles: getVehicles(),
      dashboard: getDashboardStats()
    };
    
    Logger.log('Teste da API executado com sucesso');
    return { success: true, results: result };
    
  } catch (error) {
    Logger.log('Erro no teste da API: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * Função para exportar dados como CSV
 */
function exportData(sheetName) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(sheetName);
    
    const data = sheet.getDataRange().getValues();
    const csv = data.map(row => row.join(',')).join('\n');
    
    return { success: true, data: csv, filename: `${sheetName}_export.csv` };
    
  } catch (error) {
    Logger.log('Erro ao exportar dados: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}

/**
 * Função para backup do sistema
 */
function createBackup() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const backup = ss.copy(`SIG-TE Backup ${Utilities.formatDate(new Date(), 'GMT-3', 'yyyy-MM-dd HH:mm')}`);
    
    logActivity('Backup criado', `ID: ${backup.getId()}`);
    
    return { 
      success: true, 
      backupId: backup.getId(),
      backupUrl: backup.getUrl()
    };
    
  } catch (error) {
    Logger.log('Erro ao criar backup: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}