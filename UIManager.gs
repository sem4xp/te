/**
 * Gerenciador de Interface do Usuário para Google Apps Script
 * Controla sidebars, dialogs e menus
 */

// Google Apps Script - Funções globais para UI

/**
 * Mostra a sidebar
 */
function showSidebar() {
    try {
        const htmlOutput = HtmlService.createTemplateFromFile('Sidebar')
            .evaluate()
            .setTitle('Controle do Sistema')
            .setWidth(300);
        
        SpreadsheetApp.getUi().showSidebar(htmlOutput);
    } catch (error) {
        console.error('Erro ao mostrar sidebar:', error);
        showAlert('Erro ao abrir sidebar: ' + error.message);
    }
}

/**
 * Mostra um dialog modal
 */
function showDialog() {
    try {
        const htmlOutput = HtmlService.createTemplateFromFile('Dialog')
            .evaluate()
            .setWidth(600)
            .setHeight(400);
        
        SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Configurações');
    } catch (error) {
        console.error('Erro ao mostrar dialog:', error);
        showAlert('Erro ao abrir configurações: ' + error.message);
    }
}

/**
 * Mostra um alert simples
 */
function showAlert(message, title = 'Aviso') {
    SpreadsheetApp.getUi().alert(title, message, SpreadsheetApp.getUi().ButtonSet.OK);
}

/**
 * Mostra um prompt para input do usuário
 */
function showPrompt(message, title = 'Input') {
    const ui = SpreadsheetApp.getUi();
    const response = ui.prompt(title, message, ui.ButtonSet.OK_CANCEL);
    
    if (response.getSelectedButton() === ui.Button.OK) {
        return response.getResponseText();
    }
    return null;
}

/**
 * Mostra confirmação yes/no
 */
function showConfirmation(message, title = 'Confirmação') {
    const ui = SpreadsheetApp.getUi();
    const response = ui.alert(title, message, ui.ButtonSet.YES_NO);
    
    return response === ui.Button.YES;
}

/**
 * Cria toast notification
 */
function showToast(message, title = 'Notificação', timeoutSeconds = 5) {
    SpreadsheetApp.getActiveSpreadsheet().toast(message, title, timeoutSeconds);
}

/**
 * Include function para templates HTML
 */
function include(filename) {
    return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Cria menu personalizado
 */
function createMenu() {
    const ui = SpreadsheetApp.getUi();
    
    ui.createMenu('TE Sistema')
        .addItem('Abrir Painel', 'showSidebar')
        .addItem('Configurações', 'showDialog')
        .addSeparator()
        .addItem('Processar Dados', 'processSpreadsheetData')
        .addItem('Atualizar Dados', 'refreshSpreadsheetData')
        .addSeparator()
        .addItem('Sobre', 'showAbout')
        .addToUi();
}

/**
 * Mostra informações sobre o sistema
 */
function showAbout() {
    const message = `
        TE Sistema - Google Apps Script
        
        Versão: 1.0.0
        Desenvolvido para integração com Google Sheets
        
        Funcionalidades:
        • Processamento de dados automatizado
        • Interface de configuração
        • Controles de atualização
        • Gerenciamento de dados
    `;
    
    showAlert(message, 'Sobre o TE Sistema');
}