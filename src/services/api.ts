import { activeConfig } from './config'; // Importa a configuração ativa
import { Veiculo, Localizacao, Movimentacao, Usuario, Fornecedor, Cliente, Motorista, TipoVeiculo, StatusVeiculo } from '../types/interfaces';

// A URL base agora vem da nossa configuração ativa (Render ou Oracle)
const BASE_URL = activeConfig.baseURL;

/**
 * Função genérica para fazer requisições à API.
 * A lógica interna permanece a mesma.
 */
async function request(endpoint: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE', body?: any) {
  const headers = { 'Content-Type': 'application/json' };
  const config: RequestInit = { method, headers };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    
    if (response.status === 204) {
      return Promise.resolve(); 
    }

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message || 'Ocorreu um erro na requisição.');
    }

    return responseData;

  } catch (error) {
    console.error(`API Error on ${method} ${endpoint}:`, error);
    // Para facilitar o debug, vamos relançar o erro original se ele for um Error
    if (error instanceof Error) {
        throw new Error(error.message || 'Não foi possível conectar ao servidor.');
    }
    throw new Error('Ocorreu um erro desconhecido.');
  }
}

// =======================================================
// EXPORTAÇÃO DAS NOVAS FUNÇÕES DA API
// =======================================================
// A estrutura assume que sua API seguirá um padrão RESTful (ex: /recurso/:id)
// Você precisará garantir que esses endpoints existam no seu backend.
export const api = {
  // --- Autenticação e Usuários ---
  login: (email: string, senha: string): Promise<{ user: Usuario, token: string }> => request('/auth/login', 'POST', { email, senha }),
  register: (usuario: Partial<Usuario>): Promise<Usuario> => request('/auth/register', 'POST', usuario),
  getUsuarios: (): Promise<Usuario[]> => request('/usuarios', 'GET'),
  
  // --- Veículos ---
  // O 'Partial<Veiculo>' permite enviar apenas os campos necessários para criar/atualizar
  createVehicle: (veiculo: Partial<Veiculo>): Promise<Veiculo> => request('/veiculos', 'POST', veiculo),
  getVehicles: (): Promise<Veiculo[]> => request('/veiculos', 'GET'),
  searchVehicle: (query: string): Promise<{ veiculo: Veiculo, localizacao?: Localizacao }> => request(`/veiculos/search?query=${encodeURIComponent(query)}`, 'GET'),
  deleteVehicle: (id: number) => request(`/veiculos/${id}`, 'DELETE'),
  updateVehicle: (id: number, veiculoData: Partial<Veiculo>): Promise<Veiculo> => request(`/veiculos/${id}`, 'PUT', veiculoData),

  // --- Localizações ---
  createLocation: (localizacao: Partial<Localizacao>): Promise<Localizacao> => request('/localizacoes', 'POST', localizacao),
  getLocations: (): Promise<Localizacao[]> => request('/localizacoes', 'GET'),
  deleteLocation: (id: number) => request(`/localizacoes/${id}`, 'DELETE'),

  // --- Movimentações (o novo "Histórico") ---
  createMovimentacao: (movData: Partial<Movimentacao>): Promise<Movimentacao> => request('/movimentacoes', 'POST', movData),
  getMovimentacoes: (): Promise<Movimentacao[]> => request('/movimentacoes', 'GET'),
  deleteMovimentacao: (id: number) => request(`/movimentacoes/${id}`, 'DELETE'),
  clearMovimentacoes: () => request('/movimentacoes/all', 'DELETE'),

  // --- Tabelas de Suporte (GET para preencher formulários) ---
  getFornecedores: (): Promise<Fornecedor[]> => request('/fornecedores', 'GET'),
  createFornecedor: (fornecedor: Partial<Fornecedor>): Promise<Fornecedor> => request('/fornecedores', 'POST', fornecedor),
  
  getClientes: (): Promise<Cliente[]> => request('/clientes', 'GET'),
  createCliente: (cliente: Partial<Cliente>): Promise<Cliente> => request('/clientes', 'POST', cliente),

  getMotoristas: (): Promise<Motorista[]> => request('/motoristas', 'GET'),
  createMotorista: (motorista: Partial<Motorista>): Promise<Motorista> => request('/motoristas', 'POST', motorista),
  
  getTiposVeiculo: (): Promise<TipoVeiculo[]> => request('/tipos-veiculo', 'GET'),
  getStatusVeiculo: (): Promise<StatusVeiculo[]> => request('/status-veiculo', 'GET'),
};
