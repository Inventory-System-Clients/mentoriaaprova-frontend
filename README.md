# Mentoria Aprova — Frontend

Área do aluno e painel da equipe da nova plataforma da Mentoria Aprova. React 19 + Vite + Tailwind CSS v4,
cada tela carregada sob demanda. A API fica em [mentoriaaprova-backend](https://github.com/Inventory-System-Clients/mentoriaaprova-backend).

```bash
npm install
echo VITE_API_URL=http://localhost:3333 > .env.local
npm run dev
```

## Deploy (Vercel)
Framework Vite, variável `VITE_API_URL` = URL pública da API no Render. `vercel.json` já faz o roteamento
da SPA, cache longo dos arquivos com hash e cabeçalhos de segurança.

## Design system
Tokens em `src/index.css` (marca: azul-marinho `#0b1f3a` + dourado `#d6a640`, fonte Inter) e componentes em
`src/components/ui` (Botao, Cartao, Selo, BarraProgresso, AnelProgresso, Campo, Selecao, Alternador, Modal,
Vazio, Esqueleto, Indicador, avisos). Estados de carregando, vazio e erro em todas as telas; navegação por
teclado, foco visível, labels e leitores de tela considerados.
