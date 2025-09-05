import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api'; // 1. Importar a API

export default function RecuperarSenha() { // Nome do componente atualizado
  const theme = useTheme();
  const styles = getStyles(theme);
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false); // 2. Estado de carregamento

  const handleRecovery = async () => { // 3. Função agora é assíncrona
    if (!email) {
      Alert.alert('Atenção', 'Preencha o campo de email.');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      Alert.alert('Atenção', 'O email inserido não é válido.');
      return;
    }

    setIsLoading(true);
    try {
      // 4. Chamar a API para recuperação de senha
      await api.forgotPassword(email);
      
      Alert.alert(
        'Sucesso', 
        'Se o email estiver registado, receberá um link para redefinir a sua senha.'
      );
      navigation.goBack();

    } catch (error: any) {
      // A API pode retornar erros, mas por segurança, geralmente mostramos uma mensagem genérica.
      Alert.alert(
        'Sucesso', 
        'Se o email estiver registado, receberá um link para redefinir a sua senha.'
      );
      console.error("Falha na recuperação de senha:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recuperar Senha</Text>
      <Text style={styles.subtitle}>Insira o seu email para receber as instruções de recuperação.</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={theme.colors.primary}
        keyboardType="email-address"
        autoCapitalize="none"
        onChangeText={setEmail}
        value={email}
      />
      
      {isLoading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginVertical: 15 }} />
      ) : (
        <TouchableOpacity style={styles.button} onPress={handleRecovery}>
          <Text style={styles.buttonText}>ENVIAR</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => navigation.goBack()} disabled={isLoading}>
        <Text style={styles.link}>Voltar ao Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const getStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 30,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: 25,
    color: theme.colors.text,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginBottom: 20,
  },
  button: {
    backgroundColor: theme.colors.primary,
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: theme.colors.background,
    fontWeight: 'bold',
    fontSize: 16,
  },
  link: {
    color: theme.colors.primary,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
