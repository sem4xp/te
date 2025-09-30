/**
 * Serviço de manipulação de planilhas para Google Apps Script
 * Gerencia operações com Sheets API e SpreadsheetApp
 */

// Google Apps Script - Funções globais para manipulação de planilhas

/**
 * Obtém a planilha ativa
 */
function getCurrentSpreadsheet() {
    return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Obtém a aba ativa
 */
function getActiveSheet() {
    return SpreadsheetApp.getActiveSheet();
}

/**
 * Obtém dados de uma faixa específica
 */
function getSheetData(sheetName, range) {
    try {
        const spreadsheet = getCurrentSpreadsheet();
        const sheet = sheetName ? spreadsheet.getSheetByName(sheetName) : getActiveSheet();
        
        if (!sheet) {
            throw new Error(`Aba '${sheetName}' não encontrada`);
        }
        
        if (range) {
            return sheet.getRange(range).getValues();
        } else {
            return sheet.getDataRange().getValues();
        }
    } catch (error) {
        console.error('Erro ao obter dados da planilha:', error);
        throw error;
    }
}

/**
 * Escreve dados em uma faixa específica
 */
function writeSheetData(sheetName, range, data) {
    try {
        const spreadsheet = getCurrentSpreadsheet();
        const sheet = sheetName ? spreadsheet.getSheetByName(sheetName) : getActiveSheet();
        
        if (!sheet) {
            throw new Error(`Aba '${sheetName}' não encontrada`);
        }
        
        sheet.getRange(range).setValues(data);
        return true;
    } catch (error) {
        console.error('Erro ao escrever dados na planilha:', error);
        throw error;
    }
}

/**
 * Cria uma nova aba na planilha
 */
function createSheet(name) {
    try {
        const spreadsheet = getCurrentSpreadsheet();
        return spreadsheet.insertSheet(name);
    } catch (error) {
        console.error('Erro ao criar nova aba:', error);
        throw error;
    }
}

/**
 * Processa e formata dados da planilha
 */
function processSheetData(data) {
    if (!data || data.length === 0) {
        return [];
    }
    
    const headers = data[0];
    const rows = data.slice(1);
    
    return rows.map(row => {
        const obj = {};
        headers.forEach((header, index) => {
            obj[header] = row[index] || '';
        });
        return obj;
    });
}

/**
 * Aplica formatação a uma faixa
 */
function formatRange(sheetName, range, format) {
    try {
        const spreadsheet = getCurrentSpreadsheet();
        const sheet = sheetName ? spreadsheet.getSheetByName(sheetName) : getActiveSheet();
        const rangeObj = sheet.getRange(range);
        
        if (format.backgroundColor) {
            rangeObj.setBackground(format.backgroundColor);
        }
        if (format.fontColor) {
            rangeObj.setFontColor(format.fontColor);
        }
        if (format.fontWeight) {
            rangeObj.setFontWeight(format.fontWeight);
        }
        if (format.fontSize) {
            rangeObj.setFontSize(format.fontSize);
        }
        
        return true;
    } catch (error) {
        console.error('Erro ao aplicar formatação:', error);
        throw error;
    }
}