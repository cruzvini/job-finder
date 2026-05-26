# QA Job Tracker 🚀

Uma ferramenta visual e interativa para gerenciamento e acompanhamento de candidaturas a vagas de tecnologia (foco em Quality Assurance).

## 🎯 O Motivador
A busca por uma nova oportunidade de trabalho, especialmente em cargos de nível Sênior (como QA Senior), exige muita organização. Aplicar para dezenas de vagas, responder a testes técnicos, manter o acompanhamento (follow-up) com recrutadores e lidar com inúmeras abas de navegadores pode ser exaustivo e confuso.

O **QA Job Tracker** nasceu da necessidade de criar um painel (*dashboard*) onde o candidato pudesse:
1. Ter uma visão clara de **todas as vagas** que estão ativas e em qual etapa do processo seletivo elas se encontram.
2. Controlar ativamente a **comunicação**, registrando contatos de recrutadores e líderes técnicos, com acesso rápido aos seus links do LinkedIn.
3. Centralizar os **requisitos das vagas**, evidenciando pontos fortes (atendidos) e gaps (necessidades de estudo).
4. Fornecer um **sistema de Score** para ranquear quais oportunidades valem mais a pena com base na preferência pessoal do candidato.

## 🛠️ Tecnologias e Ferramentas Utilizadas

O desenvolvimento teve como premissa a entrega de um frontend ágil, leve e que funcionasse inteiramente no navegador do usuário, priorizando a privacidade dos dados.

- **[React](https://react.dev/) + [Vite](https://vitejs.dev/)**: Para a criação de uma interface performática (SPA) e de carregamento ultrarrápido.
- **Context API (React)**: Gerenciamento do estado global da aplicação. Assegura que toda a comunicação visual da interface (como mover um card no *Kanban* e atualizar o contador da barra lateral) aconteça simultaneamente, em tempo real.
- **LocalStorage API**: Toda a persistência de dados ocorre nativamente e diretamente no navegador. Nenhuma base de dados remota foi necessária, garantindo velocidade total sem depender de conexão com internet.
- **CSS Puro (Vanilla CSS)**: Foi evitado o uso de pesados frameworks de estilização para entregar um design customizável que traz um layout reativo, *Grid Systems* fluídos e componentes modernos de Drag and Drop utilizando CSS avançado (com scroll inteligente que previne quebras em telas menores).
- **[Lucide React](https://lucide.dev/)**: Biblioteca utilizada para toda a iconografia do sistema.
- **Playwright (Testes)**: Foram conduzidos fluxos de testes automatizados E2E localmente para validar a usabilidade do Kanban e consistência das informações utilizando navegação Headless/Automatizada.

## ✨ Principais Funcionalidades

- **Kanban Board Flexível**: Arraste (Drag and Drop) os cartões de vagas por entre diferentes estágios (Salva, Candidatura, Entrevista RH, Entrevista técnica, Proposta e Descartada).
- **Classificação Visual (Score Slider)**: Um sistema deslizante que pinta a barra das notas em gradientes progressivos (do Vermelho ao Verde) junto com emojis reativos.
- **Multi-Contatos (Arrays dinâmicos)**: Controle os contatos de RH, Liderança ou Indicação por arrays e links.
- **Automação de Contadores**: Saiba exatamente em qual volume o seu processo seletivo está atualmente (ex: "Em Andamento (5)"), sempre à mostra no menu da aplicação.
