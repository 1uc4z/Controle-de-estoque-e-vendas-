import React, { useMemo, useState } from "react";
import {
  Button,
  Modal,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Produto, useProdutos } from "../context/ProdutosContext";
import { useConfig } from "../context/configContext";

export default function Estoque() {
  const { produtos, excluirProduto, atualizarProduto } = useProdutos();
  const { config, themeStyles } = useConfig();

  // 🔹 Modal de edição
  const [modalVisible, setModalVisible] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState<Produto | null>(null);
  const [indexEditando, setIndexEditando] = useState<number | null>(null);
  const [precoTexto, setPrecoTexto] = useState("");

  const abrirModal = (produto: Produto, index: number) => {
    setProdutoEditando({ ...produto });
    setIndexEditando(index);
    setPrecoTexto(String(produto.preco ?? ""));
    setModalVisible(true);
  };

  const salvarAlteracoes = () => {
    if (produtoEditando && indexEditando !== null) {
      atualizarProduto(indexEditando, {
        ...produtoEditando,
        preco: parseFloat(precoTexto) || 0,
      });
    }
    setModalVisible(false);
    setProdutoEditando(null);
    setIndexEditando(null);
    setPrecoTexto("");
  };

  // 🔹 Agrupar produtos por categoria com índice real
  const sections = useMemo(() => {
    return (config.categorias ?? []).map((categoria) => ({
      title: categoria.nome,
      data: (produtos ?? [])
        .map((p, i) => ({ ...p, _realIndex: i })) // guarda o índice real
        .filter((p) => p.categoriaId === categoria.id),
    }));
  }, [produtos, config.categorias]);

  return (
    <View style={[styles.container, { backgroundColor: themeStyles.background }]}>
      <Text style={[styles.title, { color: themeStyles.text }]}>📦 Estoque</Text>

      {sections.every((s) => s.data.length === 0) ? (
        <Text style={[styles.text, { color: themeStyles.text }]}>
          Nenhum produto cadastrado.
        </Text>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderSectionHeader={({ section: { title } }) => (
            <Text style={[styles.sectionTitle, { color: themeStyles.text }]}>
              📦 {title}
            </Text>
          )}
          renderItem={({ item }) => {
            const categoria = config.categorias.find(
              (c) => c.id === item.categoriaId
            );
            const limite = categoria?.estoqueMinimo ?? config.estoqueMinimoGlobal;
            const emFalta = item.quantidade <= limite;

            return (
              <View
                style={[
                  styles.item,
                  { backgroundColor: emFalta ? "#f8d7da" : themeStyles.card },
                ]}
              >
                <Text
                  style={[
                    styles.text,
                    {
                      color: emFalta ? "#c0392b" : themeStyles.text,
                      fontWeight: emFalta ? "bold" : "normal",
                    },
                  ]}
                >
                  {item.nome} - {item.quantidade} un - R$
                  {(item.preco ?? 0).toFixed(2)}
                </Text>
                <View style={styles.actions}>
                  <Button
                    title="Editar"
                    onPress={() => abrirModal(item, item._realIndex)}
                    color={themeStyles.button}
                  />
                  <Button
                    title="Excluir"
                    color="#e74c3c"
                    onPress={() => excluirProduto(item._realIndex)}
                  />
                </View>
              </View>
            );
          }}
        />
      )}

      {/* 🔹 Modal de edição */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { backgroundColor: themeStyles.card }]}
          >
            <Text style={[styles.modalTitle, { color: themeStyles.text }]}>
              ✏️ Editar Produto
            </Text>

            {produtoEditando && (
              <>
                <Text style={[styles.label, { color: themeStyles.text }]}>
                  Preço:
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: themeStyles.button,
                      color: themeStyles.text,
                      backgroundColor: themeStyles.background,
                    },
                  ]}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={themeStyles.text + "99"}
                  value={precoTexto}
                  onChangeText={setPrecoTexto}
                />

                <Text style={[styles.label, { color: themeStyles.text }]}>
                  Quantidade:
                </Text>
                <View style={styles.qtdContainer}>
                  <TouchableOpacity
                    style={[
                      styles.qtdButton,
                      { backgroundColor: themeStyles.button },
                    ]}
                    onPress={() =>
                      setProdutoEditando({
                        ...produtoEditando,
                        quantidade: Math.max(
                          0,
                          produtoEditando.quantidade - 1
                        ),
                      })
                    }
                  >
                    <Text style={styles.qtdButtonText}>➖</Text>
                  </TouchableOpacity>

                  <Text style={[styles.qtdText, { color: themeStyles.text }]}>
                    {produtoEditando.quantidade}
                  </Text>

                  <TouchableOpacity
                    style={[
                      styles.qtdButton,
                      { backgroundColor: themeStyles.button },
                    ]}
                    onPress={() =>
                      setProdutoEditando({
                        ...produtoEditando,
                        quantidade: produtoEditando.quantidade + 1,
                      })
                    }
                  >
                    <Text style={styles.qtdButtonText}>➕</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.modalActions}>
                  <Button
                    title="Salvar"
                    onPress={salvarAlteracoes}
                    color={themeStyles.button}
                  />
                  <Button
                    title="Cancelar"
                    onPress={() => setModalVisible(false)}
                    color="#95a5a6"
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 5,
  },
  text: { fontSize: 16 },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    padding: 10,
    borderRadius: 8,
  },
  actions: { flexDirection: "row", gap: 8 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  label: { fontSize: 16, marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    marginBottom: 15,
    fontSize: 16,
  },
  qtdContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  qtdButton: {
    padding: 10,
    borderRadius: 8,
    marginHorizontal: 10,
  },
  qtdButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  qtdText: { fontSize: 18, fontWeight: "bold" },
  modalActions: { flexDirection: "row", justifyContent: "space-between" },
});
