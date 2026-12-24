export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

/**
 * Roda no <head> antes da página aparecer: aplica o tema salvo (ou o do sistema)
 * no data-theme do <html>, para a tela não piscar no tema errado.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}})();`;

/** Aplica o tema na página e guarda a escolha no navegador. */
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Sem acesso ao localStorage (modo privado, por exemplo): o tema vale só até recarregar.
  }
}
