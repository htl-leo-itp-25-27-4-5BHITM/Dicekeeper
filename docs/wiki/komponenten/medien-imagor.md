---
titel: Medien und imagor
stand: 2026-12-18
code: [src/main/java/tool, k8s/imagor-deployment.yaml, k8s/imagor-service.yaml, k8s/dev/imagor-deployment.yaml, src/main/resources/META-INF/resources/app/services/utils.js, src/main/java/campaign/CampaignResource.java, src/main/java/player/PlayerResource.java]
quellen: [README.md, src/main/resources/application.properties]
---
# Medien und imagor

## Uploads
- Ordner: dev `uploads/`, prod `/app/uploads` (PVC `dicekeeper-uploads`, Dev `dicekeeper-dev-uploads`), Test `target/test-uploads`.
- Unterordner `maps/` (`campaign-<id>-<uuid>.<ext>`) und `profiles/` (`player-<id>-<uuid>.<ext>`).
- Erlaubt: JPG, PNG, SVG (Prüfung nur über Dateiendung). Max. Request 100 MB.
- Auslieferung: `UploadServeResource` unter `/uploads/{pfad}`.

## imagor
- Eigener Pod, Pfad `/imagor`, Port 8000, lädt Dateien aus `/mnt` (gleiches PVC), `HTTP_LOADER_DISABLE=1`, Cache in `/mnt/result`, Parallelität 2, Queue 16.
- **Signierte URLs** (sha256, gekürzt auf 40 Zeichen). Die README sagt noch `IMAGOR_UNSAFE=1`: veraltet.
- Frontend baut `/img?src=…&w=…&h=…`. `ImagorSignedImageResource` prüft den Pfad, begrenzt Maße und leitet auf die signierte imagor-URL um (`Cache-Control: max-age=86400`).
- Lokal nutzt das Frontend direkt `/uploads/…`, ohne imagor.

Entscheidung: [Signierte imagor-URLs](../entscheidungen/imagor-signierte-urls.md).
