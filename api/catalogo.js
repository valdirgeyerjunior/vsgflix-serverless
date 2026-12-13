export default async function handler(req, res) {
  const chave = process.env.TMDB_API_KEY;
  if (!chave) {
    return res.status(500).json({ erro: "Chave TMDB_API_KEY nao configurada na Vercel." });
  }
  const { tipo, q, media, id } = req.query;
  const base = "https://api.themoviedb.org/3";
  const comum = `api_key=${chave}&language=pt-BR`;
  let endereco;
  if (tipo === "series") {
    endereco = `${base}/tv/popular?${comum}`;
  } else if (tipo === "busca" && q) {
    endereco = `${base}/search/multi?${comum}&query=${encodeURIComponent(q)}`;
  } else if (tipo === "trailer" && media && id) {
    endereco = `${base}/${media}/${id}/videos?${comum}`;
  } else {
    endereco = `${base}/movie/popular?${comum}`;
  }
  try {
    const resposta = await fetch(endereco);
    const dados = await resposta.json();
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate");
    return res.status(resposta.status).json(dados);
  } catch (e) {
    return res.status(502).json({ erro: "Nao consegui falar com a API do TMDB." });
  }
}
