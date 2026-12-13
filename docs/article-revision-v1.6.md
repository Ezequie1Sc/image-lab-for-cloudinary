# Article Revision Guide — V1.6.0 (Bilingual EN / ES)

**Author & Maintainer:** Orlando Ezequiel Salazar Cruz ([Ezequie1Sc](https://github.com/Ezequie1Sc))
**Target Project Name:** Image Lab for Cloudinary — *Interactive Image Optimization & Performance Laboratory*
**Review Addressed:** Technical review by Jen Looper (December 2026)

---

## 1. Matrix of Jen Looper's Observations & Applied Corrections

| Observation | Action Taken in V1.6.0 | Evidence |
| :--- | :--- | :--- |
| Project name could imply an official Cloudinary product | Renamed active references to **Image Lab for Cloudinary** | `src/index.html`, `public/i18n/{en,es}.json`, `footer.html`, `README*.md`, `docs/*` |
| Add independence declaration | Added EN/ES independence declaration distinguishing Cloudinary Creator participation from official endorsement | `footer.html`, `README.md`, `README.es.md` |
| Clarify `q_auto` default, `c_limit` vs `c_scale`, `rep = 1`, headers, `demo` cloud | Documented explicitly without assuming cold/warm CDN cache states or attributing timeouts without proof | `docs/benchmark-methodology.md`, `docs/optimization-results.md` |
| Contextualize 61.70% reduction | Scoped explicitly to the 6 assets with valid original baselines (`n = 30` pairs in Chrome; weighted 60.24%) | `observations-full-chrome.json` |
| AVIF 30 MP limit & `vieste_italy` resizing | Cited exact `x-cld-error` header and separated `c_limit,w_{1920,1280,800}` resizing results from format-only metrics | `http-headers-probe-v1.6.json`, `vieste-resize-edge.json` |
| Replace JPEG XL figures (Figs. 6 & 7) | Generated real Chrome 1920×1080 captures with logged MIME type, bytes, and dimensions | `benchmarks/complementary/screenshots/` |
| Official Cloudinary references + RAÍCES | Added 4 verified Cloudinary doc URLs + RAÍCES (`https://frontend-iche.vercel.app/`) | `docs/benchmark-methodology.md`, `README*.md` |

---

## 2. Proposed Independence Declaration (Ready for Article)

- **English:**
  > *Image Lab for Cloudinary is an independent educational and experimental project built using Cloudinary's media optimization capabilities. It is not an official Cloudinary product and is not sponsored or endorsed by Cloudinary. The author participates in the Cloudinary Creators program, which does not imply institutional affiliation or product endorsement.*
- **Español:**
  > *Image Lab for Cloudinary es un proyecto educativo y experimental independiente desarrollado utilizando las capacidades de optimización multimedia de Cloudinary. No es un producto oficial de Cloudinary ni está patrocinado o respaldado por la empresa. El autor participa en el programa Cloudinary Creators, lo cual no implica afiliación institucional ni respaldo oficial del producto.*

---

## 3. Proposed Methodology & Results Framing (EN / ES)

- **English (Sample Scope & Metrics):**
  > Across 6 demo photographs with valid original baselines (`n = 30` paired observations in Chrome 159 across 5 repetitions, including repetition 1), `f_auto,q_auto` (using default `q_auto`) achieved an arithmetic mean reduction of **61.70%** and a byte-weighted reduction of **60.24%** measured via `Blob.size`. Because pixel dimensions, payload bytes (`Blob.size`), and perceived visual quality are distinct properties, these figures apply strictly to the tested sample on Cloudinary's public `demo` cloud and should not be generalized universally.
- **Español (Alcance de la muestra y métricas):**
  > Sobre 6 fotografías de demostración con referencia original válida (`n = 30` observaciones emparejadas en Chrome 159 en 5 repeticiones, incluyendo la repetición 1), `f_auto,q_auto` (con `q_auto` predeterminado) alcanzó una reducción media aritmética del **61.70%** y una reducción ponderada por bytes del **60.24%** medida mediante `Blob.size`. Dado que las dimensiones en píxeles, el peso del archivo (`Blob.size`) y la calidad perceptual son propiedades distintas, estos resultados aplican estrictamente a la muestra evaluada en el cloud público `demo` de Cloudinary y no deben generalizarse de forma universal.

---

## 4. Proposed Figure Captions (Replacing JPEG XL Figures 6 & 7)

- **Figure 6 (EN):** *Image Lab for Cloudinary in Google Chrome 159 (`1920×1080`) displaying `sample` (`864×576`) optimized with `c_limit,w_800/q_auto/f_auto`, delivering real `image/avif`.*
- **Figura 6 (ES):** *Image Lab for Cloudinary en Google Chrome 159 (`1920×1080`) mostrando `sample` (`864×576`) optimizado con `c_limit,w_800/q_auto/f_auto`, entregando `image/avif` real.*
- **Figure 7 (EN):** *Resized delivery of `vieste_italy` (`c_limit,w_800/q_auto/f_auto`) in Google Chrome 159 (`1920×1080`), recovering `image/avif` delivery after raw 42.18 MP AVIF encoding exceeded Cloudinary's 30,000,000-pixel limit.*
- **Figura 7 (ES):** *Entrega redimensionada de `vieste_italy` (`c_limit,w_800/q_auto/f_auto`) en Google Chrome 159 (`1920×1080`), recuperando la entrega en `image/avif` tras superar el límite de 30,000,000 píxeles en la codificación AVIF sin redimensionar.*

---

## 5. Verified JPEG XL Observation (Chrome 159 Complementary Capture)
- **Verified Observation:** During the V1.6.0 Chrome `159.0.8154.58` capture (`benchmarks/complementary/screenshots-metadata-v1.6.json`), gallery thumbnail `<img>` requests (`c_fill,h_160,w_240/q_auto/f_auto/...`) received `Content-Type: image/jxl`, whereas comparator `fetch()` requests (`c_limit,w_800/q_auto/f_auto/sample` and `vieste_italy`, sent with explicit `Accept: image/avif,image/webp,image/apng,image/*,*/*;q=0.8`) received `Content-Type: image/avif`.
- **Distinction Between Observation and Hypothesis:** Because the two request groups also differed in URL parameters (`c_fill,h_160,w_240` vs. `c_limit,w_800`), request context (`<img>` vs. `fetch()`), and `Accept` header, causality is not attributed solely to `fetch()` vs. `<img>`, and this observation does **not** retroactively prove the exact origin of earlier article screenshots.

## 6. Verified Official References
- Cloudinary Image Optimization (`f_auto`, `q_auto`): https://cloudinary.com/documentation/image_optimization
- Cloudinary Image Format Support (WebP, AVIF, JPEG XL): https://cloudinary.com/documentation/image_format_support
- Cloudinary Responsive Images (`w_auto`, `dpr_auto`, `srcset`): https://cloudinary.com/documentation/responsive_images
- Cloudinary Resizing and Cropping (`c_limit`, `c_scale`): https://cloudinary.com/documentation/resizing_and_cropping
- Related Project — RAÍCES: https://frontend-iche.vercel.app/
