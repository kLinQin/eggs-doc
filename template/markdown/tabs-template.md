# Markdown Template — Cross-Platform (VitePress + Obsidian)

Template referensi elemen Markdown yang tampil sama di **VitePress** dan **Obsidian**.
Gaya visual (accent `#d97757`) diatur lewat:

- VitePress: `.vitepress/theme/style.css`
- Obsidian: `.obsidian/snippets/vitepress-components.css` (aktifkan di **Settings → Appearance → CSS snippets**)

## Aturan Umum

- Sintaks `::: tabs` / `:::steps` **hanya jalan di VitePress — jangan dipakai lagi**. Ganti dengan HTML murni di bawah.
- Markdown di dalam blok HTML **tidak diparse** (VitePress maupun Obsidian). Untuk isi kompleks, gunakan `<br>`, `<p>`, atau tag HTML.
- Callout gaya GitHub (`> [!NOTE]` dll.) jalan di dua-duanya. Container VitePress (`::: info` dll.) hanya jalan di VitePress.
- Reference `id`/`name` di HTML dalam satu halaman harus unik.

---

## 1. Frontmatter (YAML)

```md
---
layout: home
title: Hotel Knowledge
hero:
  name: Hotel Knowledge
  text: Panduan operasional hotel
---
```

> Catatan: frontmatter tidak dirender sebagai konten — dipakai VitePress untuk konfigurasi halaman (layout, judul, hero, dll).

---

## 2. Heading

```md
# H1
## H2
### H3
#### H4
```

Hasil:

# H1
## H2
### H3
#### H4

---

## 3. Horizontal Rule

```md
Pemisah bagian:

---
```

Hasil:

Pemisah bagian:

---

## 4. Bold & Italic

```md
**Tebal** dan *miring*.
```

Hasil:

**Tebal** dan *miring*.

---

## 5. Inline Code

```md
Gunakan `useData()` dari VitePress.
```

Hasil:

Gunakan `useData()` dari VitePress.

---

## 6. Unordered List

```md
- Mise en place
- Service execution
- Closing procedures
```

Hasil:

- Mise en place
- Service execution
- Closing procedures

---

## 7. Ordered List

```md
1. Terima tamu
2. Antarkan ke meja
3. Ambil pesanan
```

Hasil:

1. Terima tamu
2. Antarkan ke meja
3. Ambil pesanan

---

## 8. Checklist

```md
- [x] Setup meja
- [ ] Briefing tim
- [ ] Cek stok bar
```

Hasil:

- [x] Setup meja
- [ ] Briefing tim
- [ ] Cek stok bar

---

## 9. Blockquote

```md
> Panduan operasional harian restoran.
```

Hasil:

> Panduan operasional harian restoran.

---

## 10. Callout (cross-platform)

Gunakan gaya GitHub. Jalan di VitePress & Obsidian.

```md
> [!NOTE] Info
> File service dulu sebelum membuka restoran.

> [!TIP] Tips
> Gunakan jigger untuk mengukur minuman.

> [!IMPORTANT] Penting
> Patuhi SOP kebersihan.

> [!WARNING] Peringatan
> Waspada area licin saat pembersihan.

> [!CAUTION] Bahaya
> Jauhkan bahan kimia dari makanan.
```

Hasil:

> [!NOTE] Info
> File service dulu sebelum membuka restoran.

> [!TIP] Tips
> Gunakan jigger untuk mengukur minuman.

> [!IMPORTANT] Penting
> Patuhi SOP kebersihan.

> [!WARNING] Peringatan
> Waspada area licin saat pembersihan.

> [!CAUTION] Bahaya
> Jauhkan bahan kimia dari makanan.

---

## 11. Accordion (collapsible)

Pengganti `::: details` — native `<details>` bekerja di dua platform.

```html
<details class="acc">
  <summary>Prosedur Pembukaan</summary>
  <div class="details-content">
    <p>1. Nyalakan lampu & AC.</p>
    <p>2. Cek kebersihan area.</p>
  </div>
</details>
```

Hasil:

<details class="acc">
  <summary>Prosedur Pembukaan</summary>
  <div class="details-content">
    <p>1. Nyalakan lampu & AC.</p>
    <p>2. Cek kebersihan area.</p>
  </div>
</details>

---

## 12. Steps

Pengganti `:::steps` — daftar bernomor dengan badge bulat.

```html
<ol class="steps">
  <li><strong>Persiapan</strong><br>Mise en place, cek alat & bahan.</li>
  <li><strong>Pelayanan</strong><br>Terima tamu, ambil pesanan.</li>
  <li><strong>Penutupan</strong><br>Rapikan area, tutup kasir.</li>
</ol>
```

Hasil:

<ol class="steps">
  <li><strong>Persiapan</strong><br>Mise en place, cek alat & bahan.</li>
  <li><strong>Pelayanan</strong><br>Terima tamu, ambil pesanan.</li>
  <li><strong>Penutupan</strong><br>Rapikan area, tutup kasir.</li>
</ol>

> Untuk item bertingkat: gunakan `<ol>` bersarang di dalam `<li>`, atau pisahkan paragraf dengan `<br>`.

---

## 13. Tabs

Pengganti `::: tabs` — CSS-only, tanpa JavaScript.

```html
<div class="tabs">
  <input type="radio" name="t1" id="t1a" checked>
  <input type="radio" name="t1" id="t1b">
  <div class="tab-labels">
    <label for="t1a">Code</label>
    <label for="t1b">View</label>
  </div>
  <div class="tab-panel">Isi tab Code di sini.</div>
  <div class="tab-panel">Isi tab View di sini.</div>
</div>
```

Hasil:

<div class="tabs">
  <input type="radio" name="t1" id="t1a" checked>
  <input type="radio" name="t1" id="t1b">
  <div class="tab-labels">
    <label for="t1a">Code</label>
    <label for="t1b">View</label>
  </div>
  <div class="tab-panel">Isi tab Code di sini.</div>
  <div class="tab-panel">Isi tab View di sini.</div>
</div>

> Aturan:
> - `name` / `id` wajib **unik per grup**. Grup kedua: `name="t2"`, `id="t2a"`, `id="t2b"`, dst.
> - Urutan wajib: semua `<input>` dulu, lalu `.tab-labels`, lalu `.tab-panel`.
> - Maksimal 5 tab per grup.

---

## 14. Tabel

```md
| Item | Keterangan |
| :--- | :--- |
| Kopi | Disajikan panas |
| Teh | Disajikan hangat |
```

Hasil:

| Item | Keterangan |
| :--- | :--- |
| Kopi | Disajikan panas |
| Teh | Disajikan hangat |

---

## 15. Link

```md
[Dokumentasi VitePress](https://vitepress.dev)
```

Hasil:

[Dokumentasi VitePress](https://vitepress.dev)

---

## 16. Referensi / Sitasi

Gunakan accordion (`<details>`) untuk menyembunyikan daftar referensi.

```html
<p>Sumber utama [[1]](#ref-1).</p>

<details class="acc">
  <summary>Lihat Referensi</summary>
  <div class="details-content">
    <ol>
      <li><a id="ref-1"></a><a href="https://ehl.edu">EHL Hospitality Insights</a></li>
      <li><a id="ref-2"></a><a href="https://vitepress.dev">VitePress Docs</a></li>
    </ol>
  </div>
</details>
```

Hasil:

<p>Sumber utama [[1]](#ref-1).</p>

<details class="acc">
  <summary>Lihat Referensi</summary>
  <div class="details-content">
    <ol>
      <li><a id="ref-1"></a><a href="https://ehl.edu">EHL Hospitality Insights</a></li>
      <li><a id="ref-2"></a><a href="https://vitepress.dev">VitePress Docs</a></li>
    </ol>
  </div>
</details>

---

## 17. Gambar (Markdown)

```md
![Restoran](https://picsum.photos/seed/hotel-restaurant/800/400)
```

Hasil:

![Restoran](https://picsum.photos/seed/hotel-restaurant/800/400)

---

## 18. Gambar (HTML `img-full`)

```html
<img class="img-full" src="https://picsum.photos/seed/hotel-bar/800/400" alt="Bar hotel">
```

Hasil:

<img class="img-full" src="https://picsum.photos/seed/hotel-bar/800/400" alt="Bar hotel">

---

## 19. Code Fence (backtick 3)

```md
```js{2}
const sambutan = 'Halo';
console.log(sambutan);
```
```

Hasil:

```js{2}
const sambutan = 'Halo';
console.log(sambutan);
```

---

## 20. Code Fence (backtick 4)

Untuk menampilkan fence di dalam fence, pakai pembungkus 4 backtick.

```md
````md
```md
Blok kode di dalam markdown.
```
````
```

Hasil:

````md
```md
Blok kode di dalam markdown.
```
````
```

---

## Catatan Akhir

- Gunakan CSS snippet `vitepress-components.css` di Obsidian agar tampilan steps/accordion/tabs cocok.
- Untuk konten halaman asli: ganti `:::steps` → `<ol class="steps">`, `::: details` → `<details class="acc">`, dan `::: tabs` → `<div class="tabs">`.
- Jangan menaruh markdown mentah di dalam blok HTML; gunakan tag HTML.
