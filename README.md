# Portfólio de Produção Textual — Ciclo Intermediário (5ª Sondagem 2026)

Sistema web responsivo para acompanhamento pedagógico, visualização de manuscritos digitalizados e análise formativa da **5ª Sondagem Final de Produção Textual (SEDUC-SP)** da **E.E. PEI Prof.ª Marisa de Mello**.

## Funcionalidades
- **Painel Geral & Gráficos Interativos**: KPIs por ciclo, distribuição nos 5 níveis SEDUC-SP, comparativo entre turmas (`3ºA`, `5ºA`, `5ºB`), Radar de Competências e levantamento das soluções cidadãs propostas pelos estudantes.
- **Portfólio das Turmas & Mapa Classe**: Busca, filtro por nível, ordenação, alternância entre Cards de Portfólio e Mapa Classe oficial, além de lançamento rápido local para o `4º Ano A`.
- **Visualizador Integrado de Manuscritos**: Leitura página a página dos 79 PDFs originais com zoom, transcrição de apoio, checklist dos critérios do Documento Orientador e navegação direta entre estudantes.
- **Síntese para 2027 & Exportação**: Recomendações de transição (`3º → 4º ano` e `5º → 6º ano`) e exportação completa para CSV compatível com Excel.

## Executar localmente
```bash
npm install
npm run dev
```

## Publicar no GitHub e Vercel
1. Inicialize o repositório Git na pasta do projeto e envie para o GitHub:
```bash
git init
git add .
git commit -m "feat: portfolio producao textual ciclo intermediario 2026"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/portfolio-producao-textual-2026.git
git push -u origin main
```
2. Na **Vercel**, clique em **Add New Project**, importe o repositório do GitHub e mantenha as configurações padrão do Vite (`Build Command: npm run build`, `Output Directory: dist`). O arquivo `vercel.json` já está configurado para roteamento SPA e acesso direto aos PDFs em `/producoes/`.
