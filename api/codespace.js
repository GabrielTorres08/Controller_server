// Função serverless (Vercel). O token do GitHub fica só aqui, nunca no front-end.
// Variáveis de ambiente necessárias na Vercel:
//   GITHUB_TOKEN      -> Personal Access Token (permissão "Codespaces lifecycle admin")
//   CODESPACE_NAME    -> nome do seu Codespace (GET https://api.github.com/user/codespaces)
//   APP_PASSWORD      -> uma senha sua, para ninguém mais usar o botão

const GH = "https://api.github.com/user/codespaces";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const { action, password } = req.body || {};

  if (password !== process.env.APP_PASSWORD) {
    return res.status(401).json({ error: "Senha incorreta" });
  }
  if (!["start", "stop", "status"].includes(action)) {
    return res.status(400).json({ error: "Ação inválida" });
  }

  const headers = {
    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const url = `${GH}/${process.env.CODESPACE_NAME}`;

  try {
    const r =
      action === "status"
        ? await fetch(url, { headers })
        : await fetch(`${url}/${action}`, { method: "POST", headers });

    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      return res.status(r.status).json({ error: data.message || "Erro no GitHub" });
    }
    return res.status(200).json({ state: data.state, name: data.name });
  } catch (e) {
    return res.status(500).json({ error: "Falha ao falar com o GitHub" });
  }
}
