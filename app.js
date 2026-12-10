// ===== Configuração: edite aqui =====
const WHATSAPP = "5531991571455";   // 55 + DDD + número, só dígitos
const PLANILHA_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSpSmcS5tg5rZb099Z5NLq6nIoJsk1_RTy1wU4K5u54xQFNaKDci3cshGg8gqg5LHH46FMOS6HJJOXB/pub?gid=246575413&single=true&output=csv";            // link CSV da planilha publicada

// Estoque reserva: usado só se a planilha não estiver configurada ou falhar
const RESERVA = `
id,nome,tipo,pasta,versao,preco,P,M,G,GG,16,18,20,22,24,26,28
camisas-atleticomineiro-1,Camisa Atlético Mineiro 1,camisa,camisas/atleticomineiro,1,100,,2,2,1,,,,,,,
camisas-cruzeiro-1,Camisa Cruzeiro 1,camisa,camisas/cruzeiro,1,100,1,2,2,,,,,,,,
camisas-japao-2,Camisa Japão 2,camisa,camisas/japao,2,100,1,1,1,,,,,,,,
camisas-espanha-2,Camisa Espanha 2,camisa,camisas/espanha,2,100,1,1,1,,,,,,,,
camisas-atleticomineiro-2,Camisa Atlético Mineiro 2,camisa,camisas/atleticomineiro,2,100,,1,1,1,,,,,,,
camisas-cruzeiro-2,Camisa Cruzeiro 2,camisa,camisas/cruzeiro,2,100,,1,1,1,,,,,,,
camisas-barcelona-1,Camisa Barcelona 1,camisa,camisas/barcelona,1,100,,,1,1,,,,,,,
camisas-realmadrid-1,Camisa Real Madrid 1,camisa,camisas/realmadrid,1,100,,1,1,,,,,,,,
camisas-astonvilla-2,Camisa Aston Villa 2,camisa,camisas/astonvilla,2,100,,1,,1,,,,,,,
camisas-argentina-1,Camisa Argentina 1,camisa,camisas/argentina,1,100,,1,1,,,,,,,,
kitinfantil-japao-2,Kit Japão 2,kit,kitinfantil/japao,2,120,,,,,,,,,1,,1
kitinfantil-suecia-2,Kit Suécia 2,kit,kitinfantil/suecia,2,120,,,,,,,1,,,1,
kitinfantil-espanha-2,Kit Espanha 2,kit,kitinfantil/espanha,2,120,,,,,,,,,1,,1
kitinfantil-argentina-2,Kit Argentina 2,kit,kitinfantil/argentina,2,120,,,,,,,1,,,1,
kitinfantil-africadosul-2,Kit África do Sul 2,kit,kitinfantil/africadosul,2,120,,,,,,,,,1,,1
kitinfantil-curacao-2,Kit Curaçao 2,kit,kitinfantil/curacao,2,120,,,,,,,,1,,1,
kitinfantil-alemanha-2,Kit Alemanha 2,kit,kitinfantil/alemanha,2,120,,,,,,,,1,,,1
kitinfantil-irlanda-2,Kit Irlanda 2,kit,kitinfantil/irlanda,2,120,,,,,,1,,,1,,
kitinfantil-barcelona-1,Kit Barcelona 1,kit,kitinfantil/barcelona,1,120,,,,,,,,,,1,1
kitinfantil-realbetis,Kit Real Betis,kit,kitinfantil/realbetis,,120,,,,,,,,,1,1,
`;

// ===== Código compartilhado pelas duas páginas =====
const TAMANHOS = ["P", "M", "G", "GG", "16", "18", "20", "22", "24", "26", "28"];
const IDADES = { 16: "3-4", 18: "4-5", 20: "5-6", 22: "6-7", 24: "8-9", 26: "10-11", 28: "12-13" };

// Transforma o texto CSV em uma lista de objetos (uma linha = um modelo)
function lerCSV(texto) {
  const [cabecalho, ...linhas] = texto.trim().split(/\r?\n/).map(linha =>
    linha.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(c => c.trim().replace(/^"|"$/g, "")));
  return linhas
    .map(l => Object.fromEntries(cabecalho.map((nome, i) => [nome, l[i] || ""])))
    .filter(p => p.id);
}

async function carregarEstoque() {
  if (!PLANILHA_URL) return lerCSV(RESERVA);
  try {
    const resposta = await fetch(PLANILHA_URL);
    if (!resposta.ok) throw new Error(resposta.status);
    return lerCSV(await resposta.text());
  } catch (erro) {
    console.error("Falha ao ler a planilha:", erro);
    document.getElementById("aviso").textContent =
      "Não consegui atualizar o estoque. Confirme a disponibilidade pelo WhatsApp.";
    return lerCSV(RESERVA);
  }
}

// Tamanhos com quantidade maior que zero
const disponiveis = p => TAMANHOS.filter(t => Number(p[t]) > 0);
const rotulo = (p, t) => p.tipo === "kit" ? `${IDADES[t]} anos` : t;
const preco = p => Number(p.preco.replace(/[^\d,.]/g, "").replace(",", "."))
  .toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Procura a foto testando as pastas e extensões possíveis, uma por vez
function carregarFoto(img, p, lado) {
  const pastas = p.versao ? [`${p.pasta}/${p.versao}`, p.pasta] : [p.pasta];
  const caminhos = pastas.flatMap(d => ["jpg", "jpeg", "png", "webp"].map(ext => `fotos/${d}/${lado}.${ext}`));
  let i = 0;
  img.onerror = () => { if (++i < caminhos.length) img.src = caminhos[i]; };
  img.src = caminhos[0];
}
