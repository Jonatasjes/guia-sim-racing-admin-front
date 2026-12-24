import "server-only";

/**
 * Variáveis de ambiente lidas só no servidor. Nada aqui vai para o bundle do
 * browser: sem o prefixo NEXT_PUBLIC_, o Next não expõe o valor ao cliente, e o
 * import de "server-only" quebra o build se algum Client Component importar
 * este arquivo.
 */
export const env = {
  /** URL base da API .NET (ex.: https://localhost:7235). */
  apiUrl: process.env.API_URL ?? "https://localhost:7235",

  /**
   * Libera as telas de /admin. Ainda não existe login, então em produção isso
   * fica desligado até a autenticação entrar.
   */
  adminEnabled: process.env.ADMIN_ENABLED === "true",
};
