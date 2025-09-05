import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
  ScrollView
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { Veiculo } from '../types/interfaces'; // Importando a interface correta

export default function Consulta() {
  const theme = useTheme();
  const styles = getStyles(theme);
  const navigation = useNavigation<any>();

  // --- ESTADOS ---
  const [query, setQuery] = useState('');
  const [resultado, setResultado] = useState<Veiculo | null>(null); // Agora o resultado é um Veiculo completo
  const [isLoading, setIsLoading] = useState(false);
  const [mensagem, setMensagem] = useState('');

  // --- FUNÇÃO DE CONSULTA ---
  const handleConsultar = async () => {
    Keyboard.dismiss();
    setMensagem('');
    setResultado(null);

    if (!query) {
      setMensagem('Por favor, insira um termo para a busca.');
      return;
    }

    setIsLoading(true);

    try {
      const veiculoEncontrado = await api.searchVehicle(query);
      setResultado(veiculoEncontrado);
    } catch (error: any) {
      setResultado(null);
      setMensagem(error.message || 'Veículo não encontrado.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- FUNÇÃO PARA RENDERIZAR UM CAMPO DO RESULTADO ---
  const renderInfoRow = (label: string, value?: string | number | null) => (
    <Text style={styles.resultadoTexto}>
      <Text style={styles.resultadoLabel}>{label}:</Text> {value || 'Não informado'}
    </Text>
  );

  return (
    <ScrollView style={styles.wrapper}>
      <View style={styles.container}>
        <Text style={styles.title}>CONSULTA DE VEÍCULO</Text>
        <TextInput
          style={styles.input}
          placeholder="Insira PLACA, CHASSI ou CONTRATO"
          placeholderTextColor={theme.colors.primary}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="characters"
        />
        
        {isLoading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginVertical: 15 }} />
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleConsultar}>
            <Text style={styles.buttonText}>CONSULTAR</Text>
          </TouchableOpacity>
        )}

        {mensagem && !resultado && (
          <Text style={styles.mensagemErro}>{mensagem}</Text>
        )}

        {/* --- EXIBIÇÃO DO RESULTADO ATUALIZADA --- */}
        {resultado && (
          <View style={styles.resultado}>
            <Text style={styles.resultadoTitulo}>Dados do Veículo</Text>
            {renderInfoRow('Placa', resultado.placa)}
            {renderInfoRow('Chassi', resultado.chassi)}
            {renderInfoRow('Modelo', resultado.modelo)}
            {renderInfoRow('Marca', resultado.marca)}
            {renderInfoRow('Cor', resultado.cor)}
            {renderInfoRow('KM', resultado.km)}
            
            <Text style={styles.resultadoTitulo}>Status e Localização</Text>
            {renderInfoRow('Status', resultado.status_veiculo?.nome)}
            {renderInfoRow('Localização', resultado.localizacao?.nome_localizacao)}
            {renderInfoRow('Fornecedor', resultado.fornecedor?.nome)}
            {renderInfoRow('Tipo', resultado.tipo_veiculo?.nome)}

            <Text style={styles.resultadoTitulo}>Outras Informações</Text>
            {renderInfoRow('Contrato', resultado.contrato)}
            {renderInfoRow('Ocorrência', resultado.ocorrencia)}
            {renderInfoRow('Data de Entrada', new Date(resultado.data_entrada).toLocaleDateString('pt-BR'))}
          </View>
        )}
      </View>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.backButtonText}>VOLTAR</Text>
      </TouchableOpacity>
      <Text style={styles.footer}>Desenvolvido por DPV-Tech</Text>
    </ScrollView>
  );
}

const getStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: theme.colors.background },
  container: { padding: 20, alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: theme.colors.primary, textAlign: 'center', marginBottom: 20 },
  input: { width: '100%', borderWidth: 1, borderColor: theme.colors.primary, borderRadius: 25, paddingVertical: 12, paddingHorizontal: 20, color: theme.colors.text, fontSize: 16, marginBottom: 15 },
  button: { backgroundColor: theme.colors.primary, paddingVertical: 15, borderRadius: 25, alignItems: 'center', marginTop: 10, width: '100%' },
  buttonText: { color: theme.colors.background, fontSize: 16, fontWeight: 'bold' },
  backButton: { marginHorizontal: 20, marginTop: 15, padding: 12, borderRadius: 25, borderWidth: 1, borderColor: theme.colors.primary, alignItems: 'center', width: '90%' },
  backButtonText: { color: theme.colors.primary, fontWeight: 'bold', fontSize: 16 },
  resultado: { width: '100%', marginTop: 20, padding: 20, backgroundColor: theme.colors.card, borderRadius: 10, borderColor: theme.colors.primary, borderWidth: 1 },
  resultadoTitulo: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: theme.colors.primary, marginTop: 15, borderBottomWidth: 1, borderBottomColor: theme.colors.border, paddingBottom: 5 },
  resultadoTexto: { marginBottom: 8, color: theme.colors.text, fontSize: 16, lineHeight: 22 },
  resultadoLabel: { fontWeight: 'bold' },
  mensagemErro: { marginTop: 20, color: theme.colors.error, fontWeight: 'bold', textAlign: 'center' },
  footer: { textAlign: 'center', color: theme.colors.border, fontSize: 12, paddingVertical: 20 },
});
