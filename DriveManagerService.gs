/**
 * @file DriveManagerService.gs
 * @description Serviço especializado para gerenciar pasta única do Google Drive
 * Centraliza TODOS os arquivos: cache, backups, relatórios, temporários
 * @version 1.0.0 - Otimizado para script.google.com
 */

var DriveManagerService = (function() {
  'use strict';

  let isInitialized = false;
  let folderCache = new Map();

  /**
   * Inicializa o serviço
   */
  function initialize() {
    if (isInitialized) return { success: true };
    
    try {
      // Verificar se a pasta principal existe
      const mainFolderId = CONFIG.DRIVE_FOLDER_ID;
      if (!mainFolderId) {
        throw new Error('DRIVE_FOLDER_ID não configurado');
      }
      
      DriveApp.getFolderById(mainFolderId);
      Logger.log('✅ DriveManagerService inicializado');
      isInitialized = true;
      return { success: true };
    } catch (error) {
      Logger.log(`❌ Erro na inicialização do DriveManagerService: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * Obtém ou cria subpasta
   * @param {string} subfolderType Tipo da subpasta (BACKUPS, CACHE, etc.)
   * @returns {GoogleAppsScript.Drive.Folder} Pasta
   */
  function getSubfolder(subfolderType) {
    if (!isInitialized) initialize();
    
    const cacheKey = `folder_${subfolderType}`;
    if (folderCache.has(cacheKey)) {
      return folderCache.get(cacheKey);
    }
    
    try {
      const mainFolder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
      const subfolderName = CONFIG.DRIVE_SUBFOLDERS[subfolderType];
      
      if (!subfolderName) {
        throw new Error(`Tipo de subpasta inválido: ${subfolderType}`);
      }
      
      let subfolder;
      const existingFolders = mainFolder.getFoldersByName(subfolderName);
      
      if (existingFolders.hasNext()) {
        subfolder = existingFolders.next();
      } else {
        subfolder = mainFolder.createFolder(subfolderName);
        Logger.log(`📁 Subpasta criada: ${subfolderName}`);
      }
      
      folderCache.set(cacheKey, subfolder);
      return subfolder;
    } catch (error) {
      Logger.log(`Erro ao obter subpasta ${subfolderType}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Salva arquivo na pasta adequada
   * @param {string} subfolderType Tipo da subpasta
   * @param {string} fileName Nome do arquivo
   * @param {string|Blob} content Conteúdo
   * @param {string} mimeType Tipo MIME (opcional)
   * @returns {GoogleAppsScript.Drive.File} Arquivo criado
   */
  function saveFile(subfolderType, fileName, content, mimeType = null) {
    try {
      const folder = getSubfolder(subfolderType);
      
      // Remover arquivo existente com mesmo nome
      const existingFiles = folder.getFilesByName(fileName);
      while (existingFiles.hasNext()) {
        existingFiles.next().setTrashed(true);
      }
      
      let file;
      if (typeof content === 'string') {
        const blob = Utilities.newBlob(content, mimeType || 'text/plain', fileName);
        file = folder.createFile(blob);
      } else {
        file = folder.createFile(content);
      }
      
      Logger.log(`💾 Arquivo salvo: ${fileName} em ${subfolderType}`);
      return file;
    } catch (error) {
      Logger.log(`Erro ao salvar arquivo: ${error.message}`);
      throw error;
    }
  }

  /**
   * Carrega arquivo da pasta
   * @param {string} subfolderType Tipo da subpasta
   * @param {string} fileName Nome do arquivo
   * @returns {string|null} Conteúdo do arquivo ou null se não encontrado
   */
  function loadFile(subfolderType, fileName) {
    try {
      const folder = getSubfolder(subfolderType);
      const files = folder.getFilesByName(fileName);
      
      if (!files.hasNext()) {
        return null;
      }
      
      const file = files.next();
      return file.getBlob().getDataAsString();
    } catch (error) {
      Logger.log(`Erro ao carregar arquivo: ${error.message}`);
      return null;
    }
  }

  /**
   * Lista arquivos de uma subpasta
   * @param {string} subfolderType Tipo da subpasta
   * @returns {Array} Lista de arquivos
   */
  function listFiles(subfolderType) {
    try {
      const folder = getSubfolder(subfolderType);
      const files = folder.getFiles();
      const fileList = [];
      
      while (files.hasNext()) {
        const file = files.next();
        fileList.push({
          name: file.getName(),
          id: file.getId(),
          size: file.getSize(),
          created: file.getDateCreated(),
          modified: file.getLastUpdated(),
          url: file.getUrl()
        });
      }
      
      return fileList.sort((a, b) => b.modified - a.modified);
    } catch (error) {
      Logger.log(`Erro ao listar arquivos: ${error.message}`);
      return [];
    }
  }

  /**
   * Remove arquivos antigos
   * @param {string} subfolderType Tipo da subpasta
   * @param {number} maxAge Idade máxima em dias
   * @param {number} maxFiles Máximo de arquivos a manter
   * @returns {Object} Resultado da limpeza
   */
  function cleanup(subfolderType, maxAge = 30, maxFiles = 50) {
    try {
      const folder = getSubfolder(subfolderType);
      const files = folder.getFiles();
      const fileList = [];
      
      // Coletar todos os arquivos
      while (files.hasNext()) {
        fileList.push(files.next());
      }
      
      // Ordenar por data de criação (mais antigos primeiro)
      fileList.sort((a, b) => a.getDateCreated() - b.getDateCreated());
      
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - maxAge);
      
      let deletedByAge = 0;
      let deletedByCount = 0;
      
      // Remover arquivos antigos
      fileList.forEach(file => {
        if (file.getDateCreated() < cutoffDate) {
          file.setTrashed(true);
          deletedByAge++;
        }
      });
      
      // Manter apenas os N arquivos mais recentes
      const remainingFiles = fileList.filter(file => !file.isTrashed());
      if (remainingFiles.length > maxFiles) {
        const filesToDelete = remainingFiles.slice(0, remainingFiles.length - maxFiles);
        filesToDelete.forEach(file => {
          file.setTrashed(true);
          deletedByCount++;
        });
      }
      
      const result = {
        success: true,
        deletedByAge: deletedByAge,
        deletedByCount: deletedByCount,
        totalDeleted: deletedByAge + deletedByCount,
        remainingFiles: remainingFiles.length - deletedByCount
      };
      
      Logger.log(`🧹 Limpeza ${subfolderType}: ${result.totalDeleted} arquivos removidos`);
      return result;
    } catch (error) {
      Logger.log(`Erro na limpeza: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * Cache avançado usando Drive como fallback
   * @param {string} key Chave do cache
   * @param {*} value Valor a ser armazenado
   * @param {number} expiration Expiração em segundos
   */
  function setCache(key, value, expiration = CONFIG.CACHE.DEFAULT_EXPIRATION) {
    try {
      const cache = CacheService.getScriptCache();
      const stringValue = JSON.stringify(value);
      
      // Tentar usar CacheService primeiro
      if (stringValue.length < CONFIG.CACHE.MAX_SIZE) {
        cache.put(key, stringValue, Math.min(expiration, 21600)); // Max 6h no GAS
      }
      
      // Sempre salvar no Drive como fallback
      if (CONFIG.CACHE.DRIVE_FALLBACK) {
        const cacheData = {
          value: value,
          timestamp: Date.now(),
          expiration: expiration * 1000 // Converter para ms
        };
        saveFile('CACHE', `cache_${key}.json`, JSON.stringify(cacheData), 'application/json');
      }
      
      return true;
    } catch (error) {
      Logger.log(`Erro ao definir cache: ${error.message}`);
      return false;
    }
  }

  /**
   * Recupera item do cache
   * @param {string} key Chave do cache
   * @returns {*} Valor do cache ou null se não encontrado/expirado
   */
  function getCache(key) {
    try {
      const cache = CacheService.getScriptCache();
      
      // Tentar CacheService primeiro
      let value = cache.get(key);
      if (value) {
        return JSON.parse(value);
      }
      
      // Fallback para Drive
      if (CONFIG.CACHE.DRIVE_FALLBACK) {
        const cacheContent = loadFile('CACHE', `cache_${key}.json`);
        if (cacheContent) {
          const cacheData = JSON.parse(cacheContent);
          
          // Verificar se não expirou
          const now = Date.now();
          if (now - cacheData.timestamp < cacheData.expiration) {
            // Recolocar no CacheService se possível
            const stringValue = JSON.stringify(cacheData.value);
            if (stringValue.length < CONFIG.CACHE.MAX_SIZE) {
              const remainingTime = Math.floor((cacheData.expiration - (now - cacheData.timestamp)) / 1000);
              cache.put(key, stringValue, Math.min(remainingTime, 21600));
            }
            return cacheData.value;
          }
        }
      }
      
      return null;
    } catch (error) {
      Logger.log(`Erro ao obter cache: ${error.message}`);
      return null;
    }
  }

  /**
   * Executa limpeza automática de todas as subpastas
   */
  function performAutomaticCleanup() {
    const results = {};
    
    try {
      // Limpeza específica por tipo de pasta
      results.backups = cleanup('BACKUPS', CONFIG.BACKUP.RETENTION_DAYS, CONFIG.BACKUP.MAX_BACKUPS);
      results.cache = cleanup('CACHE', 7, 100); // Cache mais agressivo
      results.temp = cleanup('TEMP', 1, 10); // Arquivos temporários - 1 dia apenas
      results.reports = cleanup('REPORTS', 90, 200); // Relatórios - 3 meses
      results.exports = cleanup('EXPORTS', 30, 100); // Exportações - 1 mês
      results.logs = cleanup('LOGS', 30, 50); // Logs - 1 mês
      
      Logger.log('🧹 Limpeza automática concluída');
      return results;
    } catch (error) {
      Logger.log(`Erro na limpeza automática: ${error.message}`);
      return { error: error.message };
    }
  }

  /**
   * Obtém estatísticas da pasta
   */
  function getStatistics() {
    try {
      const stats = {
        mainFolder: CONFIG.DRIVE_FOLDER_ID,
        subfolders: {}
      };
      
      Object.keys(CONFIG.DRIVE_SUBFOLDERS).forEach(type => {
        const files = listFiles(type);
        stats.subfolders[type] = {
          fileCount: files.length,
          totalSize: files.reduce((sum, file) => sum + file.size, 0),
          oldestFile: files.length > 0 ? Math.min(...files.map(f => f.created)) : null,
          newestFile: files.length > 0 ? Math.max(...files.map(f => f.modified)) : null
        };
      });
      
      return stats;
    } catch (error) {
      Logger.log(`Erro ao obter estatísticas: ${error.message}`);
      return { error: error.message };
    }
  }

  // API pública
  return {
    initialize: initialize,
    getSubfolder: getSubfolder,
    saveFile: saveFile,
    loadFile: loadFile,
    listFiles: listFiles,
    cleanup: cleanup,
    setCache: setCache,
    getCache: getCache,
    performAutomaticCleanup: performAutomaticCleanup,
    getStatistics: getStatistics
  };
})();

/**
 * Função de conveniência para inicialização automática
 */
function initializeDriveManager() {
  return DriveManagerService.initialize();
}

/**
 * Função para limpeza agendada (para ser chamada por trigger)
 */
function scheduledDriveCleanup() {
  DriveManagerService.performAutomaticCleanup();
}

Logger.log('✅ DriveManagerService carregado - Gerenciamento centralizado do Drive ativo');
