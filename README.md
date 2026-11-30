# Painel de Controle Financeiro Pessoal

Projeto Integrador da disciplina **Desenvolvimento Front-end para Web**
Pedro Henrique Dos Santos Silva, 48869058, Análise e Desenvolvimento de Sistemas.

## Objetivo

Um site simples e funcional para registrar lançamentos de gastos e acompanhar, mês a mês, para onde vai o dinheiro. Mostra quanto da meta de cada categoria já foi usado e sinaliza as metas estouradas, para ajudar a decidir antes de gastar mais.

## Público

Pessoas que estão começando a organizar as próprias finanças e não precisam de uma planilha complexa: estudantes, jovens adultos e famílias.

## Funcionalidades

**Implementadas**

- Navegação fixa no topo (Flexbox e `position: sticky`) com menu suspenso.
- Indicadores do mês e tabela de gastos previstos x realizados (valores de exemplo, fixos no HTML).
- Análise de metas por categoria: percentual da meta usado, faixa (dentro da meta, perto do limite, meta estourada) e resumo geral.
- Lista de lançamentos: marcar como pago, remover, buscar por texto, filtrar só pendentes e adicionar itens pelo formulário, sem recarregar a página.
- Vídeo de demonstração em WebM e MP4, com poster.
- Layout responsivo com CSS Grid e Flexbox.

**Ainda não implementadas**

- Receitas e saldo calculados automaticamente.
- Salvamento dos lançamentos (ao recarregar a página, os dados voltam ao exemplo inicial).
- Botão de menu hambúrguer sem função (só a estrutura existe).

## Como visualizar

1. Clone o repositório:
   ```bash
   git clone https://github.com/SEU-USUARIO/projeto-integrador-frontend-seunome.git
   cd projeto-integrador-frontend-seunome
   ```
2. Abra a pasta no VS Code e use a extensão **Live Server** (botão *Go Live*)

## imagens

![alt text](assets/images/imagem-desktop.png)
![alt text](assets/images/imagem-mobile.png)
## Estrutura de pastas

```
.
├── index.html
├── css/
│   ├── reset.css
│   └── style.css
├── js/
│   ├── script.js      # análise de metas e lista de lançamentos (em uso)
│   └── logica.js      # exercício da Aula 9 (não é carregado pela página)
├── assets/
│   ├── images/
│   └── video/
└── relatorio-projeto-final.pdf
```

## Créditos dos materiais externos

| Material | Origem / licença |
|---|---|
| Bibliotecas, frameworks, APIs | Nenhum |
| Vídeo `demo-painel` e poster | Gravação de tela própria |
| Imagem `grafico_despesas.png` | Criada por IA ") |
| Link externo | [Cidadania Financeira, Banco Central do Brasil](https://www.bcb.gov.br/cidadaniafinanceira) |

Todos os valores, categorias e descrições do site são **fictícios**.

## Principais decisões éticas e profissionais

- **Privacidade:** o site não coleta, envia nem armazena dados pessoais. O formulário é tratado no navegador e os dados ficam só na memória da página. Nenhum cookie, `localStorage` ou serviço de terceiros é usado.
- **Segurança:** todo texto digitado é inserido com `textContent`, nunca com `innerHTML`.
- **Acessibilidade:** HTML semântico, labels associados, foco visível, `aria-live` no resumo, botões com `aria-pressed`, fontes em `rem` e respeito a `prefers-reduced-motion`. Limitação conhecida: o vídeo ainda não tem legendas.
- **Sustentabilidade:** sem dependências externas, vídeo com `preload="none"` e poster, um único ouvinte de eventos na lista e redesenho apenas quando os dados mudam.
- **Uso de IA:** o assistente Claude (Anthropic) foi usado como apoio na geração e explicação de código, comandos Git e rascunho do relatório. Todo o conteúdo foi testado, adaptado e revisado por mim. Detalhes na seção 7 do relatório.
- **Limitações assumidas:** indicadores e tabela são exemplos fixos, ainda não calculados a partir dos lançamentos; o campo de e-mail do formulário não tem função e deve ser removido.

## Documento oficial consultado

Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018), art. 6º, inciso III (princípio da necessidade), usada para justificar a decisão de não coletar dados. Análise completa na seção 8 do relatório.