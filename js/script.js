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
// ---------- Funções do DOM ----------

// Elementos da página, selecionados uma vez (o script tem defer, então eles já existem).
const listaMovimentos = document.querySelector("#lista");
const campoBusca = document.querySelector("#busca");
const botaoPendentes = document.querySelector("#botao-pendentes");
const resumoMovimentos = document.querySelector("#resumo-movimentos");
const formularioMovimento = document.querySelector("#form-lancamento");
const mensagemFormulario = document.querySelector("#mensagem-form");

// Monta o <li> de um item e o devolve. createElement + textContent + dataset:
// os textos entram como TEXTO PURO, nunca como HTML. Assim, "<b>teste</b>"
// aparece literalmente na tela em vez de virar negrito.
function criarItemMovimento(item) {
  const li = document.createElement("li");
  li.classList.add("movimento");
  li.classList.toggle("pago", item.pago);
  li.dataset.id = String(item.id);   // o ouvinte da lista descobre o item por aqui

  const texto = document.createElement("div");
  texto.classList.add("movimento-texto");

  const descricao = document.createElement("strong");
  descricao.textContent = item.descricao;

  const detalhes = document.createElement("span");
  detalhes.textContent =
    `${item.categoria} · ${formatarMoeda(item.valor)} · ${item.pago ? "Pago" : "Pendente"}`;

  texto.append(descricao, detalhes);

  const acoes = document.createElement("div");
  acoes.classList.add("movimento-acoes");

  // Botão com estado: o texto visível é fixo ("Pago") e quem muda é o
  // aria-pressed. O aria-label começa com o texto visível e acrescenta o
  // item, para o leitor de tela distinguir um botão do outro.
  const botaoPago = document.createElement("button");
  botaoPago.type = "button";
  botaoPago.classList.add("botao", "botao-pequeno");
  botaoPago.dataset.acao = "alternar-pago";
  botaoPago.setAttribute("aria-pressed", String(item.pago));
  botaoPago.setAttribute("aria-label", `Pago: ${item.descricao}`);
  botaoPago.textContent = "Pago";

  const botaoRemover = document.createElement("button");
  botaoRemover.type = "button";
  botaoRemover.classList.add("botao", "botao-pequeno", "botao-remover");
  botaoRemover.dataset.acao = "remover";
  botaoRemover.setAttribute("aria-label", `Remover: ${item.descricao}`);
  botaoRemover.textContent = "Remover";

  acoes.append(botaoPago, botaoRemover);
  li.append(texto, acoes);
  return li;
}

// Item exibido quando nenhum lançamento passa nos filtros.
function criarItemVazio() {
  const li = document.createElement("li");
  li.classList.add("item-vazio");
  li.textContent = "Nenhum lançamento para exibir com os filtros atuais.";
  return li;
}

// Escreve o resumo na página. A região aria-live anuncia a mudança.
function escreverResumoMovimentos(resumo) {
  if (resumo.exibidos === 0) {
    resumoMovimentos.textContent = `Nenhum lançamento encontrado (0 de ${resumo.total}).`;
    return;
  }

  resumoMovimentos.textContent =
    `Exibindo ${resumo.exibidos} de ${resumo.total} lançamentos. ` +
    `Soma dos exibidos: ${formatarMoeda(resumo.valorExibido)}. ` +
    `Pagos entre os exibidos: ${resumo.pagos}.`;
}

// Lê o array e os filtros, redesenha a lista e atualiza o resumo. Todo
// evento termina chamando esta função: a tela nunca é alterada "na mão".
function desenharMovimentos() {
  const visiveis = filtrarMovimentos(
    movimentos,
    estadoMovimentos.busca,
    estadoMovimentos.somentePendentes
  );

  const itens = visiveis.map(criarItemMovimento);
  if (itens.length === 0) {
    itens.push(criarItemVazio());
  }

  // replaceChildren troca todo o conteúdo de uma vez. Os ouvintes continuam
  // funcionando porque estão na <ul>, que não é recriada, e não nos itens.
  listaMovimentos.replaceChildren(...itens);

  escreverResumoMovimentos(calcularResumoMovimentos(visiveis, movimentos.length));
}
// ---------- Ouvintes (funções nomeadas) ----------

// DELEGAÇÃO: um único ouvinte na <ul> atende todos os botões, inclusive os
// de itens criados depois. closest() sobe a partir do ponto clicado até achar
// o botão, então funciona mesmo se o clique cair em um elemento dentro dele.
function tratarCliqueNaLista(evento) {
  const botao = evento.target.closest("button[data-acao]");
  if (botao === null || !listaMovimentos.contains(botao)) {
    return;   // o clique não foi em um botão de ação
  }

  const li = botao.closest("li[data-id]");
  if (li === null) {
    return;
  }

  const id = Number(li.dataset.id);
  const indice = movimentos.findIndex((item) => item.id === id);
  if (indice === -1) {
    return;
  }

  // 1) altera os dados  2) redesenha
  if (botao.dataset.acao === "alternar-pago") {
    movimentos[indice].pago = !movimentos[indice].pago;
    desenharMovimentos();

    // O redesenho cria botões novos e o foco do teclado se perderia.
    // Devolvo o foco ao botão do mesmo item (ou à lista, se ele sumiu do filtro).
    const novoBotao = listaMovimentos.querySelector(
      `li[data-id="${id}"] button[data-acao="alternar-pago"]`
    );
    (novoBotao ?? listaMovimentos).focus();
  } else if (botao.dataset.acao === "remover") {
    movimentos.splice(indice, 1);
    desenharMovimentos();
    listaMovimentos.focus();   // o item removido não existe mais: foco na lista
  }
}

// Botão com estado: alterna o filtro e o aria-pressed juntos.
function tratarCliquePendentes() {
  estadoMovimentos.somentePendentes = !estadoMovimentos.somentePendentes;
  botaoPendentes.setAttribute("aria-pressed", String(estadoMovimentos.somentePendentes));
  desenharMovimentos();
}

// Busca: o texto é mais uma informação lida por desenharMovimentos().
function tratarBusca() {
  estadoMovimentos.busca = campoBusca.value;
  desenharMovimentos();
}

// Formulário: em vez de recarregar a página, adiciona um item ao array.
function tratarEnvioFormulario(evento) {
  evento.preventDefault();

  const dados = new FormData(formularioMovimento);
  const descricao = String(dados.get("descricao")).trim();
  const categoria = String(dados.get("categoria")).trim();
  const valor = Number(dados.get("valor"));

  // O navegador já validou os campos; esta checagem é uma segunda camada.
  if (descricao === "" || categoria === "" || Number.isNaN(valor) || valor <= 0) {
    mensagemFormulario.textContent = "Preencha descrição, categoria e um valor maior que zero.";
    return;
  }

  movimentos.push({
    id: gerarProximoId(movimentos),
    descricao: descricao,
    categoria: categoria,
    valor: valor,
    pago: false
  });

  formularioMovimento.reset();
  desenharMovimentos();
  mensagemFormulario.textContent = `Lançamento "${descricao}" adicionado à lista.`;
  document.querySelector("#descricao").focus();
}

// ---------- Inicialização: UMA função, chamada UMA vez ----------
// Os ouvintes são registrados aqui e em nenhum outro lugar: não existe
// registro dentro de função que roda várias vezes (evita ouvinte duplicado).
function iniciarMovimentos() {
  const elementos = [
    listaMovimentos, campoBusca, botaoPendentes,
    resumoMovimentos, formularioMovimento, mensagemFormulario
  ];

  // querySelector devolve null se não achar o elemento
  if (elementos.includes(null)) {
    console.error("Algum elemento da lista de lançamentos não foi encontrado no HTML (confira os ids).");
    return;
  }

  listaMovimentos.addEventListener("click", tratarCliqueNaLista);
  campoBusca.addEventListener("input", tratarBusca);
  botaoPendentes.addEventListener("click", tratarCliquePendentes);
  formularioMovimento.addEventListener("submit", tratarEnvioFormulario);

  desenharMovimentos();   // a página já nasce preenchida
}

iniciarMovimentos();
