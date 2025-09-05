import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  TextInput,
  ScrollView 
} from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { api } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext'; // 1. Importar o hook de autenticação
import { Veiculo, Localizacao } from '../types/interfaces'; // 2. Importar interfaces centrais

type RootStackParamList = { Home: undefined };

const Recebimento: React.FC = () => {
  const theme = useTheme();
  const styles = getStyles(theme);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { usuario } = useAuth(); // 3. Obter o usuário logado

  // --- ESTADOS ---
  const [permission, requestPermission] = BarCodeScanner.usePermissions();
  const [isScanning, setIsScanning] = useState<'none' | 'veiculo' | 'local'>('none');
  const [veiculoEncontrado, setVeiculoEncontrado] = useState<Veiculo | null>(null);
  const [localizacaoEncontrada, setLocalizacaoEncontrada] = useState<Localizacao | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mensagem, setMensagem] = useState<string>('');

  // Estados para a versão Web
  const [webInputVeiculo, setWebInputVeiculo] = useState('');
  const [webInputLocal, setWebInputLocal] = useState('');


  useEffect(() => {
    if (Platform.OS !== 'web' && !permission) {
      requestPermission();
    }
  }, [permission]);

  // --- LÓGICA DE SCAN ---
  const handleBarCodeScanned = ({ data }: { data: string }) => {
    setIsScanning('none');
    try {
      const parsedData = JSON.parse(data);
      if (isScanning === 'veiculo' && parsedData.id && parsedData.placa) {
        setVeiculoEncontrado(parsedData);
        setMensagem(`Veículo ${parsedData.placa} identificado!`);
      } else if (isScanning === 'local' && parsedData.id && parsedData.nome_localizacao) {
        setLocalizacaoEncontrada(parsedData);
        setMensagem(`Local ${parsedData.nome_localizacao} identificado!`);
      } else {
        Alert.alert('Erro', 'QR Code inválido ou não corresponde ao tipo esperado.');
      }
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível ler o QR Code. O formato é inválido.');
    }
  };

  // --- LÓGICA DE BUSCA (WEB) ---
  const handleWebSearch = async (type: 'veiculo' | 'local') => {
    setIsLoading(true);
    setMensagem('');
    try {
      if (type === 'veiculo') {
        if (!webInputVeiculo) throw new Error('Preencha o campo do veículo.');
        const result = await api.searchVehicle(webInputVeiculo); 
        setVeiculoEncontrado(result);
        setMensagem(`Veículo ${result.placa} encontrado!`);
      } else {
        if (!webInputLocal) throw new Error('Preencha o campo da localização.');
        const result = await api.searchLocation(webInputLocal);
        setLocalizacaoEncontrada(result);
        setMensagem(`Localização ${result.nome_localizacao} encontrada!`);
      }
    } catch (error: any) {
      setMensagem(error.message || (type === 'veiculo' ? 'Veículo não encontrado.' : 'Localização não encontrada.'));
    } finally {
      setIsLoading(false);
    }
  };
  
  // --- FUNÇÃO PRINCIPAL: ARMAZENAR (CRIAR MOVIMENTAÇÃO) ---
  const handleArmazenar = async () => {
    if (!veiculoEncontrado || !localizacaoEncontrada) {
        Alert.alert('Atenção', 'É necessário identificar um veículo e uma localização primeiro.');
        return;
    }
    if(!usuario) {
        Alert.alert('Erro', 'Usuário não autenticado. Por favor, faça login novamente.');
        return;
    }

    setIsLoading(true);
    setMensagem('');
    try {
      const novaMovimentacao = {
        id_veiculo: veiculoEncontrado.id,
        id_local_novo: localizacaoEncontrada.id,
        id_usuario: usuario.id,
        tipo_movimento: 'ENTRADA' as const
      };

      await api.createMovimentacao(novaMovimentacao);
      Alert.alert('Sucesso', `Veículo ${veiculoEncontrado.placa} recebido com sucesso no local ${localizacaoEncontrada.nome_localizacao}!`);
      
      // Limpar campos para o próximo recebimento
      setVeiculoEncontrado(null);
      setLocalizacaoEncontrada(null);
      setWebInputVeiculo('');
      setWebInputLocal('');

    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Não foi possível registar a movimentação.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- RENDERIZAÇÃO ---
  if (Platform.OS !== 'web' && isScanning !== 'none') {
    if (!permission?.granted) return <View style={styles.wrapper}><Text style={styles.message}>Sem acesso à câmara</Text></View>;
    return (
      <View style={styles.scannerContainer}>
        <BarCodeScanner onBarCodeScanned={handleBarCodeScanned} style={StyleSheet.absoluteFillObject} />
        <TouchableOpacity style={styles.cancelButton} onPress={() => setIsScanning('none')}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.wrapper}>
      <View style={styles.container}>
        <Text style={styles.title}>RECEBIMENTO DE VEÍCULO</Text>

        {Platform.OS === 'web' ? (
          <>
            <Text style={styles.label}>{veiculoEncontrado ? `Veículo: ${veiculoEncontrado.placa}` : '1. IDENTIFICAR VEÍCULO'}</Text>
            <TextInput style={styles.input} placeholder='Insira Placa, Chassi ou Contrato' value={webInputVeiculo} onChangeText={setWebInputVeiculo} autoCapitalize="characters" />
            <TouchableOpacity style={styles.button} onPress={() => handleWebSearch('veiculo')} disabled={isLoading}>
              <Text style={styles.buttonText}>Procurar Veículo</Text>
            </TouchableOpacity>

            <Text style={styles.label}>{localizacaoEncontrada ? `Local: ${localizacaoEncontrada.nome_localizacao}` : '2. IDENTIFICAR LOCALIZAÇÃO'}</Text>
            <TextInput style={styles.input} placeholder='Insira o Nome da Localização' value={webInputLocal} onChangeText={setWebInputLocal} autoCapitalize="characters" />
            <TouchableOpacity style={styles.button} onPress={() => handleWebSearch('local')} disabled={isLoading}>
              <Text style={styles.buttonText}>Procurar Localização</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity style={styles.button} onPress={() => setIsScanning('veiculo')}>
              <Text style={styles.buttonText}>{veiculoEncontrado ? `Veículo: ${veiculoEncontrado.placa}` : '1. LER QR CODE DO VEÍCULO'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => setIsScanning('local')}>
              <Text style={styles.buttonText}>{localizacaoEncontrada ? `Local: ${localizacaoEncontrada.nome_localizacao}` : '2. LER QR CODE DO LOCAL'}</Text>
            </TouchableOpacity>
          </>
        )}
        
        {!!mensagem && <Text style={styles.message}>{mensagem}</Text>}
        {isLoading && <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginVertical: 14 }} />}
        
        {veiculoEncontrado && localizacaoEncontrada && !isLoading && (
          <TouchableOpacity style={styles.storeButton} onPress={handleArmazenar}>
            <Text style={styles.storeButtonText}>3. CONFIRMAR RECEBIMENTO</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.backButtonText}>VOLTAR</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.footer}>Desenvolvido por DPV-Tech</Text>
    </ScrollView>
  );
};

// --- ESTILOS ---
const getStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
    wrapper: { flexGrow: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 30, paddingTop: 50 },
    container: { width: '100%', alignItems: 'center' },
    scannerContainer: { flex: 1, backgroundColor: '#000' },
    title: { fontSize: 24, fontWeight: 'bold', color: theme.colors.primary, textAlign: 'center', marginBottom: 20 },
    label: { color: theme.colors.text, alignSelf: 'flex-start', marginLeft: 15, marginTop: 20, marginBottom: 5, fontSize: 16, fontWeight: 'bold' },
    input: { width: '100%', borderWidth: 1, borderColor: theme.colors.primary, borderRadius: 25, paddingVertical: 12, paddingHorizontal: 20, color: theme.colors.text, fontSize: 16, marginBottom: 10 },
    button: { backgroundColor: theme.colors.primary, paddingVertical: 15, borderRadius: 25, alignItems: 'center', marginTop: 10, width: '100%' },
    buttonText: { color: theme.colors.background, fontSize: 16, fontWeight: 'bold' },
    backButton: { marginTop: 20, padding: 12, borderRadius: 25, borderWidth: 1, borderColor: theme.colors.primary, alignItems: 'center', width: '100%' },
    backButtonText: { color: theme.colors.primary, fontWeight: 'bold', fontSize: 16 },
    storeButton: { width: '100%', backgroundColor: '#00aaff', borderRadius: 25, paddingVertical: 14, alignItems: 'center', marginTop: 20 },
    storeButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    message: { color: theme.colors.text, marginTop: 20, textAlign: 'center', fontWeight: 'bold' },
    cancelButton: { position: 'absolute', top: 40, left: 20, backgroundColor: '#000000aa', padding: 10, borderRadius: 8 },
    cancelText: { color: '#fff' },
    footer: { textAlign: 'center', color: theme.colors.border, fontSize: 12, width: '100%', marginTop: 20 },
});

export default Recebimento;
