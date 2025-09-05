import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Home({ navigation }: any) {
  const theme = useTheme();
  const styles = getStyles(theme);
  const { usuario } = useAuth(); 

  const handleLogout = async () => {
    // A função de logout está no AuthContext, mas a chamamos aqui
    const { logout } = require('../context/AuthContext').useAuth();
    await logout();
  };

  if (!usuario) {
    return (
      <View style={styles.wrapper}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={{backgroundColor: theme.colors.background}}>
      <View style={styles.wrapper}>
        <View style={styles.container}>
          <Text style={styles.title}>Olá, {usuario.nome}</Text>
          <Text style={styles.subtitle}>O que deseja fazer hoje?</Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('TipoCadastro')}
          >
            <Text style={styles.buttonText}>NOVO REGISTRO</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Recebimento')}
          >
            <Text style={styles.buttonText}>RECEBIMENTO</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Consulta')}
          >
            <Text style={styles.buttonText}>CONSULTA</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Historico')}
          >
            <Text style={styles.buttonText}>MOVIMENTAÇÕES</Text>
          </TouchableOpacity>

          {/* NOVO BOTÃO DE GERENCIAMENTO */}
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Gerenciamento')}
          >
            <Text style={styles.buttonText}>GERENCIAR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={handleLogout}
          >
            <Text style={styles.backButtonText}>SAIR</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>Desenvolvido por DPV-Tech</Text>
      </View>
    </ScrollView>
  );
}

const getStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
    wrapper: {
        flex: 1,
        backgroundColor: theme.colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 40,
    },
    container: {
        width: '100%',
        alignItems: 'center',
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: theme.colors.primary,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: theme.colors.text,
        textAlign: 'center',
        marginBottom: 30,
        marginTop: 5,
    },
    button: {
        backgroundColor: theme.colors.primary,
        paddingVertical: 15,
        borderRadius: 25,
        alignItems: 'center',
        marginTop: 10,
        width: '100%',
    },
    buttonText: {
        color: theme.colors.background,
        fontSize: 16,
        fontWeight: 'bold',
    },
    backButton: {
        marginTop: 15,
        padding: 12,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: theme.colors.primary,
        alignItems: 'center',
        width: '100%',
    },
    backButtonText: {
        color: theme.colors.primary,
        fontWeight: 'bold',
        fontSize: 16,
    },
    footer: {
        marginTop: 20,
        textAlign: 'center',
        color: theme.colors.border,
        fontSize: 12,
        width: '100%',
    },
});
