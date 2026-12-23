# Portfólio de Produção Textual — Anos Iniciais — 3º, 4º e 5º Anos (5ª Sondagem 2026)

Sistema web responsivo para acompanhamento pedagógico, visualização de manuscritos digitalizados e análise formativa da **5ª Sondagem Final de Produção Textual (SEDUC-SP)** da **E.E. PEI Prof.ª Marisa de Mello**.

## Funcionalidades
- **Painel Geral & Gráficos Interativos**: KPIs dos Anos Iniciais (`3º`, `4º` e `5º` Anos), distribuição nos 5 níveis SEDUC-SP, comparativo entre todas as turmas (`3ºA`, `4ºA`, `5ºA`, `5ºB`), Radar de Competências e síntese das experiências relatadas e soluções cidadãs propostas pelos estudantes.
- **Portfólio das Turmas & Mapa Classe**: Busca, filtro por nível, ordenação, alternância entre Cards de Portfólio e Mapa Classe oficial para `3ºA`, `4ºA`, `5ºA` e `5ºB`.
- **Visualizador Integrado de Manuscritos**: Leitura página a página das produções originais integradas diretamente ao portfólio com zoom, rotação, transcrição de apoio, checklist dos critérios do Documento Orientador e navegação direta entre estudantes.
- **Síntese para 2027 & Exportação**: Recomendações de transição (`3º → 4º ano`, `4º → 5º ano` e `5º → 6º ano`) e exportação completa para CSV compatível com Excel.

## Executar localmente
```bash
npm install
npm run dev
```

## Publicar no GitHub e Vercel
1. Envie os arquivos para o repositório no GitHub (`main`).
2. Na **Vercel**, o deploy é atualizado automaticamente a cada push na branch `main` (`Build Command: npm run build`, `Output Directory: dist`).
