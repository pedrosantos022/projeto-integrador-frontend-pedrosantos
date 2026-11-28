/*
  ==========================================================
  Mini-analisador de gastos: Painel de Controle Financeiro Pessoal
  ==========================================================

  TEMA: gastos (lançamentos) de um mês de uma pessoa.

  ENTRADA: um valor limite, em reais, digitado em prompt. A partir dele, um
  gasto é considerado "alto". Depois, categorias digitadas até a palavra "sair".

  PROCESSAMENTO: classificar cada gasto (Alto, Médio ou Baixo) em relação ao
  limite, escolher uma dica pela categoria (switch), somar o total, contar os
  gastos altos e achar o maior gasto.

  SAÍDA: frases com template literal e um relatório com console.table; total
  por categoria a cada consulta.

  PSEUDOCÓDIGO:
  1. Criar a lista de lançamentos
  2. Pedir o limite e validar (cancelou, vazio, não numérico, fora da faixa)
  3. Para cada lançamento:
       classificar pela faixa e escolher a dica pela categoria
       somar no total, contar os altos e guardar o maior
  4. Mostrar as frases e o console.table
  5. Enquanto o usuário não digitar "sair":
       pedir uma categoria e mostrar o total dela
*/

// Cada lançamento tem 3 propriedades: descricao, valor (em reais) e categoria.
// Nomes em camelCase e sem acentos, como pede o roteiro.
const lancamentos = [
  { descricao: "Aluguel",      valor: 1200.00, categoria: "moradia" },
  { descricao: "Supermercado", valor: 870.50,  categoria: "alimentacao" },
  { descricao: "Combustivel",  valor: 245.90,  categoria: "transporte" },
  { descricao: "Show",         valor: 310.00,  categoria: "lazer" },
  { descricao: "Lanchonete",   valor: 45.00,   categoria: "alimentacao" },
  { descricao: "Streaming",    valor: 39.90,   categoria: "lazer" }
];
// Faixa aceita para o limite digitado (em reais)
const limiteMinimo = 1;
const limiteMaximo = 100000;

// Formata um número como moeda brasileira
function formatar(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Passo 3: lê o limite com prompt e valida. Devolve um número ou null.
function lerLimite() {
  const resposta = prompt(
    `Informe o valor limite (em reais) a partir do qual um gasto é considerado alto.\nEntre ${limiteMinimo} e ${limiteMaximo}:`
  );

  // 1) Cancelar devolve null. Precisa ser testado ANTES de usar .trim()
  if (resposta === null) {
    console.warn("Entrada cancelada.");
    return null;
  }

  // 2) Vazio: Number("") vira 0, então o teste vem antes da conversão
  if (resposta.trim() === "") {
    console.warn("Entrada vazia.");
    return null;
  }

  // 3) Conversão com Number(); aceita vírgula decimal ("400,50")
  const valorLido = Number(resposta.trim().replace(",", "."));

  // 4) Texto não numérico vira NaN (e NaN === NaN é false, por isso isNaN)
  if (Number.isNaN(valorLido)) {
    console.warn(`"${resposta}" não é um número.`);
    return null;
  }

  // 5) Fora da faixa esperada
  if (valorLido < limiteMinimo || valorLido > limiteMaximo) {
    console.warn(`O limite deve estar entre ${limiteMinimo} e ${limiteMaximo}.`);
    return null;
  }

  return valorLido;
}

// Passo 4: if / else if / else com 3 faixas. A ordem importa: a condição mais
// restritiva (Alto) vem primeiro. Se "Médio" viesse antes, um gasto alto
// também satisfaria a condição dele e seria classificado errado.
function classificar(valor, limite) {
  if (valor >= limite) {
    return "Alto";
  } else if (valor >= limite / 2) {
    return "Médio";
  } else {
    return "Baixo";
  }
}

// Passo 5: switch sobre a categoria, com break em todos os cases e default.
function dicaDaCategoria(categoria) {
  let dica;

  switch (categoria) {
    case "moradia":
      dica = "Despesa fixa: renegocie o contrato periodicamente.";
      break;
    case "alimentacao":
      dica = "Compare preços e planeje as compras da semana.";
      break;
    case "transporte":
      dica = "Avalie rotas e alternativas mais baratas.";
      break;
    case "lazer":
      dica = "Defina um teto mensal para esta categoria.";
      break;
    default:
      dica = "Categoria sem dica cadastrada.";
      break;
  }

  return dica;
}
/*
  TESTE DE MESA (passo 9): três primeiras voltas do for...of de analisar(),
  supondo que o usuário digitou limite = 400.
  Faixas: Alto se valor >= 400 | Médio se valor >= 200 | Baixo se valor < 200

  Volta | item         | valor   | faixa                 | totalGeral | quantidadeAltos | maiorGasto
  ------+--------------+---------+-----------------------+------------+-----------------+-----------
  início| -            | -       | -                     | 0,00       | 0               | Aluguel
  1     | Aluguel      | 1200,00 | Alto (1200 >= 400)    | 1200,00    | 1               | Aluguel
  2     | Supermercado | 870,50  | Alto (870,5 >= 400)   | 2070,50    | 2               | Aluguel
  3     | Combustivel  | 245,90  | Médio (>= 200 e < 400)| 2316,40    | 2               | Aluguel

  Conferência: no console.table, a coluna "acumulado" das 3 primeiras linhas
  deve mostrar 1200, 2070.5 e 2316.4, e a coluna "faixa", Alto, Alto e Médio.
*/

// Passo 6: resumo com for...of. Padrões usados: contador, acumulador e máximo.
function analisar(limite) {
  let totalGeral = 0;                  // acumulador
  let quantidadeAltos = 0;             // contador
  let maiorGasto = lancamentos[0];     // máximo (começa no primeiro item)
  const relatorio = [];

  // for...of percorre os itens sem índice, então não existe erro de limite
  // (o clássico "i <= length" que lê uma posição que não existe).
  for (const item of lancamentos) {
    const faixa = classificar(item.valor, limite);
    const dica = dicaDaCategoria(item.categoria);

    totalGeral += item.valor;

    if (faixa === "Alto") {
      quantidadeAltos++;
    }

    if (item.valor > maiorGasto.valor) {
      maiorGasto = item;
    }

    relatorio.push({
      descricao: item.descricao,
      categoria: item.categoria,
      valor: item.valor,
      faixa: faixa,
      acumulado: Number(totalGeral.toFixed(2)),
      dica: dica
    });
  }

  const media = totalGeral / lancamentos.length;

  // Passo 8: frases com template literal e relatório com console.table
  console.log(`Limite informado: ${formatar(limite)}`);
  console.log(`Total de gastos: ${formatar(totalGeral)}`);
  console.log(`Média por lançamento: ${formatar(media)}`);
  console.log(`Gastos altos (a partir de ${formatar(limite)}): ${quantidadeAltos} de ${lancamentos.length}`);
  console.log(`Maior gasto: ${maiorGasto.descricao} (${formatar(maiorGasto.valor)})`);
  console.table(relatorio);
}
// Passo 7: while que repete até o usuário digitar "sair" (ou cancelar).
function consultarCategorias() {
  const mensagem =
    'Digite uma categoria (moradia, alimentacao, transporte ou lazer, sem acento) para ver o total gasto nela.\nDigite "sair" para encerrar:';

  let consulta = prompt(mensagem);

  // Condição de saída: Cancelar (null) ou a palavra "sair".
  // Testar null primeiro evita erro ao chamar .trim() em null.
  while (consulta !== null && consulta.trim().toLowerCase() !== "sair") {
    const categoriaBuscada = consulta.trim().toLowerCase();
    let totalCategoria = 0;
    let quantidade = 0;

    for (const item of lancamentos) {
      if (item.categoria === categoriaBuscada) {
        totalCategoria += item.valor;
        quantidade++;
      }
    }

    if (quantidade === 0) {
      console.warn(`Nenhum lançamento na categoria "${categoriaBuscada}". Use o nome sem acento.`);
    } else {
      console.log(`Categoria ${categoriaBuscada}: ${quantidade} lançamento(s), total de ${formatar(totalCategoria)}`);
    }

    // Atualiza a variável da condição DENTRO do laço. Sem esta linha, o
    // while repetiria para sempre (loop infinito) e travaria a página.
    consulta = prompt(mensagem);
  }

  console.log("Consulta encerrada.");
}

// Fluxo principal
const limiteInformado = lerLimite();

if (limiteInformado === null) {
  console.warn("Análise encerrada: sem um limite válido não há como classificar os gastos. Recarregue a página para tentar de novo.");
} else {
  analisar(limiteInformado);
  consultarCategorias();
}
