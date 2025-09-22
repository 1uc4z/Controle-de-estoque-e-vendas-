import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

interface Categoria {
  id: string;
  nome: string;
  estoqueMinimo: number; // cada categoria tem o seu limite
}

interface Config {
  theme: "light" | "dark";
  backgroundColor: string;
  buttonColor: string;
  logoUri: string | null;
  categorias: Categoria[];
  estoqueMinimoGlobal: number; // 🔹 fallback caso a categoria não tenha limite
}

interface ThemeStyles {
  background: string;
  text: string;
  card: string;
  button: string;
  buttonText: string;
}

interface ConfigContextType {
  config: Config;
  themeStyles: ThemeStyles;
  setTheme: (theme: "light" | "dark") => void;
  setBackgroundColor: (color: string) => void;
  setButtonColor: (color: string) => void;
  setLogoUri: (uri: string | null) => void;

  // categorias
  addCategoria: (nome: string, estoqueMinimo?: number) => void;
  removeCategoria: (id: string) => void;
  updateCategoria: (id: string, nome: string, estoqueMinimo: number) => void;

  // global
  setEstoqueMinimoGlobal: (valor: number) => void;
}

const defaultConfig: Config = {
  theme: "light",
  backgroundColor: "#ffffff",
  buttonColor: "#27ae60",
  logoUri: null,
  categorias: [],
  estoqueMinimoGlobal: 7, // 🔹 valor padrão
};

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<Config>(defaultConfig);

  // 🔹 Carregar configs salvas
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem("appConfig");
        if (saved) {
          const parsed = JSON.parse(saved);

          // 🔹 Faz merge seguro com defaultConfig
          setConfig({
            ...defaultConfig,
            ...parsed,
            categorias: parsed.categorias ?? [],
            estoqueMinimoGlobal: parsed.estoqueMinimoGlobal ?? defaultConfig.estoqueMinimoGlobal,
          });
        }
      } catch (e) {
        console.error("Erro ao carregar configurações:", e);
      }
    })();
  }, []);

  // 🔹 Salvar configs sempre que mudar
  useEffect(() => {
    AsyncStorage.setItem("appConfig", JSON.stringify(config));
  }, [config]);

  const setTheme = (theme: "light" | "dark") =>
    setConfig((prev) => ({ ...prev, theme }));

  const setBackgroundColor = (color: string) =>
    setConfig((prev) => ({ ...prev, backgroundColor: color }));

  const setButtonColor = (color: string) =>
    setConfig((prev) => ({ ...prev, buttonColor: color }));

  const setLogoUri = (uri: string | null) =>
    setConfig((prev) => ({ ...prev, logoUri: uri }));

  // 🔹 Categorias
  const addCategoria = (nome: string, estoqueMinimo: number = config.estoqueMinimoGlobal) => {
    const nova = { id: Date.now().toString(), nome, estoqueMinimo };
    setConfig((prev) => ({
      ...prev,
      categorias: [...(prev.categorias ?? []), nova],
    }));
  };

  const removeCategoria = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      categorias: (prev.categorias ?? []).filter((c) => c.id !== id),
    }));
  };

  const updateCategoria = (id: string, nome: string, estoqueMinimo: number) => {
    setConfig((prev) => ({
      ...prev,
      categorias: (prev.categorias ?? []).map((c) =>
        c.id === id ? { ...c, nome, estoqueMinimo } : c
      ),
    }));
  };

  // 🔹 Estoque global
  const setEstoqueMinimoGlobal = (valor: number) =>
    setConfig((prev) => ({ ...prev, estoqueMinimoGlobal: valor }));

  // 🔹 Estilos baseados no tema
  const themeStyles: ThemeStyles =
    config.theme === "dark"
      ? {
          background: config.backgroundColor || "#121212",
          text: "#ffffff",
          card: "#1e1e1e",
          button: config.buttonColor || "#27ae60",
          buttonText: "#ffffff",
        }
      : {
          background: config.backgroundColor || "#ffffff",
          text: "#000000",
          card: "#f4f4f4",
          button: config.buttonColor || "#27ae60",
          buttonText: "#ffffff",
        };

  return (
    <ConfigContext.Provider
      value={{
        config,
        themeStyles,
        setTheme,
        setBackgroundColor,
        setButtonColor,
        setLogoUri,
        addCategoria,
        removeCategoria,
        updateCategoria,
        setEstoqueMinimoGlobal,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => {
  const ctx = useContext(ConfigContext);
  if (!ctx) {
    throw new Error("useConfig deve ser usado dentro de um ConfigProvider");
  }

  return {
    ...ctx,
    categorias: ctx.config.categorias,
    estoqueMinimoGlobal: ctx.config.estoqueMinimoGlobal,
  };
};
