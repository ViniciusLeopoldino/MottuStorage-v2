import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { api } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { Veiculo, Fornecedor, TipoVeiculo, StatusVeiculo } from '../types/interfaces';

export default function CadastroVeiculo() {
  const theme = useTheme();
  const styles = getStyles(theme);
  const navigation = useNavigation();

  // --- ESTADOS DO COMPONENTE ---
  const [veiculo, setVeiculo] = useState<Partial<Veiculo>>({
    placa: '', chassi: '', modelo: '', marca: '', cor: '', km: 0, contrato: '', ocorrencia: ''
  });
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [tiposVeiculo, setTiposVeiculo] = useState<TipoVeiculo[]>([]);
  const [statusVeiculo, setStatusVeiculo] = useState<StatusVeiculo[]>([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [mensagem, setMensagem] = useState('');
  const [tipoMensagem, setTipoMensagem] = useState<'erro' | 'sucesso' | ''>('');

  // --- EFEITO PARA CARREGAR DADOS DOS PICKERS (DROPDOWNS) ---
  useEffect(() => {
    const carregarDadosDeSuporte = async () => {
      try {
        const [fornecedoresData, tiposData, statusData] = await Promise.all([
          api.getFornecedores(),
          api.getTiposVeiculo(),
          api.getStatusVeiculo()
        ]);
        setFornecedores(fornecedoresData);
        setTiposVeiculo(tiposData);
        setStatusVeiculo(statusData);
      } catch (error) {
        Alert.alert('Erro', 'Não foi possível carregar os dados de suporte para o cadastro.');
      } finally {
        setIsDataLoading(false);
      }
    };
    carregarDadosDeSuporte();
  }, []);

  // --- FUNÇÕES AUXILIARES ---
  const limparCampos = () => {
    setVeiculo({ placa: '', chassi: '', modelo: '', marca: '', cor: '', km: 0, contrato: '', ocorrencia: '' });
    setMensagem('');
    setTipoMensagem('');
  };

  const reutilizarCadastro = async () => {
    try {
      const salvo = await AsyncStorage.getItem('ultimoCadastroVeiculo');
      if (salvo) {
        setVeiculo(JSON.parse(salvo));
        Alert.alert('Sucesso', 'Último registo local carregado!');
      } else {
        Alert.alert('Aviso', 'Nenhum registo anterior encontrado.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar o registo.');
    }
  };

  // --- FUNÇÃO PRINCIPAL DE SALVAR ---
  const handleSaveAndPrint = async () => {
    setMensagem('');
    setTipoMensagem('');

    if (!veiculo.placa || !veiculo.chassi) {
      setMensagem('Placa e Chassi são obrigatórios.');
      setTipoMensagem('erro');
      return;
    }

    setIsLoading(true);

    try {
      // Garantir que KM seja um número
      const dadosVeiculo = { ...veiculo, km: Number(veiculo.km || 0) };

      const veiculoSalvo = await api.createVehicle(dadosVeiculo);
      await AsyncStorage.setItem('ultimoCadastroVeiculo', JSON.stringify(veiculo));
      setMensagem('Veículo registado com sucesso! A gerar QR Code...');
      setTipoMensagem('sucesso');

      // Geração do QR Code com os dados do veículo recém-salvo
      const qrData = { id: veiculoSalvo.id, placa: veiculoSalvo.placa, chassi: veiculoSalvo.chassi };
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(JSON.stringify(qrData))}&size=300x300`;

      if (Platform.OS === 'web') {
        window.open(qrUrl, '_blank');
      } else {
        const filename = FileSystem.documentDirectory + 'dpvtech-qr.png';
        const { uri } = await FileSystem.downloadAsync(qrUrl, filename);
        const { status } = await MediaLibrary.requestPermissionsAsync();

        if (status === 'granted') {
          await MediaLibrary.saveToLibraryAsync(uri);
          Alert.alert('Sucesso', 'QR Code guardado na sua galeria!');
        } else {
          Alert.alert('Erro', 'Permissão negada para guardar imagens.');
        }
      }
    } catch (error: any) {
      setMensagem(error.message || 'Falha ao registar o veículo.');
      setTipoMensagem('erro');
    } finally {
      setIsLoading(false);
    }
  };

  // --- RENDERIZAÇÃO ---
  if (isDataLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>A carregar dados...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.wrapper} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Registo de Veículos</Text>
      
      {/* --- CAMPOS DE TEXTO --- */}
      <TextInput style={styles.input} placeholder="PLACA*" value={veiculo.placa} onChangeText={(t) => setVeiculo(v => ({...v, placa: t.toUpperCase()}))} autoCapitalize="characters"/>
      <TextInput style={styles.input} placeholder="CHASSI*" value={veiculo.chassi} onChangeText={(t) => setVeiculo(v => ({...v, chassi: t.toUpperCase()}))} autoCapitalize="characters"/>
      <TextInput style={styles.input} placeholder="MODELO" value={veiculo.modelo} onChangeText={(t) => setVeiculo(v => ({...v, modelo: t}))} />
      <TextInput style={styles.input} placeholder="MARCA" value={veiculo.marca} onChangeText={(t) => setVeiculo(v => ({...v, marca: t}))} />
      <TextInput style={styles.input} placeholder="COR" value={veiculo.cor} onChangeText={(t) => setVeiculo(v => ({...v, cor: t}))} />
      <TextInput style={styles.input} placeholder="KM" value={String(veiculo.km)} onChangeText={(t) => setVeiculo(v => ({...v, km: Number(t.replace(/[^0-9]/g, ''))}))} keyboardType="numeric"/>
      <TextInput style={styles.input} placeholder="CONTRATO" value={veiculo.contrato} onChangeText={(t) => setVeiculo(v => ({...v, contrato: t}))} />
      <TextInput style={styles.input} placeholder="OCORRÊNCIA" value={veiculo.ocorrencia} onChangeText={(t) => setVeiculo(v => ({...v, ocorrencia: t}))} multiline />

      {/* --- PICKERS (DROPDOWNS) --- */}
      <View style={styles.pickerContainer}>
        <Picker selectedValue={veiculo.id_fornecedor} onValueChange={(val) => setVeiculo(v => ({...v, id_fornecedor: val}))}>
          <Picker.Item label="Selecione o Fornecedor..." value={undefined} />
          {fornecedores.map(f => <Picker.Item key={f.id} label={f.nome} value={f.id} />)}
        </Picker>
      </View>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={veiculo.id_tipo_veiculo} onValueChange={(val) => setVeiculo(v => ({...v, id_tipo_veiculo: val}))}>
          <Picker.Item label="Selecione o Tipo de Veículo..." value={undefined} />
          {tiposVeiculo.map(t => <Picker.Item key={t.id} label={t.nome} value={t.id} />)}
        </Picker>
      </View>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={veiculo.id_status} onValueChange={(val) => setVeiculo(v => ({...v, id_status: val}))}>
          <Picker.Item label="Selecione o Status..." value={undefined} />
          {statusVeiculo.map(s => <Picker.Item key={s.id} label={s.nome} value={s.id} />)}
        </Picker>
      </View>

      {/* --- BOTÕES E MENSAGENS --- */}
      <View style={styles.linkContainer}>
        <TouchableOpacity onPress={reutilizarCadastro}><Text style={styles.linkText}>Reutilizar último registo</Text></TouchableOpacity>
        <TouchableOpacity onPress={limparCampos}><Text style={styles.linkText}>Limpar Campos</Text></TouchableOpacity>
      </View>

      {mensagem !== '' && <Text style={[styles.message, tipoMensagem === 'erro' ? styles.erro : styles.sucesso]}>{mensagem}</Text>}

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

// --- ESTILOS ---
const getStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: theme.colors.background },
  container: { padding: 20, paddingBottom: 40 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background },
  loadingText: { marginTop: 10, color: theme.colors.text },
  title: { fontSize: 24, fontWeight: 'bold', color: theme.colors.primary, textAlign: 'center', marginBottom: 20 },
  input: { width: '100%', borderWidth: 1, borderColor: theme.colors.primary, borderRadius: 25, paddingVertical: 12, paddingHorizontal: 20, color: theme.colors.text, fontSize: 16, marginBottom: 15 },
  pickerContainer: { width: '100%', borderWidth: 1, borderColor: theme.colors.primary, borderRadius: 25, marginBottom: 15, justifyContent: 'center' },
  linkContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 10, marginBottom: 20 },
  linkText: { color: theme.colors.primary, textDecorationLine: 'underline', fontSize: 14, fontWeight: '500' },
  button: { backgroundColor: theme.colors.primary, paddingVertical: 15, borderRadius: 25, alignItems: 'center', marginTop: 10, width: '100%' },
  buttonText: { color: theme.colors.background, fontWeight: 'bold', fontSize: 16 },
  backButton: { marginTop: 15, padding: 12, borderRadius: 25, borderWidth: 1, borderColor: theme.colors.primary, alignItems: 'center', width: '100%' },
  backButtonText: { color: theme.colors.primary, fontWeight: 'bold', fontSize: 16 },
  footer: { textAlign: 'center', color: theme.colors.border, fontSize: 12, paddingVertical: 20 },
  message: { textAlign: 'center', marginBottom: 15, fontWeight: 'bold', fontSize: 14 },
  erro: { color: theme.colors.error },
  sucesso: { color: theme.colors.primary },
});
