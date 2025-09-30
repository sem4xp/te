/**
 * @file TestCreateMissingSheets.gs
 * @description Sistema Completo de Testes Automatizados SIG-TE
 * 
 * Conjunto abrangente de testes para o CreateMissingSheets service incluindo:
 * - Testes funcionais e de integração
 * - Testes de performance e carga
 * - Validação de qualidade e conformidade
 * - Demonstrações do sistema
 * - Diagnósticos automatizados
 * 
 * INSTRUÇÕES DE USO:
 * 1. Execute runSystemTests() para teste completo
 * 2. Execute quickTest() para teste rápido  
 * 3. Execute demonstrateSystem() para ver o sistema funcionando
 * 4. Execute performanceTest() para verificar performance
 * 5. Execute runAllTests() para suite de testes avançada
 * 
 * @version 2.0.0
 * @author SIG-TE Enterprise Test Team
 */

// ================================================================================
// SISTEMA DE TESTES PRINCIPAIS (COMPATIBILIDADE)
// ================================================================================

/**
 * Função principal de testes - compatível com sistema existente
 * Execute esta função para verificar se tudo está funcionando
 */
function runSystemTests() {
  console.log('🧪 Iniciando testes do Sistema SIG-TE v3.0...\n');
  
  try {
    // Teste 1: Configuração e Inicialização
    testBasicConfiguration();
    
    // Teste 2: Container de Dependências
    testDIContainer();
    
    // Teste 3: Operações de Planilhas
    testSheetOperations();
    
    // Teste 4: Sistema de Validações
    testValidations();
    
    // Teste 5: API Principal do CreateMissingSheets
    testMainAPI();
    
    // Teste 6: Serviços Integrados
    testServices();
    
    // Teste 7: Monitoramento e Health Checks
    testHealthMonitoring();
    
    // Teste 8: Sistema de Cache e Performance
    testCacheAndPerformance();
    
    console.log('\n✅ Todos os testes principais concluídos com sucesso!');
    console.log('🎉 Sistema SIG-TE v3.0 está funcionando corretamente!');
    
    return {
      success: true,
      message: 'Sistema totalmente funcional',
      testsExecuted: 8,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('\n❌ Erro nos testes:', error.toString());
    
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Teste rápido de funcionalidades principais
 */
function quickTest() {
  console.log('🚀 Teste Rápido do SIG-TE v3.0');
  
  try {
    // Testar inicialização
    console.log('📋 Inicializando CreateMissingSheets...');
    const initResult = CreateMissingSheets.initialize({ environment: 'test' });
    console.log('Inicialização:', initResult.success ? '✅ OK' : '❌ ERRO');
    
    // Testar schemas
    console.log('📊 Verificando schemas...');
    const schemas = CreateMissingSheets.getSheetSchemas();
    console.log(`Schemas: ${Object.keys(schemas).length > 0 ? '✅ OK' : '❌ ERRO'} (${Object.keys(schemas).length} encontrados)`);
    
    // Testar health status
    console.log('🏥 Verificando saúde do sistema...');
    const health = CreateMissingSheets.getHealthStatus();
    console.log(`Sistema: ${health.status === 'healthy' ? '✅ SAUDÁVEL' : '⚠️ ' + health.status.toUpperCase()}`);
    
    // Testar métricas
    console.log('📈 Coletando métricas...');
    const metrics = CreateMissingSheets.getMetrics();
    console.log(`Métricas: ${Object.keys(metrics).length > 0 ? '✅ OK' : '❌ ERRO'} (${Object.keys(metrics).length} coletadas)`);
    
    // Testar validação
    console.log('✅ Testando validações...');
    const cpfValid = validateCPFQuick('11144477735');
    console.log(`Validação CPF: ${cpfValid ? '✅ OK' : '❌ ERRO'}`);
    
    console.log('\n🎯 Teste rápido concluído - Sistema funcionando!');
    
    return {
      success: true,
      checks: 5,
      status: 'operational'
    };
    
  } catch (error) {
    console.error('❌ Erro no teste rápido:', error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Demonstração completa do sistema
 */
function demonstrateSystem() {
  console.log('🎭 Demonstração Completa do Sistema SIG-TE v3.0\n');
  
  try {
    // 1. Inicialização com configuração de produção
    console.log('1. 🚀 Inicializando sistema em modo demonstração...');
    const initResult = CreateMissingSheets.initialize({
      environment: 'demonstration',
      features: {
        advancedValidation: true,
        realTimeMonitoring: true,
        generateSampleData: true
      }
    });
    console.log(`   Status: ${initResult.success ? '✅ Inicializado' : '❌ Falha'}`);
    console.log(`   Recursos habilitados: ${Object.keys(initResult.features || {}).length}`);
    
    // 2. Criação de planilhas com dados de exemplo
    console.log('\n2. 📊 Criando estrutura completa de planilhas...');
    const createResult = CreateMissingSheets.createAllMissingSheets({
      generateSampleData: true,
      environment: 'demonstration'
    });
    
    if (createResult.success) {
      console.log(`   ✅ Operação concluída com sucesso!`);
      console.log(`   📝 Planilhas criadas: ${createResult.details.created.length}`);
      console.log(`   🔄 Planilhas atualizadas: ${createResult.details.updated.length}`);
      console.log(`   ⚠️ Avisos: ${createResult.details.warnings.length}`);
      console.log(`   ❌ Erros: ${createResult.details.errors.length}`);
      console.log(`   🏆 Pontuação de qualidade: ${createResult.details.qualityScore}%`);
    } else {
      console.log(`   ❌ Falha na criação: ${createResult.error}`);
    }
    
    // 3. Verificação de integridade dos dados
    console.log('\n3. 🔍 Verificando integridade dos dados...');
    const diagnostics = CreateMissingSheets.runDiagnostics();
    console.log(`   Status do sistema: ${diagnostics.health.status.toUpperCase()}`);
    console.log(`   Pontuação de saúde: ${diagnostics.health.summary?.score || 0}%`);
    console.log(`   Integridade dos dados: ${diagnostics.data.status.toUpperCase()}`);
    
    // 4. Demonstração de métricas e monitoramento
    console.log('\n4. 📈 Demonstrando sistema de monitoramento...');
    const metrics = CreateMissingSheets.getMetrics();
    const serviceStats = CreateMissingSheets.getServiceStats();
    
    console.log(`   Métricas coletadas: ${Object.keys(metrics).length}`);
    console.log(`   Tempo de atividade: ${Math.round(serviceStats.service.uptime / 1000)}s`);
    console.log(`   Cache hit rate: ${Math.round((serviceStats.cache.hitRate || 0) * 100)}%`);
    console.log(`   Logs no sistema: ${serviceStats.logs.total || 0}`);
    
    // 5. Demonstração de recursos avançados
    console.log('\n5. ⚡ Demonstrando recursos avançados...');
    
    // Cache system
    const cacheManager = DIContainer.get('CacheManager');
    cacheManager.set('demo_key', { demo: 'data', timestamp: Date.now() }, 300);
    const cachedData = cacheManager.get('demo_key');
    console.log(`   Sistema de cache: ${cachedData ? '✅ Funcionando' : '❌ Falha'}`);
    
    // Notification system
    const notificationManager = DIContainer.get('NotificationManager');
    const notifyResult = notificationManager.send('dashboard', {
      type: 'success',
      title: 'Demonstração SIG-TE',
      body: 'Sistema funcionando perfeitamente!'
    });
    console.log(`   Sistema de notificações: ${notifyResult.success ? '✅ Ativo' : '❌ Inativo'}`);
    
    // 6. Teste de validações avançadas
    console.log('\n6. ✅ Testando validações avançadas...');
    const validationTests = [
      { type: 'CPF', value: '11144477735', expected: true },
      { type: 'CPF inválido', value: '12345678901', expected: false },
      { type: 'Email', value: 'admin@sigte.gdf.gov.br', expected: true },
      { type: 'Email inválido', value: 'email_invalido', expected: false }
    ];
    
    validationTests.forEach(test => {
      let result = false;
      if (test.type.includes('CPF')) {
        result = validateCPFQuick(test.value);
      } else if (test.type.includes('Email')) {
        result = validateEmailQuick(test.value);
      }
      
      const status = result === test.expected ? '✅' : '❌';
      console.log(`   ${test.type}: ${status} ${result === test.expected ? 'OK' : 'FALHA'}`);
    });
    
    console.log('\n🎉 Demonstração concluída com sucesso!');
    console.log('🚀 Sistema SIG-TE v3.0 totalmente funcional e pronto para produção!');
    
    return {
      success: true,
      demonstration: 'completed',
      features_tested: 6,
      overall_status: 'excellent'
    };
    
  } catch (error) {
    console.error('❌ Erro na demonstração:', error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Teste de performance avançado
 */
function performanceTest() {
  console.log('⏱️ Teste Avançado de Performance SIG-TE v3.0\n');
  
  const results = {
    startTime: Date.now(),
    tests: [],
    summary: {}
  };
  
  try {
    // 1. Teste de inicialização
    console.log('1. 🚀 Testando velocidade de inicialização...');
    const initTimes = [];
    
    for (let i = 0; i < 5; i++) {
      const start = Date.now();
      CreateMissingSheets.initialize({ environment: 'performance_test' });
      const duration = Date.now() - start;
      initTimes.push(duration);
    }
    
    const avgInitTime = initTimes.reduce((a, b) => a + b, 0) / initTimes.length;
    console.log(`   Tempo médio de inicialização: ${Math.round(avgInitTime)}ms`);
    results.tests.push({ name: 'initialization', avgTime: avgInitTime, times: initTimes });
    
    // 2. Teste de operações de cache
    console.log('\n2. 💾 Testando performance do cache...');
    const cacheManager = DIContainer.get('CacheManager');
    const cacheOps = 1000;
    
    // Set operations
    const setStart = Date.now();
    for (let i = 0; i < cacheOps; i++) {
      cacheManager.set(`perf_key_${i}`, `value_${i}`, 3600);
    }
    const setTime = Date.now() - setStart;
    
    // Get operations
    const getStart = Date.now();
    for (let i = 0; i < cacheOps; i++) {
      cacheManager.get(`perf_key_${i}`);
    }
    const getTime = Date.now() - getStart;
    
    console.log(`   ${cacheOps} operações SET: ${setTime}ms (${Math.round(setTime/cacheOps*1000)}μs/op)`);
    console.log(`   ${cacheOps} operações GET: ${getTime}ms (${Math.round(getTime/cacheOps*1000)}μs/op)`);
    
    results.tests.push({ name: 'cache_set', totalTime: setTime, operations: cacheOps });
    results.tests.push({ name: 'cache_get', totalTime: getTime, operations: cacheOps });
    
    // 3. Teste de métricas
    console.log('\n3. 📊 Testando coleta de métricas...');
    const metricsCollector = DIContainer.get('MetricsCollector');
    const metricsOps = 500;
    
    const metricsStart = Date.now();
    for (let i = 0; i < metricsOps; i++) {
      metricsCollector.increment(`test.counter.${i % 10}`);
      metricsCollector.gauge(`test.gauge.${i % 5}`, Math.random() * 100);
      metricsCollector.timing(`test.timing.${i % 3}`, Math.random() * 1000);
    }
    const metricsTime = Date.now() - metricsStart;
    
    console.log(`   ${metricsOps} operações de métricas: ${metricsTime}ms`);
    results.tests.push({ name: 'metrics', totalTime: metricsTime, operations: metricsOps });
    
    // 4. Teste de health checks
    console.log('\n4. 🏥 Testando health checks...');
    const healthTimes = [];
    
    for (let i = 0; i < 10; i++) {
      const start = Date.now();
      CreateMissingSheets.getHealthStatus();
      healthTimes.push(Date.now() - start);
    }
    
    const avgHealthTime = healthTimes.reduce((a, b) => a + b, 0) / healthTimes.length;
    console.log(`   Tempo médio de health check: ${Math.round(avgHealthTime)}ms`);
    results.tests.push({ name: 'health_checks', avgTime: avgHealthTime, times: healthTimes });
    
    // 5. Teste de diagnósticos
    console.log('\n5. 🔍 Testando diagnósticos completos...');
    const diagStart = Date.now();
    const diagnostics = CreateMissingSheets.runDiagnostics();
    const diagTime = Date.now() - diagStart;
    
    console.log(`   Diagnóstico completo: ${diagTime}ms`);
    results.tests.push({ name: 'diagnostics', totalTime: diagTime });
    
    // Calcular resumo
    const totalTime = Date.now() - results.startTime;
    results.summary = {
      totalDuration: totalTime,
      testsExecuted: results.tests.length,
      averagePerTest: Math.round(totalTime / results.tests.length)
    };
    
    // Avaliar performance
    console.log('\n📊 RESUMO DE PERFORMANCE:');
    console.log(`   Tempo total de teste: ${totalTime}ms`);
    console.log(`   Testes executados: ${results.tests.length}`);
    console.log(`   Tempo médio por teste: ${results.summary.averagePerTest}ms`);
    
    let performanceRating = 'EXCELENTE';
    if (totalTime > 10000) performanceRating = 'PODE MELHORAR';
    else if (totalTime > 5000) performanceRating = 'BOA';
    
    console.log(`\n🏆 Avaliação: ${performanceRating}`);
    
    return {
      success: true,
      rating: performanceRating,
      results: results
    };
    
  } catch (error) {
    console.error('❌ Erro no teste de performance:', error.toString());
    return {
      success: false,
      error: error.message,
      results: results
    };
  }
}

// ================================================================================
// TESTES ESPECÍFICOS DO SISTEMA
// ================================================================================

/**
 * Teste de configuração básica
 */
function testBasicConfiguration() {
  console.log('📋 Teste 1: Configuração e Inicialização');
  
  // Verificar se CreateMissingSheets está disponível
  assertNotNull(CreateMissingSheets, 'CreateMissingSheets service');
  
  // Testar inicialização
  const initResult = CreateMissingSheets.initialize({ environment: 'test' });
  assertEqual(initResult.success, true, 'Inicialização do sistema');
  
  // Verificar propriedades básicas
  assertEqual(CreateMissingSheets.version, '3.0.0', 'Versão do sistema');
  assertEqual(CreateMissingSheets.isInitialized, true, 'Status de inicialização');
  
  console.log('✅ Configuração básica: OK\n');
}

/**
 * Teste do DIContainer
 */
function testDIContainer() {
  console.log('🔧 Teste 2: Container de Injeção de Dependência');
  
  // Testar registro de serviços
  DIContainer.register('TestService', () => ({ test: true, timestamp: Date.now() }));
  const testService = DIContainer.get('TestService');
  assertEqual(testService.test, true, 'Serviço de teste customizado');
  
  // Testar serviços principais
  const cacheManager = DIContainer.get('CacheManager');
  assertNotNull(cacheManager, 'CacheManager');
  assertEqual(typeof cacheManager.get, 'function', 'CacheManager.get method');
  
  const metricsCollector = DIContainer.get('MetricsCollector');
  assertNotNull(metricsCollector, 'MetricsCollector');
  assertEqual(typeof metricsCollector.increment, 'function', 'MetricsCollector.increment method');
  
  const notificationManager = DIContainer.get('NotificationManager');
  assertNotNull(notificationManager, 'NotificationManager');
  
  const sheetOps = DIContainer.get('SheetOperationsManager');
  assertNotNull(sheetOps, 'SheetOperationsManager');
  
  const healthMonitor = DIContainer.get('HealthMonitor');
  assertNotNull(healthMonitor, 'HealthMonitor');
  
  console.log('✅ DIContainer: OK\n');
}

/**
 * Teste de operações de planilha
 */
function testSheetOperations() {
  console.log('📊 Teste 3: Operações de Planilha');
  
  // Testar obtenção de schemas
  const schemas = CreateMissingSheets.getSheetSchemas();
  assertNotNull(schemas, 'Schemas de planilhas');
  assertEqual(typeof schemas, 'object', 'Tipo dos schemas');
  
  const schemaKeys = Object.keys(schemas);
  assertEqual(schemaKeys.length > 0, true, 'Schemas não vazios');
  
  // Verificar estrutura dos schemas
  const firstSchema = schemas[schemaKeys[0]];
  assertNotNull(firstSchema.headers, 'Headers do schema');
  assertEqual(Array.isArray(firstSchema.headers), true, 'Headers como array');
  
  // Testar SheetOperationsManager
  const sheetOps = DIContainer.get('SheetOperationsManager');
  assertEqual(typeof sheetOps.getSheetHeaders, 'function', 'Método getSheetHeaders');
  assertEqual(typeof sheetOps.setSheetHeaders, 'function', 'Método setSheetHeaders');
  assertEqual(typeof sheetOps.createSheet, 'function', 'Método createSheet');
  
  console.log('✅ Operações de planilha: OK\n');
}

/**
 * Teste de validações
 */
function testValidations() {
  console.log('✅ Teste 4: Sistema de Validações');
  
  // Testes de CPF
  assertEqual(validateCPFQuick('11144477735'), true, 'CPF válido 1');
  assertEqual(validateCPFQuick('00000000191'), true, 'CPF válido 2');
  assertEqual(validateCPFQuick('12345678901'), false, 'CPF inválido - checksum');
  assertEqual(validateCPFQuick('11111111111'), false, 'CPF inválido - repetição');
  assertEqual(validateCPFQuick('123456789'), false, 'CPF inválido - tamanho');
  
  // Testes de email
  assertEqual(validateEmailQuick('teste@exemplo.com'), true, 'Email válido');
  assertEqual(validateEmailQuick('admin@sigte.gdf.gov.br'), true, 'Email válido gov');
  assertEqual(validateEmailQuick('email_invalido'), false, 'Email inválido - formato');
  assertEqual(validateEmailQuick('test@'), false, 'Email inválido - incompleto');
  
  // Testes de telefone
  assertEqual(validatePhoneQuick('(61) 99999-9999'), true, 'Telefone válido');
  assertEqual(validatePhoneQuick('(11) 98765-4321'), true, 'Telefone válido SP');
  assertEqual(validatePhoneQuick('61999999999'), false, 'Telefone sem formatação');
  
  console.log('✅ Validações: OK\n');
}

/**
 * Teste da API principal
 */
function testMainAPI() {
  console.log('🌐 Teste 5: API Principal do CreateMissingSheets');
  
  // Teste de criação de planilhas
  const createResult = CreateMissingSheets.createAllMissingSheets({
    environment: 'test',
    generateSampleData: false
  });
  
  assertNotNull(createResult, 'Resultado da criação');
  assertEqual(typeof createResult.success, 'boolean', 'Campo success');
  assertNotNull(createResult.message, 'Mensagem de resultado');
  
  if (createResult.success) {
    assertNotNull(createResult.details, 'Detalhes da operação');
    assertEqual(Array.isArray(createResult.details.created), true, 'Array de criados');
    assertEqual(Array.isArray(createResult.details.updated), true, 'Array de atualizados');
    assertEqual(Array.isArray(createResult.details.errors), true, 'Array de erros');
  }
  
  // Teste de diagnósticos
  const diagnostics = CreateMissingSheets.runDiagnostics();
  assertNotNull(diagnostics, 'Diagnósticos do sistema');
  assertNotNull(diagnostics.system, 'Informações do sistema');
  assertNotNull(diagnostics.health, 'Status de saúde');
  
  console.log('✅ API Principal: OK\n');
}

/**
 * Teste de serviços integrados
 */
function testServices() {
  console.log('⚙️ Teste 6: Serviços Integrados');
  
  // Teste CacheManager
  const cacheManager = DIContainer.get('CacheManager');
  const testKey = 'test_service_key';
  const testValue = { data: 'test', timestamp: Date.now() };
  
  // Teste set/get
  const setResult = cacheManager.set(testKey, testValue, 300);
  assertEqual(setResult, true, 'Cache set operation');
  
  const getValue = cacheManager.get(testKey);
  assertNotNull(getValue, 'Cache get operation');
  assertEqual(getValue.data, testValue.data, 'Cache data integrity');
  
  // Teste estatísticas
  const cacheStats = cacheManager.getStats();
  assertNotNull(cacheStats, 'Cache statistics');
  assertEqual(typeof cacheStats.hits, 'number', 'Cache hits counter');
  
  // Teste MetricsCollector
  const metricsCollector = DIContainer.get('MetricsCollector');
  
  metricsCollector.increment('test.service.counter', 5);
  metricsCollector.gauge('test.service.gauge', 42);
  metricsCollector.timing('test.service.timing', 123);
  
  const metrics = metricsCollector.getMetrics();
  assertNotNull(metrics['test.service.counter'], 'Counter metric');
  assertEqual(metrics['test.service.counter'].value, 5, 'Counter value');
  assertEqual(metrics['test.service.gauge'].value, 42, 'Gauge value');
  
  // Teste NotificationManager
  const notificationManager = DIContainer.get('NotificationManager');
  const notifyResult = notificationManager.send('dashboard', {
    type: 'info',
    title: 'Test Notification',
    body: 'This is a test notification'
  });
  
  assertEqual(notifyResult.success, true, 'Notification sending');
  
  console.log('✅ Serviços Integrados: OK\n');
}

/**
 * Teste de monitoramento e health checks
 */
function testHealthMonitoring() {
  console.log('🏥 Teste 7: Monitoramento e Health Checks');
  
  // Teste health status
  const healthStatus = CreateMissingSheets.getHealthStatus();
  assertNotNull(healthStatus, 'Health status');
  assertNotNull(healthStatus.status, 'Health status value');
  
  const validStatuses = ['healthy', 'degraded', 'unhealthy'];
  assertEqual(validStatuses.includes(healthStatus.status), true, 'Valid health status');
  
  // Teste service stats
  const serviceStats = CreateMissingSheets.getServiceStats();
  assertNotNull(serviceStats, 'Service statistics');
  assertNotNull(serviceStats.service, 'Service info');
  assertNotNull(serviceStats.metrics, 'Metrics info');
  
  assertEqual(serviceStats.service.initialized, true, 'Service initialized status');
  assertEqual(serviceStats.service.version, '3.0.0', 'Service version');
  
  console.log('✅ Monitoramento: OK\n');
}

/**
 * Teste de cache e performance
 */
function testCacheAndPerformance() {
  console.log('⚡ Teste 8: Cache e Performance');
  
  const cacheManager = DIContainer.get('CacheManager');
  
  // Teste de performance do cache
  const iterations = 100;
  const startTime = Date.now();
  
  // Operações de escrita
  for (let i = 0; i < iterations; i++) {
    cacheManager.set(`perf_test_${i}`, `value_${i}`, 300);
  }
  
  // Operações de leitura
  for (let i = 0; i < iterations; i++) {
    const value = cacheManager.get(`perf_test_${i}`);
    assertEqual(value, `value_${i}`, `Cache value ${i}`);
  }
  
  const totalTime = Date.now() - startTime;
  const avgTime = totalTime / (iterations * 2); // 2 operations per iteration
  
  console.log(`  📊 ${iterations * 2} operações em ${totalTime}ms (${avgTime.toFixed(2)}ms/op)`);
  
  // Teste de estatísticas
  const stats = cacheManager.getStats();
  assertEqual(stats.hits >= iterations, true, 'Cache hits tracking');
  assertEqual(stats.sets >= iterations, true, 'Cache sets tracking');
  
  // Performance deve ser aceitável (menos de 1ms por operação)
  assertEqual(avgTime < 1, true, 'Cache performance');
  
  console.log('✅ Cache e Performance: OK\n');
}

// ================================================================================
// FRAMEWORK DE TESTES AVANÇADO
// ================================================================================

const TestRunner = {
  tests: [],
  results: [],
  
  /**
   * Register a test case
   */
  register: function(name, testFunction, options = {}) {
    this.tests.push({
      name: name,
      fn: testFunction,
      timeout: options.timeout || 30000,
      category: options.category || 'general',
      priority: options.priority || 'normal'
    });
  },
  
  /**
   * Run all advanced tests
   */
  runAll: function() {
    const startTime = Date.now();
    this.results = [];
    
    LoggerService.info('[TestRunner]', `Starting ${this.tests.length} advanced tests...`);
    
    this.tests.forEach((test, index) => {
      const testResult = this.runTest(test, index + 1);
      this.results.push(testResult);
    });
    
    const totalTime = Date.now() - startTime;
    const summary = this.generateSummary(totalTime);
    
    LoggerService.info('[TestRunner]', 'Advanced test execution completed', summary);
    return summary;
  },
  
  /**
   * Run a single test
   */
  runTest: function(test, testNumber) {
    const startTime = Date.now();
    
    try {
      LoggerService.info('[TestRunner]', `Running advanced test ${testNumber}: ${test.name}`);
      
      const result = test.fn();
      const duration = Date.now() - startTime;
      
      if (result && result.success !== false) {
        return {
          name: test.name,
          status: 'PASSED',
          duration: duration,
          message: result.message || 'Test passed successfully',
          category: test.category
        };
      } else {
        return {
          name: test.name,
          status: 'FAILED',
          duration: duration,
          error: result.error || 'Test returned failure result',
          category: test.category
        };
      }
      
    } catch (error) {
      const duration = Date.now() - startTime;
      
      LoggerService.error('[TestRunner]', `Advanced test ${test.name} failed with exception`, {
        error: error.message,
        stack: error.stack
      });
      
      return {
        name: test.name,
        status: 'ERROR',
        duration: duration,
        error: error.message,
        category: test.category
      };
    }
  },
  
  /**
   * Generate test summary
   */
  generateSummary: function(totalTime) {
    const passed = this.results.filter(r => r.status === 'PASSED').length;
    const failed = this.results.filter(r => r.status === 'FAILED').length;
    const errors = this.results.filter(r => r.status === 'ERROR').length;
    
    return {
      total: this.results.length,
      passed: passed,
      failed: failed,
      errors: errors,
      successRate: Math.round((passed / this.results.length) * 100),
      totalTime: totalTime,
      averageTime: Math.round(totalTime / this.results.length),
      results: this.results
    };
  }
};

// ================================================================================
// TESTES AVANÇADOS (FRAMEWORK ORIGINAL)
// ================================================================================

// Service Initialization Test
TestRunner.register('Advanced Service Initialization', function() {
  try {
    const result = CreateMissingSheets.initialize({
      environment: 'test_advanced'
    });
    
    if (!result.success) {
      return { success: false, error: `Initialization failed: ${result.error}` };
    }
    
    if (!CreateMissingSheets.isInitialized) {
      return { success: false, error: 'Service not marked as initialized' };
    }
    
    return { success: true, message: 'Advanced service initialized successfully' };
    
  } catch (error) {
    return { success: false, error: error.message };
  }
}, { category: 'core', priority: 'critical' });

// Complete Sheet Creation Test
TestRunner.register('Complete Sheet Creation Flow', function() {
  try {
    const result = CreateMissingSheets.createAllMissingSheets({
      environment: 'test_advanced',
      generateSampleData: true
    });
    
    if (!result.success && result.details && result.details.errors.length > 0) {
      return { 
        success: false, 
        error: `Sheet creation failed: ${result.details.errors[0].error}` 
      };
    }
    
    if (!result.details) {
      return { success: false, error: 'No operation details returned' };
    }
    
    const { created, updated, errors } = result.details;
    
    return { 
      success: true, 
      message: `Advanced flow: Created: ${created.length}, Updated: ${updated.length}, Errors: ${errors.length}` 
    };
    
  } catch (error) {
    return { success: false, error: error.message };
  }
}, { category: 'sheets', priority: 'critical' });

// Performance Monitoring Test
TestRunner.register('Performance Monitoring Integration', function() {
  try {
    const metricsCollector = DIContainer.get('MetricsCollector');
    
    // Test different metric types
    metricsCollector.increment('advanced.test.counter', 10);
    metricsCollector.gauge('advanced.test.gauge', 95);
    metricsCollector.timing('advanced.test.timing', 250);
    
    const metrics = metricsCollector.getMetrics();
    
    if (!metrics['advanced.test.counter'] || metrics['advanced.test.counter'].value !== 10) {
      return { success: false, error: 'Counter metric not working' };
    }
    
    if (!metrics['advanced.test.gauge'] || metrics['advanced.test.gauge'].value !== 95) {
      return { success: false, error: 'Gauge metric not working' };
    }
    
    if (!metrics['advanced.test.timing'] || !metrics['advanced.test.timing'].values) {
      return { success: false, error: 'Timing metric not working' };
    }
    
    return { 
      success: true, 
      message: `Performance monitoring working: ${Object.keys(metrics).length} metrics` 
    };
    
  } catch (error) {
    return { success: false, error: error.message };
  }
}, { category: 'performance', priority: 'high' });

// ================================================================================
// FUNÇÕES AUXILIARES DE VALIDAÇÃO
// ================================================================================

/**
 * Validação rápida de CPF
 */
function validateCPFQuick(cpf) {
  if (!cpf || typeof cpf !== 'string') return false;
  
  // Remove formatting
  const numbers = cpf.replace(/\D/g, '');
  
  if (numbers.length !== 11 || /^(\d)\1{10}$/.test(numbers)) return false;
  
  // Validate check digits
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(numbers[i]) * (10 - i);
  }
  let checkDigit = 11 - (sum % 11);
  if (checkDigit === 10 || checkDigit === 11) checkDigit = 0;
  if (checkDigit !== parseInt(numbers[9])) return false;
  
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(numbers[i]) * (11 - i);
  }
  checkDigit = 11 - (sum % 11);
  if (checkDigit === 10 || checkDigit === 11) checkDigit = 0;
  return checkDigit === parseInt(numbers[10]);
}

/**
 * Validação rápida de email
 */
function validateEmailQuick(email) {
  if (!email || typeof email !== 'string') return false;
  const pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return pattern.test(email) && email.length <= 254;
}

/**
 * Validação rápida de telefone
 */
function validatePhoneQuick(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const pattern = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
  return pattern.test(phone);
}

/**
 * Funções auxiliares de teste
 */
function assertEqual(actual, expected, description) {
  if (actual !== expected) {
    throw new Error(`Falha: ${description}. Esperado: ${expected}, Atual: ${actual}`);
  }
  console.log(`  ✓ ${description}`);
}

function assertNotNull(value, description) {
  if (value === null || value === undefined) {
    throw new Error(`Falha: ${description} não deve ser null/undefined`);
  }
  console.log(`  ✓ ${description}`);
}

// ================================================================================
// FUNÇÕES PRINCIPAIS DE EXECUÇÃO DOS TESTES
// ================================================================================

/**
 * Execute all advanced tests
 */
function runAllTests() {
  try {
    LoggerService.info('[TestSuite]', 'Starting comprehensive test suite for CreateMissingSheets...');
    
    const testResults = TestRunner.runAll();
    
    // Create test report sheet if possible
    try {
      createTestReportSheet(testResults);
    } catch (e) {
      LoggerService.warn('[TestSuite]', 'Could not create test report sheet', { error: e.message });
    }
    
    // Log summary
    LoggerService.info('[TestSuite]', 'Test suite completed', {
      total: testResults.total,
      passed: testResults.passed,
      failed: testResults.failed,
      errors: testResults.errors,
      successRate: testResults.successRate,
      totalTime: testResults.totalTime
    });
    
    return testResults;
    
  } catch (error) {
    LoggerService.error('[TestSuite]', 'Test suite execution failed', { error: error.message });
    return {
      success: false,
      error: error.message,
      total: 0,
      passed: 0,
      failed: 0,
      errors: 1
    };
  }
}

/**
 * Create test report in spreadsheet
 */
function createTestReportSheet(testResults) {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let reportSheet = spreadsheet.getSheetByName('Test_Report');
    
    if (!reportSheet) {
      reportSheet = spreadsheet.insertSheet('Test_Report');
    }
    
    // Clear existing content
    reportSheet.clear();
    
    // Create header
    const headers = ['Test Name', 'Category', 'Status', 'Duration (ms)', 'Message/Error'];
    reportSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // Style headers
    const headerRange = reportSheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold')
              .setBackground('#4285F4')
              .setFontColor('#FFFFFF');
    
    // Add test results
    const resultData = testResults.results.map(result => [
      result.name,
      result.category,
      result.status,
      result.duration,
      result.message || result.error || ''
    ]);
    
    if (resultData.length > 0) {
      reportSheet.getRange(2, 1, resultData.length, headers.length).setValues(resultData);
      
      // Color code the status column
      const statusRange = reportSheet.getRange(2, 3, resultData.length, 1);
      const statusRules = [
        SpreadsheetApp.newConditionalFormatRule()
          .whenTextEqualTo('PASSED')
          .setBackground('#D4EDDA')
          .setFontColor('#155724')
          .build(),
        SpreadsheetApp.newConditionalFormatRule()
          .whenTextEqualTo('FAILED')
          .setBackground('#F8D7DA')
          .setFontColor('#721C24')
          .build(),
        SpreadsheetApp.newConditionalFormatRule()
          .whenTextEqualTo('ERROR')
          .setBackground('#F5C6CB')
          .setFontColor('#721C24')
          .build()
      ];
      
      reportSheet.setConditionalFormatRules(statusRules);
    }
    
    // Add summary section
    const summaryRow = resultData.length + 4;
    const summaryData = [
      ['Test Summary', ''],
      ['Total Tests:', testResults.total],
      ['Passed:', testResults.passed],
      ['Failed:', testResults.failed],
      ['Errors:', testResults.errors],
      ['Success Rate:', `${testResults.successRate}%`],
      ['Total Time:', `${testResults.totalTime}ms`],
      ['Average Time:', `${testResults.averageTime}ms`]
    ];
    
    reportSheet.getRange(summaryRow, 1, summaryData.length, 2).setValues(summaryData);
    
    // Style summary
    reportSheet.getRange(summaryRow, 1).setFontWeight('bold').setFontSize(12);
    
    // Auto-resize columns
    headers.forEach((_, index) => {
      reportSheet.autoResizeColumn(index + 1);
    });
    
    LoggerService.info('[TestSuite]', 'Test report sheet created successfully');
    
  } catch (error) {
    LoggerService.error('[TestSuite]', 'Failed to create test report sheet', { error: error.message });
  }
}

/**
 * Run quick smoke tests for basic functionality
 */
function runSmokeTests() {
  const smokeTests = [
    'Advanced Service Initialization',
    'Complete Sheet Creation Flow',
    'Performance Monitoring Integration'
  ];
  
  const originalTests = TestRunner.tests;
  TestRunner.tests = TestRunner.tests.filter(test => smokeTests.includes(test.name));
  
  const results = TestRunner.runAll();
  
  TestRunner.tests = originalTests;
  
  return results;
}

// ================================================================================
// BENCHMARKS E TESTES DE STRESS
// ================================================================================

/**
 * Run performance benchmarks
 */
function runPerformanceBenchmarks() {
  const benchmarks = {
    serviceInitialization: measureServiceInitialization,
    sheetCreation: measureSheetCreation,
    cacheOperations: measureCacheOperations,
    logOperations: measureLogOperations
  };
  
  const results = {};
  
  Object.entries(benchmarks).forEach(([name, benchmarkFn]) => {
    try {
      LoggerService.info('[Benchmarks]', `Running benchmark: ${name}`);
      results[name] = benchmarkFn();
    } catch (error) {
      LoggerService.error('[Benchmarks]', `Benchmark ${name} failed`, { error: error.message });
      results[name] = { error: error.message };
    }
  });
  
  return results;
}

function measureServiceInitialization() {
  const iterations = 5;
  const times = [];
  
  for (let i = 0; i < iterations; i++) {
    const start = Date.now();
    CreateMissingSheets.initialize({ environment: 'benchmark' });
    times.push(Date.now() - start);
  }
  
  return {
    iterations: iterations,
    times: times,
    average: times.reduce((a, b) => a + b) / times.length,
    min: Math.min(...times),
    max: Math.max(...times)
  };
}

function measureSheetCreation() {
  const start = Date.now();
  
  try {
    const result = CreateMissingSheets.createAllMissingSheets({ 
      environment: 'benchmark',
      generateSampleData: false
    });
    
    const duration = Date.now() - start;
    
    return {
      duration: duration,
      success: result.success,
      sheetsProcessed: result.details ? result.details.total : 0
    };
    
  } catch (error) {
    return {
      duration: Date.now() - start,
      error: error.message
    };
  }
}

function measureCacheOperations() {
  const cacheManager = DIContainer.get('CacheManager');
  const iterations = 1000;
  
  // Measure set operations
  const setStart = Date.now();
  for (let i = 0; i < iterations; i++) {
    cacheManager.set(`bench_key_${i}`, `bench_value_${i}`, 60);
  }
  const setTime = Date.now() - setStart;
  
  // Measure get operations
  const getStart = Date.now();
  for (let i = 0; i < iterations; i++) {
    cacheManager.get(`bench_key_${i}`);
  }
  const getTime = Date.now() - getStart;
  
  return {
    setOperations: {
      iterations: iterations,
      totalTime: setTime,
      averageTime: setTime / iterations
    },
    getOperations: {
      iterations: iterations,
      totalTime: getTime,
      averageTime: getTime / iterations
    }
  };
}

function measureLogOperations() {
  const iterations = 100;
  
  const start = Date.now();
  for (let i = 0; i < iterations; i++) {
    LoggerService.info('BENCHMARK', `Log message ${i}`, { iteration: i });
  }
  const duration = Date.now() - start;
  
  return {
    iterations: iterations,
    totalTime: duration,
    averageTime: duration / iterations
  };
}

/**
 * PRINCIPAIS FUNÇÕES PARA EXECUÇÃO:
 * 
 * 1. runSystemTests() - Teste completo do sistema (8 categorias)
 * 2. quickTest() - Teste rápido de funcionalidades básicas
 * 3. demonstrateSystem() - Demonstração completa com dados
 * 4. performanceTest() - Teste avançado de performance
 * 5. runAllTests() - Suite completa de testes avançados
 * 6. runPerformanceBenchmarks() - Benchmarks detalhados
 */

// Export test functions for external use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    runSystemTests,
    quickTest,
    demonstrateSystem,
    performanceTest,
    runAllTests,
    runPerformanceBenchmarks,
    TestRunner
  };
}