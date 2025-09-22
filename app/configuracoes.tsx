import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useConfig } from "../context/configContext";

export default function Configuracoes() {
  const {
    config,
    themeStyles,
    setTheme,
    setBackgroundColor,
    setButtonColor,
    setLogoUri,
    addCategoria,
    removeCategoria,
    updateCategoria, // 🔹 precisa estar implementado no context
  } = useConfig();

  const [logoModalVisible, setLogoModalVisible] = useState(false);
  const [nomeCategoria, setNomeCategoria] = useState("");
  const [estoqueMinimo, setEstoqueMinimo] = useState("");

  // 🔹 Modal de edição de categoria
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [categoriaEditando, setCategoriaEditando] = useState<any>(null);
  const [editNome, setEditNome] = useState("");
  const [editEstoqueMinimo, setEditEstoqueMinimo] = useState("");

  const abrirModalEdicao = (categoria: any) => {
    setCategoriaEditando(categoria);
    setEditNome(categoria.nome);
    setEditEstoqueMinimo(String(categoria.estoqueMinimo));
    setEditModalVisible(true);
  };

  const salvarEdicao = () => {
    if (categoriaEditando) {
      updateCategoria(categoriaEditando.id, editNome, parseInt(editEstoqueMinimo) || 0);
    }
    setEditModalVisible(false);
    setCategoriaEditando(null);
  };

  // 🔹 Selecionar logo da galeria
  const escolherLogo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setLogoUri(result.assets[0].uri);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: themeStyles.background }]}>
      <Text style={[styles.title, { color: themeStyles.text }]}>⚙️ Configurações</Text>

      {/* Tema */}
      <Text style={[styles.label, { color: themeStyles.text }]}>🌗 Tema:</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: config.theme === "light" ? themeStyles.button : "#ccc" },
          ]}
          onPress={() => setTheme("light")}
        >
          <Text style={{ color: themeStyles.buttonText }}>Claro</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: config.theme === "dark" ? themeStyles.button : "#ccc" },
          ]}
          onPress={() => setTheme("dark")}
        >
          <Text style={{ color: themeStyles.buttonText }}>Escuro</Text>
        </TouchableOpacity>
      </View>

      {/* Cor de Fundo */}
      <Text style={[styles.label, { color: themeStyles.text }]}>🎨 Cor de Fundo:</Text>
      <View style={styles.colorGrid}>
        {["#ffffff","#f5f5f5","#121212","#f8c291","#82ccdd","#b8e994","#6a89cc","#e55039"].map(
          (color) => (
            <TouchableOpacity
              key={color}
              onPress={() => setBackgroundColor(color)}
              style={[
                styles.colorOption,
                {
                  backgroundColor: color,
                  borderWidth: config.backgroundColor === color ? 3 : 1,
                },
              ]}
            />
          )
        )}
      </View>

      {/* Cor dos Botões */}
      <Text style={[styles.label, { color: themeStyles.text }]}>🔘 Cor dos Botões:</Text>
      <View style={styles.colorGrid}>
        {["#27ae60","#3498db","#e74c3c","#f39c12","#9b59b6","#2c3e50","#16a085"].map(
          (color) => (
            <TouchableOpacity
              key={color}
              onPress={() => setButtonColor(color)}
              style={[
                styles.colorOption,
                {
                  backgroundColor: color,
                  borderWidth: config.buttonColor === color ? 3 : 1,
                },
              ]}
            />
          )
        )}
      </View>

      {/* Logo */}
      <Text style={[styles.label, { color: themeStyles.text }]}>🖼️ Logo:</Text>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: themeStyles.button, marginBottom: 10 }]}
        onPress={escolherLogo}
      >
        <Text style={{ color: themeStyles.buttonText }}>Selecionar da Galeria</Text>
      </TouchableOpacity>

      {/* Preview e remover logo */}
      {config.logoUri && (
        <>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#e74c3c", marginBottom: 10 }]}
            onPress={() => setLogoUri(null)}
          >
            <Text style={{ color: "#fff" }}>Remover Logo</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setLogoModalVisible(true)}>
            <Image source={{ uri: config.logoUri }} style={styles.logoPreview} resizeMode="contain" />
          </TouchableOpacity>
        </>
      )}

      {/* Categorias */}
      <Text style={[styles.label, { color: themeStyles.text }]}>📂 Categorias:</Text>
      <View style={{ flexDirection: "row", marginTop: 10 }}>
        <TextInput
          placeholder="Nome"
          value={nomeCategoria}
          onChangeText={setNomeCategoria}
          style={[styles.input, { flex: 1, backgroundColor: "#fff" }]}
        />
        <TextInput
          placeholder="Est. mín."
          value={estoqueMinimo}
          onChangeText={setEstoqueMinimo}
          keyboardType="numeric"
          style={[styles.input, { width: 80, marginLeft: 10, backgroundColor: "#fff" }]}
        />
      </View>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: themeStyles.button, marginTop: 10 }]}
        onPress={() => {
          if (nomeCategoria.trim() && estoqueMinimo) {
            addCategoria(nomeCategoria, parseInt(estoqueMinimo));
            setNomeCategoria("");
            setEstoqueMinimo("");
          }
        }}
      >
        <Text style={{ color: themeStyles.buttonText }}>➕ Adicionar Categoria</Text>
      </TouchableOpacity>

      <FlatList
        data={config.categorias}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => abrirModalEdicao(item)}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              padding: 10,
              backgroundColor: "#eee",
              borderRadius: 8,
              marginTop: 5,
            }}
          >
            <Text style={{ color: themeStyles.text }}>
              {item.nome} (min: {item.estoqueMinimo})
            </Text>
            <TouchableOpacity onPress={() => removeCategoria(item.id)}>
              <Text style={{ color: "red" }}>Excluir</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      {/* Modal da logo */}
      <Modal visible={logoModalVisible} transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {config.logoUri && (
              <Image source={{ uri: config.logoUri }} style={{ width: 200, height: 200 }} resizeMode="contain" />
            )}
            <TouchableOpacity
              style={[styles.button, { backgroundColor: themeStyles.button, marginTop: 20 }]}
              onPress={() => setLogoModalVisible(false)}
            >
              <Text style={{ color: themeStyles.buttonText }}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal edição categoria */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { width: "90%" }]}>
            <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>✏️ Editar Categoria</Text>
            <TextInput
              value={editNome}
              onChangeText={setEditNome}
              style={[styles.input, { backgroundColor: "#fff", marginBottom: 10, width: "100%" }]}
            />
            <TextInput
              value={editEstoqueMinimo}
              onChangeText={setEditEstoqueMinimo}
              keyboardType="numeric"
              style={[styles.input, { backgroundColor: "#fff", marginBottom: 20, width: "100%" }]}
            />

            <View style={{ flexDirection: "row", justifyContent: "space-between", width: "100%" }}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: themeStyles.button }]}
                onPress={salvarEdicao}
              >
                <Text style={{ color: themeStyles.buttonText }}>Salvar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: "#e74c3c" }]}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={{ color: "#fff" }}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  label: { fontSize: 16, fontWeight: "bold", marginTop: 20 },
  row: { flexDirection: "row", gap: 10, marginTop: 10 },
  button: { paddingVertical: 10, paddingHorizontal: 15, borderRadius: 8, marginRight: 10 },
  colorGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
  colorOption: { width: 50, height: 50, borderRadius: 25, margin: 8, borderColor: "#333" },
  logoPreview: { width: 100, height: 100, marginTop: 10, borderRadius: 10 },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.7)" },
  modalContent: { backgroundColor: "#fff", padding: 20, borderRadius: 12, alignItems: "center" },
  input: { borderWidth: 1, padding: 8, borderRadius: 6 },
});
