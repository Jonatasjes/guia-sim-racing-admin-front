// Roda um script Node confiando no certificado HTTPS de desenvolvimento do .NET.
//
// O Node não usa os certificados confiáveis do Windows, então recusa a API em
// https://localhost. Este script exporta o certificado do `dotnet dev-certs`
// para .certs/ (só na primeira vez) e sobe o comando com NODE_EXTRA_CA_CERTS
// apontando para ele. Funciona a partir do Node 20.
//
// Uso: node scripts/with-dev-cert.mjs <script.js> [args...]
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const certPath = path.resolve(".certs", "aspnetcore-dev.pem");

if (!existsSync(certPath)) {
  mkdirSync(path.dirname(certPath), { recursive: true });

  const result = spawnSync(
    "dotnet",
    ["dev-certs", "https", "--export-path", certPath, "--format", "PEM"],
    { stdio: "inherit" },
  );

  if (result.status !== 0 || !existsSync(certPath)) {
    console.warn(
      "[dev-cert] Não consegui exportar o certificado do .NET. Rode " +
        "`dotnet dev-certs https --trust` e tente de novo. Sem ele, as " +
        "chamadas para a API em HTTPS vão falhar.",
    );
  }
}

const [script, ...args] = process.argv.slice(2);

if (!script) {
  console.error("Uso: node scripts/with-dev-cert.mjs <script.js> [args...]");
  process.exit(1);
}

const child = spawn(process.execPath, [script, ...args], {
  stdio: "inherit",
  env: existsSync(certPath)
    ? { ...process.env, NODE_EXTRA_CA_CERTS: certPath }
    : process.env,
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
