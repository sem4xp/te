/**
 * SIG-TE - Configurações Personalizáveis
 * Arquivo para facilitar personalização sem modificar código principal
 */

// ===================================================================
// CONFIGURAÇÕES BÁSICAS - Modifique conforme necessário
// ===================================================================

const CUSTOM_CONFIG = {
  // Informações da Organização
  ORGANIZATION: {
    name: 'Prefeitura Municipal',
    department: 'Secretaria de Educação',
    address: 'Rua Principal, 123',
    city: 'Sua Cidade',
    state: 'Seu Estado',
    phone: '(11) 1234-5678',
    email: 'transporte@prefeitura.gov.br'
  },

  // Configurações de Transporte
  TRANSPORT_RULES: {
    maxStudentsPerVehicle: 45,
    companionSeatRatio: 2,
    maxRouteDuration: 90, // minutos
    safetyBufferSeats: 2,
    
    // Horários de funcionamento
    operationHours: {
      start: '06:00',
      end: '19:00'
    },
    
    // Limites de idade
    ageRules: {
      minAge: 4,
      maxAge: 18,
      requiresCompanionUnder: 6
    }
  },

  // Configurações de Conformidade
  COMPLIANCE_RULES: {
    // Portaria SEDF nº 192/2019
    maxUnexcusedAbsences: 10,
    maxConsecutiveAbsences: 30,
    suspensionPolicy: true,
    
    // Documentos obrigatórios
    requiredDocuments: [
      'RG do aluno',
      'CPF do responsável', 
      'Comprovante de residência',
      'Atestado médico (se necessário)'
    ],
    
    // LGPD
    gdprCompliance: true,
    dataRetentionDays: 365 * 5 // 5 anos
  },

  // Integrações de APIs
  API_KEYS: {
    googleMaps: '', // Insira sua chave do Google Maps
    whatsappBusiness: '', // Insira seu token do WhatsApp Business
    smsProvider: '', // Insira credenciais de SMS se usar
  },

  // Configurações de Notificação
  NOTIFICATIONS: {
    email: {
      enabled: true,
      adminEmail: 'admin@sistema.gov.br',
      fromName: 'Sistema de Transporte Escolar'
    },
    
    sms: {
      enabled: false, // Ativar se tiver provedor SMS
      provider: 'twilio' // ou outro provedor
    },
    
    whatsapp: {
      enabled: false, // Ativar após configurar API
      businessNumber: '5511999999999'
    }
  },

  // Configurações de Interface
  UI_SETTINGS: {
    defaultTheme: 'light', // 'light' ou 'dark'
    primaryColor: '#2563eb',
    secondaryColor: '#64748b',
    logoUrl: '', // URL do logo da organização
    
    // Textos personalizados
    welcomeMessage: 'Bem-vindo ao Sistema de Transporte Escolar',
    footerText: '© 2024 - Sistema de Gestão de Transporte Escolar'
  },

  // Configurações de Relatórios
  REPORTS: {
    defaultFormat: 'pdf',
    includeCharts: true,
    automaticGeneration: true,
    
    // Agenda de relatórios automáticos
    schedule: {
      daily: { enabled: true, time: '08:00' },
      weekly: { enabled: true, day: 'monday', time: '09:00' },
      monthly: { enabled: true, day: 1, time: '10:00' }
    }
  }
};

// ===================================================================
// MENSAGENS PERSONALIZÁVEIS
// ===================================================================

const MESSAGES = {
  // Mensagens do Sistema
  system: {
    welcome: 'Sistema iniciado com sucesso!',
    loading: 'Carregando dados...',
    saving: 'Salvando informações...',
    success: 'Operação realizada com sucesso!',
    error: 'Ocorreu um erro. Tente novamente.'
  },

  // Mensagens de Validação
  validation: {
    requiredField: 'Este campo é obrigatório',
    invalidCPF: 'CPF inválido',
    invalidEmail: 'Email inválido', 
    invalidPhone: 'Telefone inválido',
    ageLimit: 'Idade fora dos limites permitidos'
  },

  // Notificações para Pais/Responsáveis
  notifications: {
    absenceAlert: 'Seu filho(a) faltou ao transporte escolar hoje.',
    suspensionWarning: 'Atenção: número de faltas próximo do limite.',
    routeChange: 'A rota do seu filho(a) foi alterada.',
    maintenanceNotice: 'Veículo em manutenção. Rota temporariamente alterada.'
  }
};

// ===================================================================
// CONFIGURAÇÕES DE DESENVOLVIMENTO
// ===================================================================

const DEV_CONFIG = {
  // Modo de desenvolvimento
  debugMode: false,
  logLevel: 'INFO', // 'DEBUG', 'INFO', 'WARN', 'ERROR'
  
  // Dados de teste
  generateMockData: true,
  mockDataSize: 50,
  
  // Configurações de performance
  cacheEnabled: true,
  cacheDuration: 600, // 10 minutos
  
  // Backup automático
  autoBackup: {
    enabled: true,
    frequency: 'daily',
    retentionDays: 30
  }
};

// ===================================================================
// FUNÇÕES DE CONFIGURAÇÃO
// ===================================================================

/**
 * Aplica configurações personalizadas ao sistema
 */
function applyCustomConfig() {
  try {
    // Mescla configurações personalizadas com as padrão
    Object.assign(CONFIG.TRANSPORT, CUSTOM_CONFIG.TRANSPORT_RULES);
    Object.assign(CONFIG.COMPLIANCE, CUSTOM_CONFIG.COMPLIANCE_RULES);
    Object.assign(CONFIG.INTEGRATIONS, CUSTOM_CONFIG.API_KEYS);
    
    console.log('✅ Configurações personalizadas aplicadas');
    return true;
  } catch (error) {
    console.error('❌ Erro ao aplicar configurações:', error);
    return false;
  }
}

/**
 * Salva configurações personalizadas
 */
function saveCustomConfig() {
  try {
    const properties = PropertiesService.getScriptProperties();
    properties.setProperty('CUSTOM_CONFIG', JSON.stringify(CUSTOM_CONFIG));
    properties.setProperty('MESSAGES', JSON.stringify(MESSAGES));
    
    console.log('✅ Configurações salvas');
    return true;
  } catch (error) {
    console.error('❌ Erro ao salvar configurações:', error);
    return false;
  }
}

/**
 * Carrega configurações personalizadas
 */
function loadCustomConfig() {
  try {
    const properties = PropertiesService.getScriptProperties();
    const savedConfig = properties.getProperty('CUSTOM_CONFIG');
    const savedMessages = properties.getProperty('MESSAGES');
    
    if (savedConfig) {
      Object.assign(CUSTOM_CONFIG, JSON.parse(savedConfig));
    }
    
    if (savedMessages) {
      Object.assign(MESSAGES, JSON.parse(savedMessages));
    }
    
    console.log('✅ Configurações carregadas');
    return true;
  } catch (error) {
    console.error('❌ Erro ao carregar configurações:', error);
    return false;
  }
}

/**
 * Reseta configurações para padrão
 */
function resetToDefaultConfig() {
  try {
    const properties = PropertiesService.getScriptProperties();
    properties.deleteProperty('CUSTOM_CONFIG');
    properties.deleteProperty('MESSAGES');
    
    console.log('✅ Configurações resetadas para padrão');
    return true;
  } catch (error) {
    console.error('❌ Erro ao resetar configurações:', error);
    return false;
  }
}

/**
 * Valida configurações
 */
function validateConfig() {
  const errors = [];
  
  // Validar configurações obrigatórias
  if (!CUSTOM_CONFIG.ORGANIZATION.name) {
    errors.push('Nome da organização é obrigatório');
  }
  
  if (CUSTOM_CONFIG.TRANSPORT_RULES.maxStudentsPerVehicle < 1) {
    errors.push('Número máximo de alunos deve ser maior que 0');
  }
  
  // Validar API keys se notificações estiverem habilitadas
  if (CUSTOM_CONFIG.NOTIFICATIONS.whatsapp.enabled && !CUSTOM_CONFIG.API_KEYS.whatsappBusiness) {
    errors.push('Token do WhatsApp Business é necessário quando WhatsApp está habilitado');
  }
  
  if (errors.length > 0) {
    console.error('❌ Erros na configuração:');
    errors.forEach(error => console.error('  - ' + error));
    return false;
  }
  
  console.log('✅ Configuração válida');
  return true;
}

/**
 * Mostra configuração atual
 */
function showCurrentConfig() {
  console.log('📋 Configuração Atual do Sistema:');
  console.log('');
  
  console.log('🏢 Organização:');
  console.log(`  Nome: ${CUSTOM_CONFIG.ORGANIZATION.name}`);
  console.log(`  Departamento: ${CUSTOM_CONFIG.ORGANIZATION.department}`);
  console.log(`  Email: ${CUSTOM_CONFIG.ORGANIZATION.email}`);
  console.log('');
  
  console.log('🚌 Transporte:');
  console.log(`  Máx. alunos/veículo: ${CUSTOM_CONFIG.TRANSPORT_RULES.maxStudentsPerVehicle}`);
  console.log(`  Duração máxima da rota: ${CUSTOM_CONFIG.TRANSPORT_RULES.maxRouteDuration} min`);
  console.log('');
  
  console.log('✅ Conformidade:');
  console.log(`  Máx. faltas não justificadas: ${CUSTOM_CONFIG.COMPLIANCE_RULES.maxUnexcusedAbsences}`);
  console.log(`  LGPD: ${CUSTOM_CONFIG.COMPLIANCE_RULES.gdprCompliance ? 'Ativo' : 'Inativo'}`);
  console.log('');
  
  console.log('🔔 Notificações:');
  console.log(`  Email: ${CUSTOM_CONFIG.NOTIFICATIONS.email.enabled ? 'Ativo' : 'Inativo'}`);
  console.log(`  WhatsApp: ${CUSTOM_CONFIG.NOTIFICATIONS.whatsapp.enabled ? 'Ativo' : 'Inativo'}`);
}

/**
 * INSTRUÇÕES DE USO:
 * 
 * 1. Modifique as constantes CUSTOM_CONFIG conforme sua necessidade
 * 2. Execute applyCustomConfig() para aplicar as mudanças
 * 3. Execute saveCustomConfig() para salvar permanentemente
 * 4. Execute validateConfig() para verificar se está tudo certo
 * 5. Execute showCurrentConfig() para ver as configurações atuais
 * 
 * Para usar no sistema principal, adicione no início do Code.gs:
 * - loadCustomConfig();
 * - applyCustomConfig();
 */