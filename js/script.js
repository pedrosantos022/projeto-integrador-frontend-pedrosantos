/*
  Aula 11: funções, arrays e DOM
  TEMA: metas de gasto por categoria do Painel de Controle Financeiro Pessoal.
  PADRÃO: processar (percentual da meta usado) → classificar (faixa) → mostrar.
*/

// ---------- Dados ----------
// 6 objetos, 3 propriedades cada. Nomes das propriedades em camelCase e sem acentos.
const categorias = [
  { categoria: "Moradia",     previsto: 1200.00, realizado: 1200.00 },
  { categoria: "Alimentação", previsto: 800.00,  realizado: 870.50 },
  { categoria: "Transporte",  previsto: 300.00,  realizado: 245.90 },
  { categoria: "Lazer",       previsto: 250.00,  realizado: 310.00 },
  { categoria: "Saúde",       previsto: 200.00,  realizado: 80.00 },
  { categoria: "Educação",    previsto: 150.00,  realizado: 110.00 }
];

// ==========================================================
// FUNÇÕES QUE CALCULAM (não mexem na página)
// ==========================================================

// Processa: devolve quantos % da meta já foram usados.
// casasDecimais tem valor padrão (1). Não altera os dados recebidos.
function calcularPercentualUsado(realizado, previsto, casasDecimais = 1) {
  if (previsto <= 0) {
    return 0;   // evita dividir por zero
  }
  const percentual = (realizado / previsto) * 100;
  return Number(percentual.toFixed(casasDecimais));
}

// Classifica: devolve o rótulo e a classe CSS da faixa. 3 faixas; a ordem
// importa: a mais restritiva (> 100) vem primeiro, senão um valor acima de
// 100 também passaria na condição de "atenção".
function classificarFaixa(percentual, limiteAtencao = 80) {
  if (percentual > 100) {
    return { rotulo: "Meta estourada", classe: "faixa-estourada" };
  } else if (percentual >= limiteAtencao) {
    return { rotulo: "Perto do limite", classe: "faixa-atencao" };
  } else {
    return { rotulo: "Dentro da meta", classe: "faixa-ok" };
  }
}

// Formata um número como moeda brasileira
function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
// map: gera uma lista NOVA com o resultado de cada item. O spread (...item)
// copia o objeto, então o array original "categorias" não é alterado.
function analisarCategorias(lista) {
  return lista.map((item) => {
    const percentual = calcularPercentualUsado(item.realizado, item.previsto);
    const faixa = classificarFaixa(percentual);
    return {
      ...item,
      percentual: percentual,
      rotulo: faixa.rotulo,
      classe: faixa.classe
    };
  });
}

// sort altera o array em que é chamado (Erro 4). Por isso copio com [...lista]
// antes de ordenar: o array original continua intacto.
function ordenarPorPercentual(lista) {
  return [...lista].sort((a, b) => b.percentual - a.percentual);
}

// reduce: soma o previsto e o realizado de todas as categorias.
function somarTotais(lista) {
  return lista.reduce(
    (acumulado, item) => {
      return {
        previsto: acumulado.previsto + item.previsto,
        realizado: acumulado.realizado + item.realizado
      };
    },
    { previsto: 0, realizado: 0 }
  );
}
// ==========================================================
// FUNÇÕES QUE MEXEM NA PÁGINA (DOM)
// ==========================================================

// Monta o cartão de uma categoria e o devolve. Uso createElement e
// textContent, e não innerHTML: textContent trata tudo como texto puro,
// então nenhum dado vira HTML por acidente.
function criarCartao(item) {
  const cartao = document.createElement("article");
  // Uma classe fixa + uma classe por faixa. O CSS decide a aparência;
  // o JavaScript decide quando cada classe vale.
  cartao.classList.add("lancamento", item.classe);

  const titulo = document.createElement("h3");
  titulo.textContent = item.categoria;

  const percentual = document.createElement("p");
  percentual.classList.add("lancamento-percentual");
  percentual.textContent = `${item.percentual.toLocaleString("pt-BR")}% da meta`;

  const valores = document.createElement("p");
  valores.textContent = `Realizado ${formatarMoeda(item.realizado)} de ${formatarMoeda(item.previsto)}`;

  const rotulo = document.createElement("p");
  rotulo.classList.add("lancamento-rotulo");
  rotulo.textContent = item.rotulo;

  cartao.append(titulo, percentual, valores, rotulo);
  return cartao;
}

// Monta a linha de resumo.
function criarResumo(totais, quantidadeEstouradas, totalCategorias) {
  const percentualGeral = calcularPercentualUsado(totais.realizado, totais.previsto);

  const resumo = document.createElement("p");
  resumo.classList.add("resumo");
  resumo.textContent =
    `Total realizado: ${formatarMoeda(totais.realizado)} de ${formatarMoeda(totais.previsto)} previstos ` +
    `(${percentualGeral.toLocaleString("pt-BR")}%). ` +
    `Metas estouradas: ${quantidadeEstouradas} de ${totalCategorias}.`;
  return resumo;
}

// Junta tudo e insere na página.
function mostrarAnalise() {
  // Seleciona o ponto de inserção e confirma que existe (Erro 5):
  // querySelector devolve null se o seletor não achar nada.
  const areaResultado = document.querySelector("#resultado");
  if (areaResultado === null) {
    console.error('Elemento "#resultado" não encontrado no HTML.');
    return;
  }

  const analisadas = analisarCategorias(categorias);
  const ordenadas = ordenarPorPercentual(analisadas);

  // filter: separa só as categorias da faixa "estourada".
  const estouradas = analisadas.filter((item) => item.classe === "faixa-estourada");

  const totais = somarTotais(analisadas);

  const grade = document.createElement("div");
  grade.classList.add("grade");

  // Um cartão por item, inserido com append.
  for (const item of ordenadas) {
    grade.append(criarCartao(item));
  }

  areaResultado.append(grade, criarResumo(totais, estouradas.length, analisadas.length));
}

mostrarAnalise();
// ==========================================================
// Aula 12: eventos e DOM aprofundado
// TEMA: lançamentos do mês (marcar como pago, remover, buscar, filtrar
// e adicionar), com a tela sempre redesenhada a partir dos dados.
// PADRÃO: evento → atualiza os dados → redesenha.
// ==========================================================

// Fonte de verdade: a lista da tela é desenhada a partir deste array.
// 5 propriedades por item, com id. A soma dos valores é 2816,40.
const movimentos = [
  { id: 1, descricao: "Aluguel",         categoria: "Moradia",     valor: 1200.00, pago: true },
  { id: 2, descricao: "Supermercado",    categoria: "Alimentação", valor: 870.50,  pago: true },
  { id: 3, descricao: "Combustível",     categoria: "Transporte",  valor: 245.90,  pago: false },
  { id: 4, descricao: "Show",            categoria: "Lazer",       valor: 310.00,  pago: false },
  { id: 5, descricao: "Plano de saúde",  categoria: "Saúde",       valor: 80.00,   pago: true },
  { id: 6, descricao: "Curso de inglês", categoria: "Educação",    valor: 110.00,  pago: false }
];

// Estado dos filtros. É const porque o objeto é sempre o mesmo; só as
// propriedades dele mudam.
const estadoMovimentos = { busca: "", somentePendentes: false };

// ---------- Funções puras (calculam; não mexem na página) ----------

// Tira acentos, maiúsculas e espaços das pontas: "Alimentação" e
// "alimentacao" passam a ser comparáveis.
function normalizarTexto(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Devolve uma lista NOVA com os itens que passam nos filtros. Não altera o array recebido.
function filtrarMovimentos(lista, busca, somentePendentes) {
  const termo = normalizarTexto(busca);

  return lista.filter((item) => {
    if (somentePendentes && item.pago) {
      return false;
    }
    if (termo === "") {
      return true;
    }
    return (
      normalizarTexto(item.descricao).includes(termo) ||
      normalizarTexto(item.categoria).includes(termo)
    );
  });
}

// Calcula o resumo com reduce e filter. Só calcula: quem escreve na página é outra função.
function calcularResumoMovimentos(visiveis, total) {
  const valorExibido = visiveis.reduce((soma, item) => soma + item.valor, 0);
  const pagos = visiveis.filter((item) => item.pago).length;
  return { exibidos: visiveis.length, total: total, valorExibido: valorExibido, pagos: pagos };
}

// Próximo id livre: maior id existente + 1 (começa em 0 se a lista estiver vazia).
function gerarProximoId(lista) {
  return lista.reduce((maior, item) => Math.max(maior, item.id), 0) + 1;
}
