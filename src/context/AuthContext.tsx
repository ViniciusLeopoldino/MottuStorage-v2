import React, { createContext, useEffect, useState, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Usuario } from '../types/interfaces'; // Importamos nossa nova interface

// O tipo do nosso contexto agora espera um objeto 'Usuario' completo
type AuthContextType = {
  usuario: Usuario | null;
  isLoading: boolean; // Adicionamos um estado de carregamento
  login: (usuario: Usuario, token?: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({
  usuario: null,
  isLoading: true,
  login: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Começa como true

  // Este useEffect roda apenas uma vez quando o app inicia
  useEffect(() => {
    const carregarLogin = async () => {
      try {
        const userSalvo = await AsyncStorage.getItem('usuarioLogado');
        if (userSalvo) {
          // Convertemos a string de volta para um objeto
          setUsuario(JSON.parse(userSalvo));
        }
      } catch (error) {
        console.error("Falha ao carregar dados do usuário:", error);
        // Se der erro, limpamos o storage para evitar problemas
        await AsyncStorage.removeItem('usuarioLogado');
      } finally {
        setIsLoading(false); // Finaliza o carregamento
      }
    };
    carregarLogin();
  }, []);

  const login = async (dadosUsuario: Usuario, token?: string) => {
    try {
      // Convertemos o objeto do usuário em uma string para salvar
      await AsyncStorage.setItem('usuarioLogado', JSON.stringify(dadosUsuario));
      setUsuario(dadosUsuario);
      // No futuro, você salvaria o token também para usar nas requisições
      if (token) {
        await AsyncStorage.setItem('authToken', token);
      }
    } catch (error) {
       console.error("Falha ao salvar dados do usuário:", error);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('usuarioLogado');
      await AsyncStorage.removeItem('authToken');
      setUsuario(null);
    } catch (error) {
      console.error("Falha ao fazer logout:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ usuario, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para facilitar o uso do contexto
export const useAuth = () => useContext(AuthContext);
