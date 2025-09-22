import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { useConfig } from "./configContext"; // 🔹 integração com categorias

// ---------------- TIPAGENS ----------------
export interface Produto {
  id: string;
  nome: string;
  preco: number;
  quantidade: number;
  categoriaId: string; // 🔹 obrigatório
}

export interface ItemCarrinho {
  index: number;
  quantidade: number;
}

export interface Venda {
  itens: { nome: string; preco: number; quantidade: number }[];
  total: number;
  data: string;
}

export type AnaliseMensal = {
  [mesAno: string]: { [produto: string]: number };
};

interface ProdutosContextData {
  produtos: Produto[];
  carrinho: ItemCarrinho[];
  vendas: Venda[];
  analises: AnaliseMensal;
  adicionarProduto: (p: Produto) => void;
  excluirProduto: (index: number) => void;
  atualizarProduto: (index: number, produtoAtualizado: Produto) => void;
  adicionarAoCarrinho: (index: number, qtd: number) => void;
  removerDoCarrinho: (index: number) => void;
  finalizarCompra: () => void;
  excluirVenda: (index: number) => void;
  estoqueCritico: (produto: Produto) => boolean;
}

// ---------------- CONTEXTO ----------------
const ProdutosContext = createContext<ProdutosContextData>(
  {} as ProdutosContextData
);

// 🔹 Helper seguro para JSON.parse
const safeParse = <T,>(data: string | null, fallback: T): T => {
  try {
    return data ? JSON.parse(data) : fallback;
  } catch (e) {
    console.warn("⚠️ Dados corrompidos no AsyncStorage:", e);
    return fallback;
  }
};

// ---------------- PROVIDER ----------------
export function ProdutosProvider({ children }: { children: React.ReactNode }) {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [analises, setAnalises] = useState<AnaliseMensal>({});

  const { categorias, estoqueMinimoGlobal } = useConfig();

  // 🔹 Carregar dados ao iniciar
  useEffect(() => {
    (async () => {
      try {
        const savedProdutos = safeParse<Produto[]>(
          await AsyncStorage.getItem("produtos"),
          []
        );
        const savedVendas = safeParse<Venda[]>(
          await AsyncStorage.getItem("vendas"),
          []
        );
        const savedAnalises = safeParse<AnaliseMensal>(
          await AsyncStorage.getItem("analises"),
          {}
        );

        // 🔹 Corrige produtos antigos sem categoria
        const corrigidos = savedProdutos.map((p, i) => ({
          id: p.id ?? String(i),
          nome: p.nome ?? "Sem nome",
          preco: typeof p.preco === "number" ? p.preco : 0,
          quantidade: typeof p.quantidade === "number" ? p.quantidade : 0,
          categoriaId:
            categorias.find((c) => c.id === p.categoriaId)?.id || "sem-categoria",
        }));

        setProdutos(corrigidos);
        setVendas(savedVendas);
        setAnalises(savedAnalises);
      } catch (e) {
        console.error("❌ Erro ao carregar dados:", e);
        await AsyncStorage.clear(); // 🔥 se corrompido, limpa
      }
    })();
  }, [categorias]);

  // ---------------- HELPERS ----------------
  const salvarProdutos = async (dados: Produto[]) =>
    AsyncStorage.setItem("produtos", JSON.stringify(dados));

  const salvarVendas = async (dados: Venda[]) =>
    AsyncStorage.setItem("vendas", JSON.stringify(dados));

  const salvarAnalises = async (dados: AnaliseMensal) =>
    AsyncStorage.setItem("analises", JSON.stringify(dados));

  // ---------------- FUNÇÕES PRINCIPAIS ----------------
  const adicionarProduto = (p: Produto) => {
    const categoriaValida =
      categorias.find((c) => c.id === p.categoriaId)?.id || "sem-categoria";

    const produtoComCategoria: Produto = { ...p, categoriaId: categoriaValida };
    const novos = [...produtos, produtoComCategoria];

    setProdutos(novos);
    salvarProdutos(novos);
  };

  const excluirProduto = (index: number) => {
    const novos = produtos.filter((_, i) => i !== index);
    setProdutos(novos);
    salvarProdutos(novos);
  };

  const atualizarProduto = (index: number, produtoAtualizado: Produto) => {
    const categoriaValida =
      categorias.find((c) => c.id === produtoAtualizado.categoriaId)?.id ||
      "sem-categoria";

    const produtoComCategoria: Produto = {
      ...produtoAtualizado,
      categoriaId: categoriaValida,
    };

    const novosProdutos = [...produtos];
    novosProdutos[index] = produtoComCategoria;

    setProdutos(novosProdutos);
    salvarProdutos(novosProdutos);
  };

  const adicionarAoCarrinho = (index: number, qtd: number) => {
    setCarrinho((prev) => {
      const existente = prev.find((i) => i.index === index);
      if (existente) {
        return prev.map((i) =>
          i.index === index ? { ...i, quantidade: i.quantidade + qtd } : i
        );
      }
      return [...prev, { index, quantidade: qtd }];
    });
  };

  const removerDoCarrinho = (index: number) => {
    setCarrinho((prev) => prev.filter((i) => i.index !== index));
  };

  const finalizarCompra = () => {
    if (carrinho.length === 0) return;

    let itensVendidos: Venda["itens"] = [];
    let total = 0;
    const novosProdutos = [...produtos];

    carrinho.forEach((item) => {
      const produto = novosProdutos[item.index];
      if (produto) {
        produto.quantidade -= item.quantidade;
        itensVendidos.push({
          nome: produto.nome,
          preco: produto.preco,
          quantidade: item.quantidade,
        });
        total += produto.preco * item.quantidade;
      }
    });

    const novaVenda: Venda = {
      itens: itensVendidos,
      total,
      data: new Date().toISOString(),
    };

    setProdutos(novosProdutos);
    salvarProdutos(novosProdutos);

    const novasVendas = [...vendas, novaVenda];
    setVendas(novasVendas);
    salvarVendas(novasVendas);

    // 🔹 Atualiza análise mensal
    const agora = new Date();
    const chave = `${agora.getFullYear()}-${String(
      agora.getMonth() + 1
    ).padStart(2, "0")}`;

    setAnalises((prev) => {
      const copia = { ...prev };
      if (!copia[chave]) copia[chave] = {};
      novaVenda.itens.forEach((item) => {
        if (!copia[chave][item.nome]) copia[chave][item.nome] = 0;
        copia[chave][item.nome] += item.quantidade;
      });
      salvarAnalises(copia);
      return copia;
    });

    setCarrinho([]);
  };

  const excluirVenda = (index: number) => {
    const vendaRemovida = vendas[index];
    if (!vendaRemovida) return;

    const novosProdutos = produtos.map((p) => {
      const devolvido = vendaRemovida.itens.find((i) => i.nome === p.nome);
      return devolvido
        ? { ...p, quantidade: p.quantidade + devolvido.quantidade }
        : p;
    });

    setProdutos(novosProdutos);
    salvarProdutos(novosProdutos);

    const novasVendas = vendas.filter((_, i) => i !== index);
    setVendas(novasVendas);
    salvarVendas(novasVendas);
  };

  const estoqueCritico = (produto: Produto): boolean => {
    const categoria = categorias.find((c) => c.id === produto.categoriaId);
    const limite = categoria?.estoqueMinimo ?? estoqueMinimoGlobal;
    return produto.quantidade <= limite;
  };

  return (
    <ProdutosContext.Provider
      value={{
        produtos,
        carrinho,
        vendas,
        analises,
        adicionarProduto,
        excluirProduto,
        atualizarProduto,
        adicionarAoCarrinho,
        removerDoCarrinho,
        finalizarCompra,
        excluirVenda,
        estoqueCritico,
      }}
    >
      {children}
    </ProdutosContext.Provider>
  );
}

// ---------------- HOOK ----------------
export function useProdutos() {
  return useContext(ProdutosContext);
}
