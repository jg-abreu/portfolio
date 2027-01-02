---
title: "Auditoria Noturna"
tagline: "App web, feito para o celular, que leva a auditoria de segurança das mulheres para as ruas do Rio: da caminhada à noite até o relatório semanal para a prefeitura."
problem: "A auditoria de segurança das mulheres foi criada pelo METRAC em Toronto, em 1989, e documentada pelo ONU-Habitat, mas vive no papel: o que o grupo encontra raramente vira um pedido que a prefeitura consegue atender, e ninguém volta para conferir."
decisions:
  - "Sem nota geral: cada item do checklist recebe um estado (Bom, Atenção, Crítico ou Não avaliado), porque uma rua escura e uma calçada quebrada não se compensam."
  - "Privacidade como regra do produto: sem conta, foto ou IP guardado; quem visita vê só a data e um lugar arredondado para cerca de 100 m."
  - "Sem categoria de crime e sem mapa de crimes: o método olha o lugar, e o app mostra o 190, o 180 e o Disque Denúncia."
  - "Controle de abuso sem login: link secreto de edição (só o hash fica guardado), limite por IP com hash, campo isca e limites de plausibilidade."
  - "Laravel 13 e MySQL em hospedagem compartilhada da HostGator, exigida pelas regras, com deploy por GitHub Actions via SSH depois que o CI passa."
  - "Feed Open311 GeoReport v2, só de leitura, para um sistema da prefeitura ler os pontos sem integração sob medida."
result: "2º lugar no Hackathon de Natal Papo de Dev RJ 2026, individual, com o tema Segurança Pública. Entregue em 5 dias e no ar com 179 testes PHPUnit, painel público por bairro e relatório semanal por e-mail, que por enquanto vai só para um endereço de teste meu."
coverAlt: "Tela inicial do Auditoria Noturna, com o título “Caminhe pela rua à noite. Transforme o medo em solução.” ao lado da ilustração de uma rua à noite com três postes e três marcações."
---
