# Solare Beach Tennis — projeto demonstrativo ClickFocus

Landing page de uma **arena de beach tennis fictícia**, criada pela [ClickFocus](https://clickfocusbr.vercel.app/) para mostrar a potenciais clientes um modelo de site para o nicho.

> **Transparência:** a Solare não existe. Nomes, professores, valores, horários e endereço são ilustrativos. Os botões de WhatsApp **não enviam mensagens**: eles mostram a mensagem que um site real enviaria e oferecem contato com a ClickFocus.

## O que a página demonstra

- Hero com ilustração própria (SVG) e chamada para aula experimental
- Níveis de aula e planos com valores
- Grade de horários por dia da semana, com vagas por turma
- Reserva de quadra: dia, horário, duração e jogadores, gerando a mensagem pronta para o WhatsApp
- Estrutura, localização, dúvidas frequentes e chamada final
- Layout responsivo, navegação por teclado e respeito a `prefers-reduced-motion`

## Publicar no Vercel

Site estático, sem build:

1. Crie um repositório no GitHub e envie esta pasta (`git push`).
2. No Vercel, **Add New → Project**, importe o repositório e mantenha *Framework Preset: Other* (sem comando de build).
3. Depois de publicado, copie a URL e cole em `DEMO_URLS.solare` no início de `assets/app.js` do site da ClickFocus.

Para testar localmente: `python -m http.server 8000` dentro desta pasta.
