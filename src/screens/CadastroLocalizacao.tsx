import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { api } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { Localizacao } from '../types/interfaces';

export default function CadastroLocalizacao() {
  const theme = useTheme();
  const styles = getStyles(theme);
  const navigation = useNavigation();

  // --- ESTADOS ---
  const [localizacao, setLocalizacao] = useState<Partial<Localizacao>>({
    armazem: '', rua: '', modulo: '', compartimento: '',
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [tipoMensagem, setTipoMensagem] = useState<'erro' | 'sucesso' | ''>('');

  // --- FUNÇÕES AUXILIARES ---
  const limparCampos = () => {
    setLocalizacao({ armazem: '', rua: '', modulo: '', compartimento: '' });
    setMensagem('');
    setTipoMensagem('');
  };

  const reutilizarLocalizacao = async () => {
    try {
      const salvo = await AsyncStorage.getItem('ultimaLocalizacao');
      if (salvo) {
        setLocalizacao(JSON.parse(salvo));
        Alert.alert('Sucesso', 'Última localização carregada!');
      } else {
        Alert.alert('Aviso', 'Nenhuma localização anterior encontrada.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar a localização.');
    }
  };

  // --- FUNÇÃO PRINCIPAL DE SALVAR ---
  const handleSaveAndPrint = async () => {
    setMensagem('');
    setTipoMensagem('');

    if (!localizacao.armazem || !localizacao.rua || !localizacao.modulo || !localizacao.compartimento) {
      setMensagem('Todos os campos são obrigatórios.');
      setTipoMensagem('erro');
      return;
    }

    setIsLoading(true);

    try {
      const localizacaoSalva = await api.createLocation(localizacao);
      await AsyncStorage.setItem('ultimaLocalizacao', JSON.stringify(localizacao));
      
      const nomeCompleto = localizacaoSalva.nome_localizacao;
      setMensagem(`Localização '${nomeCompleto}' guardada! A gerar QR Code...`);
      setTipoMensagem('sucesso');

      // Geração do QR Code com os dados da localização recém-salva
      const qrData = { id: localizacaoSalva.id, nome_localizacao: nomeCompleto };
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(JSON.stringify(qrData))}&size=300x300`;

      if (Platform.OS === 'web') {
        window.open(qrUrl, '_blank');
      } else {
        const filename = FileSystem.documentDirectory + 'dpvtech-local-qr.png';
        const { uri } = await FileSystem.downloadAsync(qrUrl, filename);
        const { status } = await MediaLibrary.requestPermissionsAsync();

        if (status === 'granted') {
          await MediaLibrary.saveToLibraryAsync(uri);
          Alert.alert('Sucesso', 'QR Code guardado na sua galeria!');
        } else {
          Alert.alert('Erro', 'Permissão negada para guardar imagens.');
        }
      }

    } catch (err: any) {
      setMensagem(err.message || 'Erro ao guardar a localização.');
      setTipoMensagem('erro');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.wrapper} contentContainerStyle={{ paddingBottom: 40, flexGrow: 1, justifyContent: 'center' }}>
        <Text style={styles.title}>Registo de Localização</Text>
        {(Object.keys(localizacao) as Array<keyof typeof localizacao>).map((key) => (
          key !== 'id' && key !== 'nome_localizacao' && key !== 'status' && (
            <TextInput
              key={key}
              style={styles.input}
              placeholder={key.toUpperCase()}
              placeholderTextColor={theme.colors.border}
              value={localizacao[key]}
              onChangeText={(text) => setLocalizacao((prev) => ({ ...prev, [key]: text.toUpperCase() }))}
              autoCapitalize="characters"
            />
          )
        ))}
        <View style={styles.linkContainer}>
          <TouchableOpacity onPress={reutilizarLocalizacao}>
            <Text style={styles.linkText}>Reutilizar última localização</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={limparCampos}>
            <Text style={styles.linkText}>Limpar Campos</Text>
          </TouchableOpacity>
        </View>

        {mensagem !== '' && (
          <Text style={[styles.message, tipoMensagem === 'erro' ? styles.erro : styles.sucesso]}>
            {mensagem}
          </Text>
        )}

        {isLoading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginVertical: 15 }} />
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleSaveAndPrint}>
            <Text style={styles.buttonText}>GUARDAR E IMPRIMIR QR CODE</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} disabled={isLoading}>
          <Text style={styles.backButtonText}>VOLTAR</Text>
        </TouchableOpacity>
        <Text style={styles.footer}>Desenvolvido por DPV-Tech</Text>
    </ScrollView>
  );
}

const getStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: theme.colors.background },
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: theme.colors.primary, textAlign: 'center', marginBottom: 30 },
  input: { width: '100%', borderWidth: 1, borderColor: theme.colors.primary, borderRadius: 25, paddingVertical: 12, paddingHorizontal: 20, color: theme.colors.text, fontSize: 16, marginBottom: 15 },
  linkContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 10, marginBottom: 20 },
  linkText: { color: theme.colors.primary, textDecorationLine: 'underline', fontSize: 14, fontWeight: '500' },
  button: { backgroundColor: theme.colors.primary, paddingVertical: 15, borderRadius: 25, alignItems: 'center', marginTop: 10 },
  buttonText: { color: theme.colors.background, fontWeight: 'bold', fontSize: 16 },
  backButton: { marginTop: 15, padding: 12, borderRadius: 25, borderWidth: 1, borderColor: theme.colors.primary, alignItems: 'center' },
  backButtonText: { color: theme.colors.primary, fontWeight: 'bold', fontSize: 16 },
  footer: { textAlign: 'center', color: theme.colors.border, fontSize: 12, paddingVertical: 10, marginTop: 20 },
  message: { textAlign: 'center', marginBottom: 15, fontWeight: 'bold', fontSize: 14 },
  erro: { color: theme.colors.error },
  sucesso: { color: theme.colors.primary },
});
