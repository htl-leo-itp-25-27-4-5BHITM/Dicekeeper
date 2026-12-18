---
titel: "Entscheidung: imagor als eigener Dienst mit signierten URLs"
stand: 2026-12-18
code: [src/main/java/tool/ImagorUrlSigner.java, src/main/java/tool/ImagorSignedImageResource.java, k8s/imagor-deployment.yaml]
quellen: [README.md, git log 2026-04-15 Imagor security setup]
---
# imagor als eigener Dienst mit signierten URLs

**Entscheidung:** Bilder werden von einem eigenen imagor-Pod verkleinert und in WebP umgewandelt, nicht im Dicekeeper-Container. Die URLs signiert der Server (`/img` → Weiterleitung). Externe Bild-URLs sind gesperrt.

**Warum:** Der Hauptcontainer bleibt schlank (max. 512 MB Heap). Signaturen verhindern, dass Fremde imagor für beliebige Umrechnungen missbrauchen.

**Folgen:** imagor-Secret, Signer-Typ und Kürzung (sha256/40) müssen in Dicekeeper und imagor gleich sein. Lokal läuft es ohne imagor.
