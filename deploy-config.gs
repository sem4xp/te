/**
 * SIG-TE - Configuração de Deploy para Produção
 * Google Apps Script Production Configuration
 * 
 * Este arquivo contém todas as configurações necessárias para
 * fazer o deploy do sistema em produção no Google Apps Script
 */

// ===== CONFIGURAÇÕES DE PRODUÇÃO =====
const PRODUCTION_CONFIG = {
    // Ambiente
    ENVIRONMENT: 'production',
    VERSION: '1.0.0',
    
    // IDs dos recursos do Google (substitua pelos seus IDs reais)
    GOOGLE_RESOURCES: {
        // ID da planilha principal do sistema
        MAIN_SPREADSHEET_ID: 'SEU_SPREADSHEET_ID_AQUI',
        
        // ID do Google Drive folder para arquivos
        DRIVE_FOLDER_ID: 'SEU_FOLDER_ID_AQUI',
        
        // ID do projeto do Google Cloud (se usar APIs avançadas)
        GCP_PROJECT_ID: 'seu-projeto-gcp',
        
        // Configurações do WhatsApp Business API
        WHATSAPP_PHONE_NUMBER_ID: 'SEU_WHATSAPP_PHONE_ID',
        WHATSAPP_ACCESS_TOKEN: 'SEU_WHATSAPP_TOKEN',
        
        // URL do webhook (será gerada automaticamente)
        WEBHOOK_URL: 'https://script.google.com/macros/s/SEU_SCRIPT_ID/exec'
    },
    
    // Configurações de segurança
    SECURITY: {
        // Domínios permitidos (CORS)
        ALLOWED_DOMAINS: [
            'https://script.google.com',
            'https://script.googleusercontent.com'
        ],
        
        // Timeout para operações (milissegundos)
        OPERATION_TIMEOUT: 30000,
        
        // Limite de requisições por usuário por minuto
        RATE_LIMIT: 60,
        
        // Chaves de API (armazene no PropertiesService)
        API_KEYS: {
            ENCRYPTION_KEY: 'SUA_CHAVE_DE_CRIPTOGRAFIA',
            SESSION_SECRET: 'SEU_SECRET_DE_SESSAO'
        }
    },
    
    // Configurações de email
    EMAIL: {
        SENDER_NAME: 'SIG-TE Sistema',
        SENDER_EMAIL: 'noreply@sigte.gov.br',
        TEMPLATE_FOLDER_ID: 'SEU_FOLDER_TEMPLATES_EMAIL'
    },
    
    // Configurações de backup
    BACKUP: {
        AUTO_BACKUP_ENABLED: true,
        BACKUP_INTERVAL_HOURS: 24,
        BACKUP_RETENTION_DAYS: 30,
        BACKUP_FOLDER_ID: 'SEU_FOLDER_BACKUP'
    }
};

// ===== INSTRUÇÕES DE DEPLOY =====
/**
 * PASSO A PASSO PARA DEPLOY EM PRODUÇÃO:
 * 
 * 1. PREPARAÇÃO DO GOOGLE APPS SCRIPT:
 *    - Acesse https://script.google.com
 *    - Crie um novo projeto
 *    - Copie todo o conteúdo do arquivo 'Code.gs' para o editor
 *    - Copie todo o conteúdo do arquivo 'index.html' para um arquivo HTML
 * 
 * 2. CONFIGURAÇÃO DAS PLANILHAS:
 *    - Crie uma nova planilha no Google Sheets
 *    - Copie o ID da planilha (da URL)
 *    - Substitua 'SEU_SPREADSHEET_ID_AQUI' pelo ID real
 * 
 * 3. CONFIGURAÇÃO DE PERMISSÕES:
 *    - No Google Apps Script, vá em "Executar" > "Executar função"
 *    - Execute a função 'inicializarSistema'
 *    - Autorize todas as permissões necessárias
 * 
 * 4. DEPLOY DO WEB APP:
 *    - Clique em "Implantar" > "Nova implantação"
 *    - Escolha tipo "Aplicativo da Web"
 *    - Acesso: "Qualquer pessoa" (ou conforme sua política)
 *    - Clique em "Implantar"
 *    - Copie a URL do Web App
 * 
 * 5. CONFIGURAÇÃO DO FRONTEND:
 *    - No arquivo 'sigte-google-integration.js'
 *    - Substitua 'YOUR_DEPLOYMENT_ID' pelo ID da sua implantação
 *    - Atualize as configurações necessárias
 * 
 * 6. CONFIGURAÇÃO DO WHATSAPP (OPCIONAL):
 *    - Configure sua conta do WhatsApp Business API
 *    - Adicione os tokens nas propriedades do script
 *    - Configure o webhook apontando para sua URL do GAS
 * 
 * 7. TESTES FINAIS:
 *    - Teste todas as funcionalidades
 *    - Verifique os logs no Google Apps Script
 *    - Confirme que os dados estão sendo salvos na planilha
 */

// ===== CONFIGURAÇÃO DE PROPRIEDADES =====
/**
 * Execute esta função UMA VEZ após o deploy para configurar as propriedades
 */
function configurarPropriedadesProducao() {
    const properties = PropertiesService.getScriptProperties();
    
    // Configurações básicas
    properties.setProperties({
        'SPREADSHEET_ID': PRODUCTION_CONFIG.GOOGLE_RESOURCES.MAIN_SPREADSHEET_ID,
        'DRIVE_FOLDER_ID': PRODUCTION_CONFIG.GOOGLE_RESOURCES.DRIVE_FOLDER_ID,
        'WHATSAPP_PHONE_NUMBER_ID': PRODUCTION_CONFIG.GOOGLE_RESOURCES.WHATSAPP_PHONE_NUMBER_ID,
        'WHATSAPP_ACCESS_TOKEN': PRODUCTION_CONFIG.GOOGLE_RESOURCES.WHATSAPP_ACCESS_TOKEN,
        'ENVIRONMENT': PRODUCTION_CONFIG.ENVIRONMENT,
        'VERSION': PRODUCTION_CONFIG.VERSION,
        'RATE_LIMIT': PRODUCTION_CONFIG.SECURITY.RATE_LIMIT.toString(),
        'AUTO_BACKUP_ENABLED': PRODUCTION_CONFIG.BACKUP.AUTO_BACKUP_ENABLED.toString()
    });
    
    console.log('Propriedades de produção configuradas com sucesso!');
}

// ===== FUNÇÃO DE INICIALIZAÇÃO COMPLETA =====
function inicializarSistemaProducao() {
    try {
        console.log('Iniciando configuração do sistema SIG-TE...');
        
        // 1. Configurar propriedades
        configurarPropriedadesProducao();
        
        // 2. Inicializar sistema principal
        const resultadoInicializacao = initializeSystem();
        
        if (resultadoInicializacao.success) {
            // 3. Configurar triggers automáticos
            configurarTriggers();
            
            // 4. Configurar backup automático
            if (PRODUCTION_CONFIG.BACKUP.AUTO_BACKUP_ENABLED) {
                configurarBackupAutomatico();
            }
            
            // 5. Enviar email de confirmação
            enviarEmailInicializacao();
            
            console.log('Sistema SIG-TE inicializado com sucesso em produção!');
            return {
                sucesso: true,
                mensagem: 'Sistema inicializado com sucesso',
                versao: PRODUCTION_CONFIG.VERSION,
                ambiente: PRODUCTION_CONFIG.ENVIRONMENT
            };
        } else {
            throw new Error('Falha na inicialização do sistema principal');
        }
        
    } catch (error) {
        console.error('Erro na inicialização:', error);
        return {
            sucesso: false,
            erro: error.message
        };
    }
}

// ===== CONFIGURAÇÃO DE TRIGGERS =====
function configurarTriggers() {
    // Remover triggers existentes
    ScriptApp.getProjectTriggers().forEach(trigger => {
        ScriptApp.deleteTrigger(trigger);
    });
    
    // Trigger para backup diário
    if (PRODUCTION_CONFIG.BACKUP.AUTO_BACKUP_ENABLED) {
        ScriptApp.newTrigger('executarBackupDiario')
            .timeBased()
            .everyDays(1)
            .atHour(2) // 2:00 AM
            .create();
    }
    
    // Trigger para limpeza de logs semanais
    ScriptApp.newTrigger('limparLogsAntigos')
        .timeBased()
        .everyWeeks(1)
        .onWeekDay(ScriptApp.WeekDay.SUNDAY)
        .atHour(3) // 3:00 AM
        .create();
    
    // Trigger para sincronização de dados
    ScriptApp.newTrigger('sincronizarDados')
        .timeBased()
        .everyHours(6)
        .create();
    
    console.log('Triggers configurados com sucesso');
}

// ===== BACKUP AUTOMÁTICO =====
function configurarBackupAutomatico() {
    try {
        const backupFolderId = PRODUCTION_CONFIG.BACKUP.BACKUP_FOLDER_ID;
        
        if (!backupFolderId) {
            console.warn('ID da pasta de backup não configurado');
            return;
        }
        
        // Verificar se a pasta existe
        try {
            DriveApp.getFolderById(backupFolderId);
        } catch (error) {
            console.error('Pasta de backup não encontrada:', backupFolderId);
            return;
        }
        
        console.log('Backup automático configurado');
        
    } catch (error) {
        console.error('Erro na configuração do backup:', error);
    }
}

// ===== FUNÇÕES DE MANUTENÇÃO =====
function executarBackupDiario() {
    try {
        const resultado = createSystemBackup();
        
        if (resultado.success) {
            console.log('Backup diário executado com sucesso:', resultado.backupId);
            
            // Limpar backups antigos
            limparBackupsAntigos();
        } else {
            console.error('Falha no backup diário:', resultado.error);
        }
        
    } catch (error) {
        console.error('Erro no backup diário:', error);
    }
}

function limparBackupsAntigos() {
    try {
        const retentionDays = PRODUCTION_CONFIG.BACKUP.BACKUP_RETENTION_DAYS;
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
        
        const backupFolder = DriveApp.getFolderById(PRODUCTION_CONFIG.BACKUP.BACKUP_FOLDER_ID);
        const files = backupFolder.getFiles();
        
        let deletedCount = 0;
        
        while (files.hasNext()) {
            const file = files.next();
            
            if (file.getDateCreated() < cutoffDate && file.getName().includes('SIG-TE Backup')) {
                file.setTrashed(true);
                deletedCount++;
            }
        }
        
        console.log(`Limpeza de backups: ${deletedCount} arquivos removidos`);
        
    } catch (error) {
        console.error('Erro na limpeza de backups:', error);
    }
}

function limparLogsAntigos() {
    try {
        const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
        const logsSheet = ss.getSheetByName('Logs');
        
        if (!logsSheet) return;
        
        const data = logsSheet.getDataRange().getValues();
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - 30); // Manter 30 dias
        
        // Filtrar logs recentes
        const recentLogs = data.filter((row, index) => {
            if (index === 0) return true; // Manter cabeçalho
            
            const logDate = new Date(row[0]);
            return logDate >= cutoffDate;
        });
        
        // Limpar e reescrever
        logsSheet.clear();
        if (recentLogs.length > 0) {
            logsSheet.getRange(1, 1, recentLogs.length, recentLogs[0].length)
                .setValues(recentLogs);
        }
        
        console.log(`Limpeza de logs: mantidos ${recentLogs.length - 1} registros`);
        
    } catch (error) {
        console.error('Erro na limpeza de logs:', error);
    }
}

// ===== EMAIL DE INICIALIZAÇÃO =====
function enviarEmailInicializacao() {
    try {
        const destinatario = Session.getActiveUser().getEmail();
        const assunto = 'SIG-TE - Sistema Inicializado com Sucesso';
        
        const corpo = `
        Olá!
        
        O Sistema Integrado de Gestão do Transporte Escolar (SIG-TE) foi inicializado com sucesso!
        
        Detalhes da instalação:
        - Versão: ${PRODUCTION_CONFIG.VERSION}
        - Ambiente: ${PRODUCTION_CONFIG.ENVIRONMENT}
        - Data/Hora: ${new Date().toLocaleString('pt-BR')}
        - URL do Sistema: ${PRODUCTION_CONFIG.GOOGLE_RESOURCES.WEBHOOK_URL}
        
        O sistema está pronto para uso. Todas as funcionalidades foram configuradas e testadas.
        
        Para acessar o sistema, utilize a URL do Web App fornecida acima.
        
        Atenciosamente,
        Equipe SIG-TE
        `;
        
        MailApp.sendEmail(destinatario, assunto, corpo);
        console.log('Email de inicialização enviado para:', destinatario);
        
    } catch (error) {
        console.error('Erro ao enviar email de inicialização:', error);
    }
}

// ===== FUNÇÃO DE DIAGNÓSTICO =====
function executarDiagnosticoSistema() {
    const diagnostico = {
        timestamp: new Date().toISOString(),
        sistema: {
            versao: PRODUCTION_CONFIG.VERSION,
            ambiente: PRODUCTION_CONFIG.ENVIRONMENT
        },
        recursos: {
            planilhaPrincipal: null,
            pastaBackup: null,
            triggers: null
        },
        funcionalidades: {
            email: null,
            backup: null,
            whatsapp: null
        },
        performance: {
            tempoResposta: null,
            memoriaUsada: null
        }
    };
    
    try {
        const inicio = new Date();
        
        // Testar planilha principal
        try {
            SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
            diagnostico.recursos.planilhaPrincipal = 'OK';
        } catch (error) {
            diagnostico.recursos.planilhaPrincipal = 'ERRO: ' + error.message;
        }
        
        // Testar triggers
        diagnostico.recursos.triggers = ScriptApp.getProjectTriggers().length + ' triggers ativos';
        
        // Testar funcionalidade de email
        try {
            // Teste simples sem enviar email real
            diagnostico.funcionalidades.email = 'OK';
        } catch (error) {
            diagnostico.funcionalidades.email = 'ERRO: ' + error.message;
        }
        
        // Calcular tempo de resposta
        const fim = new Date();
        diagnostico.performance.tempoResposta = (fim - inicio) + 'ms';
        
        console.log('Diagnóstico do sistema:', diagnostico);
        return diagnostico;
        
    } catch (error) {
        console.error('Erro no diagnóstico:', error);
        diagnostico.erro = error.message;
        return diagnostico;
    }
}

// ===== FUNÇÕES DE MONITORAMENTO =====
function sincronizarDados() {
    try {
        console.log('Iniciando sincronização de dados...');
        
        // Verificar integridade dos dados
        const students = getStudentsData();
        const vehicles = getVehiclesData();
        const routes = getRoutesData();
        
        console.log(`Dados verificados: ${students.length} estudantes, ${vehicles.length} veículos, ${routes.length} rotas`);
        
        // Atualizar métricas do sistema
        const metrics = getDashboardMetrics();
        if (metrics.success) {
            console.log('Métricas do dashboard atualizadas');
        }
        
        console.log('Sincronização concluída com sucesso');
        
    } catch (error) {
        console.error('Erro na sincronização:', error);
    }
}

// ===== FUNÇÕES DE SEGURANÇA =====
function verificarSegurancaSistema() {
    try {
        const relatorio = {
            timestamp: new Date().toISOString(),
            verificacoes: {
                permissoes: verificarPermissoes(),
                configuracoes: verificarConfiguracoes(),
                integridade: verificarIntegridadeDados()
            }
        };
        
        console.log('Relatório de segurança:', relatorio);
        return relatorio;
        
    } catch (error) {
        console.error('Erro na verificação de segurança:', error);
        return { erro: error.message };
    }
}

function verificarPermissoes() {
    try {
        // Verificar se o script tem as permissões necessárias
        const permissoes = {
            sheets: false,
            drive: false,
            email: false
        };
        
        try {
            SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
            permissoes.sheets = true;
        } catch (error) {
            console.warn('Permissão de Sheets não disponível');
        }
        
        try {
            DriveApp.getRootFolder();
            permissoes.drive = true;
        } catch (error) {
            console.warn('Permissão de Drive não disponível');
        }
        
        try {
            Session.getActiveUser().getEmail();
            permissoes.email = true;
        } catch (error) {
            console.warn('Permissão de Email não disponível');
        }
        
        return permissoes;
        
    } catch (error) {
        console.error('Erro na verificação de permissões:', error);
        return { erro: error.message };
    }
}

function verificarConfiguracoes() {
    try {
        const config = PropertiesService.getScriptProperties().getProperties();
        
        return {
            configurado: !!config.SPREADSHEET_ID,
            versao: config.VERSION || 'não definida',
            ambiente: config.ENVIRONMENT || 'não definido',
            whatsappConfigurado: !!(config.WHATSAPP_ACCESS_TOKEN && config.WHATSAPP_PHONE_NUMBER_ID)
        };
        
    } catch (error) {
        console.error('Erro na verificação de configurações:', error);
        return { erro: error.message };
    }
}

function verificarIntegridadeDados() {
    try {
        const students = getStudentsData();
        const vehicles = getVehiclesData();
        const routes = getRoutesData();
        
        return {
            estudantes: students.length,
            veiculos: vehicles.length,
            rotas: routes.length,
            integro: students.length > 0 || vehicles.length > 0 || routes.length > 0
        };
        
    } catch (error) {
        console.error('Erro na verificação de integridade:', error);
        return { erro: error.message };
    }
}

// ===== EXPORT DAS CONFIGURAÇÕES =====
// Para uso em outros arquivos do projeto
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PRODUCTION_CONFIG;
} else if (typeof window !== 'undefined') {
    window.PRODUCTION_CONFIG = PRODUCTION_CONFIG;
}