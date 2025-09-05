// services/config.ts

// Interface para garantir que ambas as configurações tenham a mesma estrutura
interface ApiConfig {
  baseURL: string;
  name: 'Render' | 'Oracle Local';
}

// Configuração para o ambiente de produção/desenvolvimento no Render
const renderConfig: ApiConfig = {
  baseURL: 'https://api-dpvtech.onrender.com/api', // Sua URL atual do Render
  name: 'Render',
};

// Configuração para o ambiente local conectado ao Oracle
const oracleConfig: ApiConfig = {
  // ATENÇÃO: Substitua pelo IP da sua máquina. 
  // - Se estiver usando emulador Android: 'http://10.0.2.2:PORTA_DA_API'
  // - Se estiver usando no seu próprio celular: 'http://SEU_IP_NA_REDE:PORTA_DA_API'
  baseURL: 'http://192.168.1.10:3000/api', // <-- MUDE AQUI
  name: 'Oracle Local',
};

// --- PONTO DE CONTROLE ---
// Para usar o Render, deixe esta linha como está.
export const activeConfig = renderConfig;

// Para usar seu banco de dados Oracle local, comente a linha acima e descomente a linha abaixo.
// export const activeConfig = oracleConfig;

console.log(`API ativa: ${activeConfig.name} (${activeConfig.baseURL})`);
