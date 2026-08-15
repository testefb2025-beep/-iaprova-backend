// Backend proxy do IAprova
// Guarda a chave da API da Anthropic no servidor (nunca no app) e repassa
// as chamadas que o app faz para "/v1/messages".

const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors()); // em produção, restrinja para a origem do seu app/site
app.use(express.json({ limit: "2mb" }));

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

if (!ANTHROPIC_API_KEY) {
  console.error("ERRO: defina a variável de ambiente ANTHROPIC_API_KEY antes de iniciar o servidor.");
  process.exit(1);
}

app.post("/v1/messages", async (req, res) => {
  try {
    const resposta = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(req.body),
    });

    const data = await resposta.json();
    res.status(resposta.status).json(data);
  } catch (erro) {
    console.error("Erro ao repassar requisição para a Anthropic:", erro);
    res.status(500).json({ error: "Falha ao contatar a API da Anthropic." });
  }
});

app.get("/", (req, res) => {
  res.send("Backend do IAprova rodando.");
});

const PORTA = process.env.PORT || 3000;
app.listen(PORTA, () => {
  console.log(`Backend do IAprova ouvindo na porta ${PORTA}`);
});
