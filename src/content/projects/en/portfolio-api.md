---
title: "Portfolio API"
tagline: "The Spring Boot back end of this site: the contact form, the visit counter, the AI assistant and my GitHub profile card."
problem: "This site is static, which keeps it fast, but a static site can't take a message or count a visit. I wanted those features on a server of my own, without handing visitors' data to a third-party service."
decisions:
  - "Two API instances behind nginx, which routes each visitor to the same instance by address and fails over to the other, so a deploy or a crash doesn't take the site down."
  - "Contact messages are saved before the visitor gets a confirmation, then sent through an outbox with retries, so a failed e-mail is retried instead of lost."
  - "Visits are counted without storing raw IP addresses, and contact messages are deleted after 90 days."
  - "Tests run against a real PostgreSQL started by Testcontainers, not an in-memory database."
result: "In production since November 14, 2026, with 182 tests and a daily encrypted backup. It powers the contact form, the visit counter, the assistant and the card on my GitHub profile."
---
