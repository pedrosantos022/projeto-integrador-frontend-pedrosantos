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
