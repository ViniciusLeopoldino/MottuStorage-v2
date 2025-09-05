import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { api } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { Fornecedor } from '../types/interfaces';

export default function CadastroFornecedores() {
  const theme = useTheme();
  const styles = getStyles(theme);
  const navigation = useNavigation();

  // Estados da lista
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Estados do Modal/Formulário
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentFornecedor, setCurrentFornecedor] = useState<Partial<Fornecedor> | null>(null);

  const carregarFornecedores = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getFornecedores();
      setFornecedores(data);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os fornecedores.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(carregarFornecedores);

  const handleOpenModal = (fornecedor?: Fornecedor) => {
    if (fornecedor) {
      setCurrentFornecedor(fornecedor);
      setIsEditing(true);
    } else {
      setCurrentFornecedor({ nome: '', cnpj: '', endereco: '', contato_nome: '', contato_telefone: '' });
      setIsEditing(false);
    }
    setModalVisible(true);
  };
  
  const handleSave = async () => {
    if (!currentFornecedor?.nome) {
      Alert.alert('Atenção', 'O nome do fornecedor é obrigatório.');
      return;
    }

    try {
      if (isEditing && currentFornecedor.id) {
        await api.updateFornecedor(currentFornecedor.id, currentFornecedor as Fornecedor);
      } else {
        await api.createFornecedor(currentFornecedor as Fornecedor);
      }
      setModalVisible(false);
      carregarFornecedores(); // Recarrega a lista
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar o fornecedor.');
    }
  };
  
  const handleDelete = (id: number) => {
     Alert.alert(
      'Confirmar Exclusão',
      'Deseja realmente apagar este fornecedor?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Apagar', style: 'destructive', onPress: async () => {
            try {
              await api.deleteFornecedor(id);
              carregarFornecedores();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível apagar o fornecedor. Verifique se ele não está associado a um veículo.');
            }
        }},
      ]
    );
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>GERENCIAR FORNECEDORES</Text>
      {isLoading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} />
      ) : (
        <ScrollView>
          {fornecedores.map((item) => (
            <View key={item.id} style={styles.itemContainer}>
              <View style={styles.itemTextContainer}>
                <Text style={styles.itemTitle}>{item.nome}</Text>
                <Text style={styles.itemSubtitle}>{item.cnpj || 'CNPJ não informado'}</Text>
              </View>
              <View style={styles.itemActions}>
                <TouchableOpacity onPress={() => handleOpenModal(item)} style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>EDITAR</Text>
                </TouchableOpacity>
                 <TouchableOpacity onPress={() => handleDelete(item.id)} style={[styles.actionButton, styles.deleteButton]}>
                  <Text style={styles.actionButtonText}>EXCLUIR</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Botão Flutuante para Adicionar Novo */}
      <TouchableOpacity style={styles.fab} onPress={() => handleOpenModal()}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Modal de Edição/Criação */}
      {currentFornecedor && (
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>{isEditing ? 'Editar Fornecedor' : 'Novo Fornecedor'}</Text>
              <TextInput
                style={styles.input}
                placeholder="Nome"
                value={currentFornecedor.nome}
                onChangeText={(text) => setCurrentFornecedor(f => ({...f, nome: text}))}
              />
              <TextInput
                style={styles.input}
                placeholder="CNPJ"
                value={currentFornecedor.cnpj}
                onChangeText={(text) => setCurrentFornecedor(f => ({...f, cnpj: text}))}
              />
              <TextInput
                style={styles.input}
                placeholder="Endereço"
                value={currentFornecedor.endereco}
                onChangeText={(text) => setCurrentFornecedor(f => ({...f, endereco: text}))}
              />
              <TextInput
                style={styles.input}
                placeholder="Nome do Contato"
                value={currentFornecedor.contato_nome}
                onChangeText={(text) => setCurrentFornecedor(f => ({...f, contato_nome: text}))}
              />
               <TextInput
                style={styles.input}
                placeholder="Telefone do Contato"
                value={currentFornecedor.contato_telefone}
                onChangeText={(text) => setCurrentFornecedor(f => ({...f, contato_telefone: text}))}
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => setModalVisible(false)}>
                  <Text style={styles.buttonText}>CANCELAR</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.button} onPress={handleSave}>
                  <Text style={styles.buttonText}>SALVAR</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
       <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>VOLTAR</Text>
        </TouchableOpacity>
    </View>
  );
}

const getStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: theme.colors.background, padding: 20 },
    title: { color: theme.colors.primary, fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    itemContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme.colors.card, padding: 15, borderRadius: 8, marginBottom: 10 },
    itemTextContainer: { flex: 1 },
    itemTitle: { color: theme.colors.text, fontSize: 16, fontWeight: 'bold' },
    itemSubtitle: { color: theme.colors.text, opacity: 0.7, fontSize: 14 },
    itemActions: { flexDirection: 'row' },
    actionButton: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 5, backgroundColor: theme.colors.primary, marginLeft: 10 },
    deleteButton: { backgroundColor: theme.colors.error },
    actionButtonText: { color: theme.colors.background, fontWeight: 'bold', fontSize: 12 },
    fab: { position: 'absolute', bottom: 80, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 5 },
    fabText: { color: theme.colors.background, fontSize: 30, lineHeight: 30 },
    modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalContent: { width: '90%', backgroundColor: theme.colors.background, padding: 20, borderRadius: 10 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', color: theme.colors.primary, marginBottom: 20, textAlign: 'center' },
    input: { width: '100%', borderWidth: 1, borderColor: theme.colors.primary, borderRadius: 10, padding: 10, marginBottom: 15, color: theme.colors.text },
    modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
    button: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', backgroundColor: theme.colors.primary, marginHorizontal: 5 },
    cancelButton: { backgroundColor: theme.colors.border },
    buttonText: { color: theme.colors.background, fontWeight: 'bold' },
    backButton: { marginTop: 15, padding: 12, borderRadius: 25, borderWidth: 1, borderColor: theme.colors.primary, alignItems: 'center' },
    backButtonText: { color: theme.colors.primary, fontWeight: 'bold' },
});
