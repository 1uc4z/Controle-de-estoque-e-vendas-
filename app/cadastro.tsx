import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useProdutos } from "../context/ProdutosContext";
import { useConfig } from "../context/configContext";

export default function Cadastro() {
  const { adicionarProduto } = useProdutos();
  const { config, themeStyles } = useConfig();   // ✅ pega config
  const categorias = config.categorias;          // ✅ usa config.categorias
  const router = useRouter();

  if (!categorias) {
    return (
      <View style={[styles.container, { backgroundColor: themeStyles.background }]}>
        <Text style={[styles.title, { color: themeStyles.text }]}>
          Crie ao menos uma categoria nas Configurações.
        </Text>
      </View>
    );
  }

  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [categoriaId, setCategoriaId] = useState("");

  const salvar = () => {
    // validações básicas
    if (!nome.trim() || !preco.trim() || !quantidade.trim()) {
      Alert.alert("Erro", "Preencha nome, preço e quantidade.");
      return;
    }

    if (categorias.length === 0) {
      Alert.alert("Erro", "Crie ao menos uma categoria nas Configurações.");
      return;
    }

    if (!categoriaId) {
      Alert.alert("Erro", "Selecione uma categoria.");
      return;
    }

    // converter valores
    const precoNum = parseFloat(preco.replace(",", "."));
    const qtdNum = parseInt(quantidade, 10);

    if (isNaN(precoNum) || isNaN(qtdNum)) {
      Alert.alert("Erro", "Verifique preço e quantidade.");
      return;
    }

    // **IMPORTANTE**: aqui usamos `categoriaId` (nome do campo do Produto)
    adicionarProduto({
      id: Date.now().toString(),   // ← gera um id único
      nome: nome.trim(),
      preco: precoNum,
      quantidade: qtdNum,
      categoriaId,
    });



    // limpar campos
    setNome("");
    setPreco("");
    setQuantidade("");
    setCategoriaId("");
    Alert.alert("Sucesso", "Produto cadastrado.");
  };

  return (
    <View style={[styles.container, { backgroundColor: themeStyles.background }]}>
      <Text style={[styles.title, { color: themeStyles.text }]}>➕ Cadastro de Produtos</Text>

      <TextInput
        placeholder="Nome do produto"
        placeholderTextColor={themeStyles.text}
        value={nome}
        onChangeText={setNome}
        style={[styles.input, { borderColor: themeStyles.button, color: themeStyles.text }]}
      />

      <TextInput
        placeholder="Preço (ex: 12.50)"
        placeholderTextColor={themeStyles.text}
        value={preco}
        onChangeText={setPreco}
        keyboardType="numeric"
        style={[styles.input, { borderColor: themeStyles.button, color: themeStyles.text }]}
      />

      <TextInput
        placeholder="Quantidade"
        placeholderTextColor={themeStyles.text}
        value={quantidade}
        onChangeText={setQuantidade}
        keyboardType="numeric"
        style={[styles.input, { borderColor: themeStyles.button, color: themeStyles.text }]}
      />

      {categorias.length === 0 ? (
        <View style={{ marginVertical: 10 }}>
          <Text style={{ color: themeStyles.text, marginBottom: 8 }}>
            Nenhuma categoria criada. Vá em Configurações para criar categorias.
          </Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: themeStyles.button }]}
            onPress={() => router.push("/configuracoes")}
          >
            <Text style={styles.buttonText}>Ir para Configurações</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.pickerContainer, { borderColor: themeStyles.button }]}>
          <Picker
            selectedValue={categoriaId}
            onValueChange={(value) => setCategoriaId(value)}
            style={{ color: themeStyles.text }}
          >
            <Picker.Item label="Selecione a categoria" value="" />
            {categorias.map((cat) => (
              // **use o id da categoria aqui** (não o nome)
              <Picker.Item key={cat.id} label={cat.nome} value={cat.id} />
            ))}
          </Picker>
        </View>
      )}

      <TouchableOpacity
        style={[styles.button, { backgroundColor: themeStyles.button }]}
        onPress={salvar}
      >
        <Text style={styles.buttonText}>Salvar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  input: {
    borderWidth: 1,
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 10,
    overflow: "hidden",
  },
  button: {
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
