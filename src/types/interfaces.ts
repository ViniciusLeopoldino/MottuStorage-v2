// types/interfaces.ts

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  senha?: string; // Senha é opcional no retorno
  tipo: 'Admin' | 'Gerente' | 'Estoquista';
  status: 0 | 1;
  data_cadastro: string;
}

export interface Localizacao {
  id: number;
  armazem: string;
  rua: string;
  modulo: string;
  compartimento: string;
  nome_localizacao?: string;
  status: 0 | 1;
}

export interface Fornecedor {
  id: number;
  nome: string;
  cnpj?: string;
  endereco?: string;
  contato_nome?: string;
  contato_telefone?: string;
}

export interface Cliente {
  id: number;
  nome: string;
  cpf_cnpj?: string;
  endereco?: string;
  telefone?: string;
}

export interface Motorista {
  id: number;
  nome: string;
  cpf: string;
  cnh: string;
}

export interface TipoVeiculo {
  id: number;
  nome: string;
}

export interface StatusVeiculo {
  id: number;
  nome: string;
}

export interface Veiculo {
  id: number;
  placa: string;
  chassi: string;
  modelo?: string;
  marca?: string;
  cor?: string;
  km?: number;
  contrato?: string;
  ocorrencia?: string;
  id_localizacao?: number;
  id_fornecedor?: number;
  id_tipo_veiculo?: number;
  id_status?: number;
  data_entrada: string;
  ultima_atualizacao?: string;
  // Campos que podem vir de joins na API
  localizacao?: Localizacao;
  fornecedor?: Fornecedor;
  tipo_veiculo?: TipoVeiculo;
  status_veiculo?: StatusVeiculo;
}

export interface Movimentacao {
  id: number;
  id_veiculo: number;
  id_local_antigo?: number;
  id_local_novo?: number;
  id_usuario: number;
  id_motorista?: number;
  tipo_movimento: 'ENTRADA' | 'SAIDA' | 'TRANSFERENCIA';
  data_movimento: string;
  // Campos que podem vir de joins na API
  veiculo?: Pick<Veiculo, 'id' | 'placa'>;
  local_antigo?: Localizacao;
  local_novo?: Localizacao;
  usuario?: Pick<Usuario, 'id' | 'nome'>;
  motorista?: Pick<Motorista, 'id' | 'nome'>;
}

export interface Manutencao {
  id: number;
  id_veiculo: number;
  data_inicio: string;
  data_fim?: string;
  descricao_servico: string;
  custo?: number;
  id_fornecedor_servico?: number;
}

export interface Documento {
  id: number;
  id_veiculo?: number;
  id_movimentacao?: number;
  tipo_documento: string;
  numero_documento?: string;
  data_emissao?: string;
  url_arquivo?: string;
}

export interface Auditoria {
  id: number;
  id_usuario?: number;
  acao: string;
  detalhes?: string;
  timestamp_acao: string;
}
