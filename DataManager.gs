/**
 * Gerenciador de Dados para Google Apps Script
 * CRUD operations e gerenciamento de dados da planilha
 */

/**
 * Cria novo registro na planilha ativa
 */
function createRecord(data, targetSheet = null) {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = targetSheet ? spreadsheet.getSheetByName(targetSheet) : spreadsheet.getActiveSheet();
    
    if (!sheet) {
      throw new Error(`Aba '${targetSheet}' não encontrada`);
    }
    
    // Se for a primeira linha, adicionar cabeçalhos
    if (sheet.getLastRow() === 0) {
      const headers = Object.keys(data);
      headers.push('data_criacao', 'data_modificacao');
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      
      // Aplicar formatação aos cabeçalhos
      sheet.getRange(1, 1, 1, headers.length)
        .setFontWeight('bold')
        .setBackground('#4285f4')
        .setFontColor('#ffffff');
    }
    
    // Preparar dados para inserção
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const rowData = [];
    const now = new Date();
    
    headers.forEach(header => {
      if (header === 'data_criacao' || header === 'data_modificacao') {
        rowData.push(now);
      } else {
        rowData.push(data[header] || '');
      }
    });
    
    // Inserir dados
    sheet.appendRow(rowData);
    const newRowIndex = sheet.getLastRow();
    
    // Aplicar formatação alternada
    if (newRowIndex % 2 === 0) {
      sheet.getRange(newRowIndex, 1, 1, headers.length).setBackground('#f8f9fa');
    }
    
    logAuditEvent('RECORD_CREATED', { 
      sheet: sheet.getName(), 
      row: newRowIndex,
      fields: Object.keys(data).length
    });
    
    return {
      success: true,
      rowIndex: newRowIndex,
      data: rowData
    };
  } catch (error) {
    console.error('Erro ao criar registro:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Lê registros da planilha com filtros opcionais
 */
function readRecords(filters = {}, targetSheet = null, limit = null) {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = targetSheet ? spreadsheet.getSheetByName(targetSheet) : spreadsheet.getActiveSheet();
    
    if (!sheet || sheet.getLastRow() === 0) {
      return { success: true, data: [], total: 0 };
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    // Converter para objetos
    let records = rows.map((row, index) => {
      const record = { _rowIndex: index + 2 }; // +2 porque header é linha 1
      headers.forEach((header, colIndex) => {
        record[header] = row[colIndex];
      });
      return record;
    });
    
    // Aplicar filtros
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
        records = records.filter(record => {
          const recordValue = String(record[key]).toLowerCase();
          const filterValue = String(filters[key]).toLowerCase();
          return recordValue.includes(filterValue);
        });
      }
    });
    
    // Aplicar limite
    if (limit && limit > 0) {
      records = records.slice(0, limit);
    }
    
    logAuditEvent('RECORDS_READ', { 
      sheet: sheet.getName(), 
      total: records.length,
      filters: Object.keys(filters).length
    });
    
    return {
      success: true,
      data: records,
      total: records.length,
      headers: headers
    };
  } catch (error) {
    console.error('Erro ao ler registros:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Atualiza registro específico
 */
function updateRecord(rowIndex, data, targetSheet = null) {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = targetSheet ? spreadsheet.getSheetByName(targetSheet) : spreadsheet.getActiveSheet();
    
    if (!sheet) {
      throw new Error(`Aba '${targetSheet}' não encontrada`);
    }
    
    if (rowIndex < 2 || rowIndex > sheet.getLastRow()) {
      throw new Error('Índice de linha inválido');
    }
    
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const currentRow = sheet.getRange(rowIndex, 1, 1, headers.length).getValues()[0];
    
    // Preparar dados atualizados
    const updatedRow = [...currentRow];
    headers.forEach((header, index) => {
      if (data.hasOwnProperty(header) && header !== 'data_criacao') {
        updatedRow[index] = data[header];
      }
      if (header === 'data_modificacao') {
        updatedRow[index] = new Date();
      }
    });
    
    // Atualizar linha
    sheet.getRange(rowIndex, 1, 1, headers.length).setValues([updatedRow]);
    
    logAuditEvent('RECORD_UPDATED', { 
      sheet: sheet.getName(), 
      row: rowIndex,
      fields: Object.keys(data).length
    });
    
    return {
      success: true,
      rowIndex: rowIndex,
      data: updatedRow
    };
  } catch (error) {
    console.error('Erro ao atualizar registro:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Remove registro específico
 */
function deleteRecord(rowIndex, targetSheet = null) {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = targetSheet ? spreadsheet.getSheetByName(targetSheet) : spreadsheet.getActiveSheet();
    
    if (!sheet) {
      throw new Error(`Aba '${targetSheet}' não encontrada`);
    }
    
    if (rowIndex < 2 || rowIndex > sheet.getLastRow()) {
      throw new Error('Índice de linha inválido');
    }
    
    // Backup dos dados antes da exclusão
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const deletedData = sheet.getRange(rowIndex, 1, 1, headers.length).getValues()[0];
    
    // Remover linha
    sheet.deleteRow(rowIndex);
    
    logAuditEvent('RECORD_DELETED', { 
      sheet: sheet.getName(), 
      row: rowIndex,
      backup: deletedData
    });
    
    return {
      success: true,
      deletedRow: rowIndex,
      backup: deletedData
    };
  } catch (error) {
    console.error('Erro ao remover registro:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Busca avançada com múltiplos critérios
 */
function advancedSearch(criteria, targetSheet = null) {
  try {
    const readResult = readRecords({}, targetSheet);
    if (!readResult.success) {
      return readResult;
    }
    
    let results = readResult.data;
    
    // Aplicar critérios de busca
    if (criteria.keyword) {
      const keyword = criteria.keyword.toLowerCase();
      results = results.filter(record => {
        return Object.values(record).some(value => 
          String(value).toLowerCase().includes(keyword)
        );
      });
    }
    
    if (criteria.dateRange) {
      const { start, end, field = 'data_criacao' } = criteria.dateRange;
      results = results.filter(record => {
        const recordDate = new Date(record[field]);
        return recordDate >= new Date(start) && recordDate <= new Date(end);
      });
    }
    
    if (criteria.exactMatch) {
      Object.keys(criteria.exactMatch).forEach(field => {
        results = results.filter(record => 
          record[field] === criteria.exactMatch[field]
        );
      });
    }
    
    // Ordenação
    if (criteria.sortBy) {
      const { field, order = 'asc' } = criteria.sortBy;
      results.sort((a, b) => {
        let aVal = a[field];
        let bVal = b[field];
        
        // Tentar converter para número se possível
        if (!isNaN(aVal) && !isNaN(bVal)) {
          aVal = Number(aVal);
          bVal = Number(bVal);
        }
        
        if (order === 'desc') {
          return bVal > aVal ? 1 : -1;
        } else {
          return aVal > bVal ? 1 : -1;
        }
      });
    }
    
    logAuditEvent('ADVANCED_SEARCH', { 
      sheet: targetSheet || 'active',
      results: results.length,
      criteria: Object.keys(criteria)
    });
    
    return {
      success: true,
      data: results,
      total: results.length
    };
  } catch (error) {
    console.error('Erro na busca avançada:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Validação de dados antes de operações
 */
function validateData(data, rules = {}) {
  const errors = [];
  
  Object.keys(rules).forEach(field => {
    const rule = rules[field];
    const value = data[field];
    
    // Campo obrigatório
    if (rule.required && (!value || value === '')) {
      errors.push(`Campo '${field}' é obrigatório`);
    }
    
    // Tipo de dado
    if (value && rule.type) {
      switch (rule.type) {
        case 'email':
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            errors.push(`Campo '${field}' deve ser um email válido`);
          }
          break;
        case 'number':
          if (isNaN(value)) {
            errors.push(`Campo '${field}' deve ser um número`);
          }
          break;
        case 'date':
          if (isNaN(Date.parse(value))) {
            errors.push(`Campo '${field}' deve ser uma data válida`);
          }
          break;
      }
    }
    
    // Comprimento mínimo/máximo
    if (value && rule.minLength && value.length < rule.minLength) {
      errors.push(`Campo '${field}' deve ter pelo menos ${rule.minLength} caracteres`);
    }
    
    if (value && rule.maxLength && value.length > rule.maxLength) {
      errors.push(`Campo '${field}' deve ter no máximo ${rule.maxLength} caracteres`);
    }
  });
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * Backup de dados de uma aba
 */
function backupSheetData(sheetName) {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = spreadsheet.getSheetByName(sheetName);
    
    if (!sheet) {
      throw new Error(`Aba '${sheetName}' não encontrada`);
    }
    
    const data = sheet.getDataRange().getValues();
    const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss');
    const backupSheetName = `Backup_${sheetName}_${timestamp}`;
    
    // Criar aba de backup
    const backupSheet = spreadsheet.insertSheet(backupSheetName);
    
    if (data.length > 0) {
      backupSheet.getRange(1, 1, data.length, data[0].length).setValues(data);
      
      // Aplicar formatação básica
      backupSheet.getRange(1, 1, 1, data[0].length)
        .setFontWeight('bold')
        .setBackground('#ffeaa7');
    }
    
    logAuditEvent('DATA_BACKUP_CREATED', { 
      originalSheet: sheetName,
      backupSheet: backupSheetName,
      rows: data.length
    });
    
    return {
      success: true,
      backupSheet: backupSheetName,
      rows: data.length
    };
  } catch (error) {
    console.error('Erro ao fazer backup:', error);
    return { success: false, error: error.message };
  }
}