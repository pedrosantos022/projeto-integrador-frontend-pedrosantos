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
