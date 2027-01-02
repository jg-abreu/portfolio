---
title: "Portfolio API"
tagline: "O back-end deste site em Spring Boot: o formulário de contato, o contador de visitas, o assistente de IA e o card do meu perfil no GitHub."
problem: "Este site é estático, o que o deixa rápido, mas um site estático não recebe mensagens e não conta visitas. Eu queria esses recursos num servidor meu, sem entregar os dados de quem visita para um serviço de terceiros."
decisions:
  - "Duas instâncias da API atrás do nginx, que manda cada visitante sempre para a mesma instância pelo endereço e passa para a outra se uma cair, então um deploy ou uma falha não derruba o site."
  - "As mensagens de contato são salvas antes de o visitante receber a confirmação e depois enviadas por uma outbox com novas tentativas, então um e-mail que falhou é reenviado em vez de perdido."
  - "As visitas são contadas sem guardar o endereço IP, e as mensagens de contato são apagadas depois de 90 dias."
  - "Os testes rodam contra um PostgreSQL de verdade, iniciado pelo Testcontainers, e não um banco em memória."
result: "No ar desde 14 de novembro de 2026, com 182 testes e backup diário criptografado. É ele que faz funcionar o formulário de contato, o contador de visitas, o assistente e o card do meu perfil no GitHub."
---
