---
title: "Auditoria Noturna"
tagline: "A web app, made for the phone, that brings the women's safety audit to Rio's streets: from the night walk to a weekly report for the city."
problem: "The women's safety audit was created by METRAC in Toronto in 1989 and documented by UN-Habitat, but it lives on paper: what a group finds rarely becomes a request the city can act on, and nobody goes back to check."
decisions:
  - "No overall score: each checklist item gets a state (Bom, Atenção, Crítico or Não avaliado), because a dark street and a broken sidewalk don't cancel out."
  - "Privacy as a product rule: no account, photo or stored IP; visitors see only the date and a place rounded to about 100 m."
  - "No crime category and no crime map: the method looks at the place, and the app shows 190, 180 and Disque Denúncia instead."
  - "Abuse control without logins: a secret edit link (only its hash is stored), a rate limit by hashed IP, a honeypot field and plausibility limits."
  - "Laravel 13 and MySQL on HostGator shared hosting, which the rules required, deployed by GitHub Actions over SSH after CI passes."
  - "A read-only Open311 GeoReport v2 feed, so a city system can read the points without a custom integration."
result: "2nd place in the Papo de Dev RJ Christmas Hackathon 2026, a solo event on Public Security. Delivered in 5 days and live with 179 PHPUnit tests, a public panel by neighborhood and a weekly email report, which for now goes only to a test address of mine."
coverAlt: "First screen of Auditoria Noturna, with the title “Caminhe pela rua à noite. Transforme o medo em solução.” next to an illustration of a street at night with three lampposts and three markers."
---
