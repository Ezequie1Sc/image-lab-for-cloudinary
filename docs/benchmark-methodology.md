# Preliminary Benchmark Methodology — Image Lab for Cloudinary (V1.3)

**Author & Maintainer:** Orlando Ezequiel Salazar Cruz ([Ezequie1Sc](https://github.com/Ezequie1Sc))

## 1. Objective
Establish a scientifically reproducible protocol to measure real Cloudinary image optimization savings across the 7 verified demo assets in `DEMO_IMAGE_ASSETS` for V1.3 and future technical publications.

## 2. Controlled Variables
- **Assets:** All 7 verified public IDs (`sample`, `cld-sample-2`, `vieste_italy`, `docs/dup/lounge_q80jpg`, `docs/profile-pic`, `docs/camera-640`, `cld-sample`).
- **Transformations Matrix:**
  - Baseline: Original delivery URL (no transformations).
  - Format-only: `f_auto,q_auto`, `f_webp,q_auto`, `f_avif,q_auto`, `f_jpg,q_auto`.
  - Quality presets: `q_auto:best`, `q_auto:good`, `q_auto:eco`, `q_auto:low`, `q_80`.
  - Responsive resizing: `c_limit,w_800` vs. original dimensions (`maxWidth: null`).
- **Cache Control:** Execute with `MeasureOptions.bypassCache = true` and browser cache disabled.

## 3. Recorded Metrics
Every benchmark row must record:
1. Exact Original and Transformed URLs.
2. Browser name, version, OS, and exact `Accept` header sent.
3. Received `Content-Type` header (actual delivered format vs. requested format).
4. Decoded natural dimensions (`width × height`) for both original and optimized assets.
5. Payload size in exact integer bytes (`Blob.size`) and formatted IEC units (`B`, `KiB`, `MiB`).
6. HTTP wire transfer size (`PerformanceResourceTiming.transferSize` and `encodedBodySize`) when exposed via `Timing-Allow-Origin`.
7. Percentage reduction and absolute byte savings, including negative reductions when a transformation produces a heavier file.
8. Measurement date (ISO 8601).

## 4. Reporting Distinctions
- **Image Payload (`Blob.size`):** Uncompressed-transport image file bytes received by the browser.
- **HTTP Transfer Size:** Over-the-wire bytes including headers and transport compression.
- **Build Bundle Size:** Angular production compilation output (raw vs. estimated transfer size).

## 5. V1.6.0 Reproducibility Clarifications & Official References
- **Quality Parameter (`q_auto`):** All V1.3 benchmarks used Cloudinary's default `q_auto` (no `:best`/`:good`/`:eco`/`:low` suffix).
- **Resizing Mode (`c_limit` vs. `c_scale`):** All resizing experiments (`1920`, `1280`, `800` px) used `c_limit,w_*` placed before `q_auto/f_*`, guaranteeing zero upscaling on smaller assets (unlike `c_scale`, which scales up to match target dimensions).
- **Repetition Handling:** All 5 repetitions—including repetition 1 (`rep = 1`)—were included in arithmetic means and weighted byte reductions.
- **Recorded vs. Unrecorded HTTP Headers:** The V1.3 matrix recorded `acceptHeaderSent`, `actualMimeType` (`Content-Type`), `httpStatus`, and `requestDurationMs`. It did **not** record `Save-Data`, `Content-Length`, `Cache-Control`, `Age`, `X-Cache`, or `Via`; therefore, historical requests are **not** classified as cold-cache or warm-cache on the CDN.
- **Demo Cloud Scope:** Benchmarks ran against Cloudinary's public `demo` cloud (`res.cloudinary.com/demo`). Historical account plan settings and internal format flags on `demo` are not recorded; results must not be generalized to all Cloudinary accounts.
- **Official Cloudinary References:**
  - Image Optimization (`f_auto`, `q_auto`): https://cloudinary.com/documentation/image_optimization
  - Image Format Support (WebP, AVIF, JPEG XL): https://cloudinary.com/documentation/image_format_support
  - Responsive Images (`w_auto`, `dpr_auto`, `srcset`): https://cloudinary.com/documentation/responsive_images
  - Resizing and Cropping (`c_limit`, `c_scale`): https://cloudinary.com/documentation/resizing_and_cropping
- **Related Project:** RAÍCES — https://frontend-iche.vercel.app/
