/**
 * Serviço de configuração para o Google Apps Script
 * Gerencia configurações persistentes usando PropertiesService
 */

// Google Apps Script - Funções globais ao invés de classes

/**
 * Obtém uma configuração específica
 */
function getConfiguration(key) {
    const properties = PropertiesService.getScriptProperties();
    if (key) {
        return properties.getProperty(key);
    }
    return properties.getProperties();
}

/**
 * Salva uma configuração
 */
function saveConfiguration(config) {
    try {
        const properties = PropertiesService.getScriptProperties();
        if (typeof config === 'object') {
            properties.setProperties(config);
        } else {
            throw new Error('Configuração deve ser um objeto');
        }
        return true;
    } catch (error) {
        console.error('Erro ao salvar configuração:', error);
        throw error;
    }
}

/**
 * Remove uma configuração
 */
function removeConfiguration(key) {
    const properties = PropertiesService.getScriptProperties();
    properties.deleteProperty(key);
}

/**
 * Obtém configuração padrão
 */
function getDefaultConfig() {
    return {
        apiKey: '',
        spreadsheetId: SpreadsheetApp.getActiveSpreadsheet().getId(),
        refreshInterval: 5,
        autoRefresh: true,
        notificationsEnabled: true
    };
}

/**
 * Valida se a configuração é válida
 */
function validateConfiguration(config) {
    const required = ['apiKey', 'spreadsheetId'];
    for (const field of required) {
        if (!config[field]) {
            throw new Error(`Campo obrigatório faltando: ${field}`);
        }
    }
    return true;
}