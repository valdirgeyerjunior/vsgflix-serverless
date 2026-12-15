// api/catalogo.js — função serverless (roda na nuvem da Vercel, não no navegador)
// A chave do TMDB fica nas variáveis de ambiente da Vercel (TMDB_API_KEY),
// fora do código. Quem visita o site nunca vê a chave.
//
// O site chama assim:
//   /api/catalogo?tipo=filmes
//   /api/catalogo?tipo=series
//   /api/catalogo?tipo=busca&q=batman
//   /api/catalogo?tipo=trailer&media=movie&id=550

export default async function handler(req, res) {
  const chave = process.env.TMDB_API_KEY;
  if (!chave) {
    return res.status(500).json({ erro: "Chave TMDB_API_KEY não configurada na Vercel." });
  }

  const { tipo, q, media, id, pagina, lista } = req.query;
  const pag = Math.min(Math.max(parseInt(pagina) || 1, 1), 20);
  const base = "https://api.themoviedb.org/3";
  const comum = `api_key=${chave}&language=pt-BR`;

  // Listas: filmes = populares | cartaz | avaliados
  //         series = populares | noar | avaliadas
  const listas = {
    filmes: { populares: "movie/popular", cartaz: "movie/now_playing", avaliados: "movie/top_rated" },
    series: { populares: "tv/popular", noar: "tv/on_the_air", avaliadas: "tv/top_rated" }
  };

  let endereco;
  if (tipo === "series" || tipo === "filmes") {
    const caminho = listas[tipo][lista] || listas[tipo].populares;
    endereco = `${base}/${caminho}?${comum}&page=${pag}`;
  } else if (tipo === "busca" && q) {
    endereco = `${base}/search/multi?${comum}&query=${encodeURIComponent(q)}`;
  } else if (tipo === "trailer" && media && id) {
    endereco = `${base}/${media}/${id}/videos?${comum}`;
  } else if (tipo === "onde" && media && id) {
    // Onde assistir: serviços de streaming/aluguel no Brasil
    endereco = `${base}/${media}/${id}/watch/providers?api_key=${chave}`;
  } else {
    endereco = `${base}/movie/popular?${comum}&page=${pag}`;
  }

  try {
    let resposta = await fetch(endereco);
    if (tipo === "trailer") {
      const dados = await resposta.clone().json().catch(() => ({}));
      if (!dados.results || dados.results.length === 0) {
        // Sem trailer em portugues: tenta em qualquer idioma
        resposta = await fetch(`${base}/${media}/${id}/videos?api_key=${chave}`);
      }
    }
    const dados = await resposta.json();
    // Cache de 1 hora: respostas rápidas e menos pedidos para a API
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate");
    return res.status(resposta.status).json(dados);
  } catch (e) {
    return res.status(502).json({ erro: "Não consegui falar com a API do TMDB." });
  }
}
