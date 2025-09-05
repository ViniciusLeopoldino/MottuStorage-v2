import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { api } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { Movimentacao } from '../types/interfaces'; // 1. Importar a interface correta

export default function Historico() {
  const theme = useTheme();
  const styles = getStyles(theme);
  const navigation = useNavigation<any>();

  // --- ESTADOS ---
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]); // 2. Estado atualizado
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // --- FUNÇÕES DE DADOS ---
  const carregarMovimentacoes = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    try {
      const data = await api.getMovimentacoes(); // 3. Chamar a nova API
      setMovimentacoes(data);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar o histórico de movimentações.');
    } finally {
      if (showLoading) setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Recarrega os dados sempre que a tela entra em foco
  useFocusEffect(useCallback(() => { carregarMovimentacoes(); }, [carregarMovimentacoes]));

  const onRefresh = () => {
    setIsRefreshing(true);
    carregarMovimentacoes(false);
  };

  // --- FUNÇÕES DE AÇÃO ---
  const handleExcluir = (movimentacao: Movimentacao) => {
    const executarExclusao = async () => {
      try {
        await api.deleteMovimentacao(movimentacao.id); // 4. Usar a nova função da API
        Alert.alert('Sucesso', 'Movimentação apagada com sucesso.');
        // Recarregar a lista sem o item apagado
        setMovimentacoes(prev => prev.filter(item => item.id !== movimentacao.id));
      } catch (err) {
        Alert.alert('Erro', `Não foi possível apagar a movimentação.`);
      }
    };

    Alert.alert(
      'Confirmar Exclusão',
      `Deseja realmente apagar o registo de ${movimentacao.tipo_movimento.toLowerCase()} do veículo ${movimentacao.veiculo.placa}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Apagar', style: 'destructive', onPress: executarExclusao },
      ]
    );
  };

  const limparHistorico = () => {
    const executarLimpeza = async () => {
      try {
        await api.clearMovimentacoes(); // 5. Usar a nova função da API
        setMovimentacoes([]);
        Alert.alert('Sucesso', 'Histórico de movimentações apagado com sucesso!');
      } catch (error) {
        Alert.alert('Erro', 'Não foi possível apagar o histórico.');
      }
    };

    Alert.alert(
      'Atenção!',
      'Deseja apagar TODO o histórico de movimentações? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Apagar Tudo', style: 'destructive', onPress: executarLimpeza },
      ]
    );
  };

  // --- FUNÇÃO DE RENDERIZAÇÃO DE ITEM ---
  const renderMovimentacaoItem = (item: Movimentacao) => (
    <View key={item.id} style={styles.item}>
      <Text style={styles.itemTitle}>
        {item.tipo_movimento}: <Text style={styles.itemPlaca}>{item.veiculo.placa}</Text>
      </Text>
      <View style={styles.itemRow}>
        <Text style={styles.itemLabel}>Data:</Text>
        <Text style={styles.itemText}>{new Date(item.data_movimento).toLocaleString('pt-BR')}</Text>
      </View>
      {item.local_antigo && (
        <View style={styles.itemRow}>
          <Text style={styles.itemLabel}>De:</Text>
          <Text style={styles.itemText}>{item.local_antigo.nome_localizacao}</Text>
        </View>
      )}
      {item.local_novo && (
        <View style={styles.itemRow}>
          <Text style={styles.itemLabel}>Para:</Text>
          <Text style={styles.itemText}>{item.local_novo.nome_localizacao}</Text>
        </View>
      )}
      <View style={styles.itemRow}>
        <Text style={styles.itemLabel}>Utilizador:</Text>
        <Text style={styles.itemText}>{item.usuario.nome}</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleExcluir(item)}
      >
        <Text style={styles.deleteText}>EXCLUIR</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>MOVIMENTAÇÕES</Text>
      {isLoading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ flex: 1 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.container}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
        >
          {movimentacoes.length === 0 ? (
            <Text style={styles.empty}>Nenhuma movimentação registada.</Text>
          ) : (
            movimentacoes.map(renderMovimentacaoItem)
          )}
        </ScrollView>
      )}
      <View style={styles.footerButtons}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>VOLTAR</Text>
        </TouchableOpacity>
        {movimentacoes.length > 0 && !isLoading && (
          <TouchableOpacity style={styles.clearButton} onPress={limparHistorico}>
            <Text style={styles.clearButtonText}>LIMPAR HISTÓRICO</Text>
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.footer}>Desenvolvido por DPV-Tech</Text>
    </View>
  );
}

const getStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: theme.colors.background, padding: 20 },
  container: { paddingBottom: 20 },
  title: { color: theme.colors.primary, fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  empty: { color: theme.colors.border, textAlign: 'center', marginTop: 50, fontSize: 16 },
  
  item: { backgroundColor: theme.colors.card, borderRadius: 8, padding: 15, marginBottom: 15, borderColor: theme.colors.border, borderWidth: 1 },
  itemTitle: { color: theme.colors.primary, fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  itemPlaca: { color: theme.colors.text, },
  itemRow: { flexDirection: 'row', marginBottom: 5, alignItems: 'center' },
  itemLabel: { color: theme.colors.text, fontWeight: 'bold', marginRight: 5, fontSize: 14 },
  itemText: { color: theme.colors.text, opacity: 0.9, fontSize: 14, flexShrink: 1 },

  deleteButton: { marginTop: 12, paddingVertical: 8, backgroundColor: theme.colors.error, borderRadius: 6, alignItems: 'center' },
  deleteText: { color: theme.colors.background, fontWeight: 'bold' },
  
  footerButtons: { marginTop: 10 },
  clearButton: { backgroundColor: theme.colors.error, borderRadius: 25, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  clearButtonText: { color: theme.colors.background, fontWeight: 'bold', fontSize: 16 },
  backButton: { padding: 12, borderRadius: 25, borderWidth: 1, borderColor: theme.colors.primary, alignItems: 'center' },
  backButtonText: { color: theme.colors.primary, fontWeight: 'bold', fontSize: 16 },
  
  footer: { color: theme.colors.border, textAlign: 'center', fontSize: 12, paddingTop: 20 },
});
