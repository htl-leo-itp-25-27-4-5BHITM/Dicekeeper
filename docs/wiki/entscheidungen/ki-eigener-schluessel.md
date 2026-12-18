---
titel: "Entscheidung: KI mit eigenem Schlüssel, nur im Speicher"
stand: 2026-12-18
code: [src/main/java/ai/AiCredentialStore.java, src/main/java/ai/AiGateway.java]
quellen: [docs/ki-testseite.md]
---
# KI mit eigenem Schlüssel, nur im Speicher

**Entscheidung:** Nutzer verbinden die Server-KI mit ihrem eigenen OpenAI- oder Anthropic-API-Schlüssel (BYOK). Der Schlüssel wird einmal geprüft (Modell-Liste) und liegt dann nur im Arbeitsspeicher, Standard **12 h**. Nicht in der DB, nicht in Logs, nicht im Browser.

**Warum:** ChatGPT Plus und Claude Pro erlauben fremden Apps kein OAuth. Die Kosten sollen beim Nutzer liegen, nicht beim Projekt.

**Folgen:** Nach einem Neustart muss man sich neu verbinden. Alle Aufrufe laufen über `AiGateway`. Der Store ist später durch eine verschlüsselte, dauerhafte Variante ersetzbar. Produktive KI-Funktionen brauchen laut Spec erst feste Anbieter- und Kostengrenzen (DEC-048).
