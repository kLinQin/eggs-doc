# Markdown Component Template

Template referensi lengkap elemen Markdown + ekstensi VitePress (dari hasil scan seluruh file `.md` di repo). Setiap komponen punya 2 tab: **Code** (sintaks) dan **View** (hasil render). Salin pola yang dibutuhkan ke halaman masing-masing.

---

## 1. Frontmatter

::: tabs
::: tab Code
```yaml
---
layout: home
title: Hotel Knowledge
hero:
  name: Hotel Knowledge
  text: Panduan operasional hotel
---
```
:::

::: tab View
Tidak dirender sebagai konten — dipakai VitePress untuk konfigurasi halaman (layout, judul, hero, features, dll).
:::
:::

## 2. Heading

::: tabs
::: tab Code
```md
# H1
## H2
### H3
#### H4
```
:::

::: tab View
# H1
## H2
### H3
#### H4
:::
:::

## 3. Horizontal Rule

::: tabs
::: tab Code
```md
Pemisah bagian:

---
```
:::

::: tab View
Pemisah bagian:

---
:::
:::

## 4. Bold & Italic

::: tabs
::: tab Code
```md
**Tebal** dan *miring*.
```
:::

::: tab View
**Tebal** dan *miring*.
:::
:::

## 5. Inline Code

::: tabs
::: tab Code
```md
Gunakan `useData()` dari VitePress.
```
:::

::: tab View
Gunakan `useData()` dari VitePress.
:::
:::

## 6. Unordered List

::: tabs
::: tab Code
```md
- Mise en place
- Service execution
- Closing procedures
```
:::

::: tab View
- Mise en place
- Service execution
- Closing procedures
:::
:::

## 7. Ordered List

::: tabs
::: tab Code
```md
1. Terima tamu
2. Antarkan ke meja
3. Ambil pesanan
```
:::

::: tab View
1. Terima tamu
2. Antarkan ke meja
3. Ambil pesanan
:::
:::

## 8. Checklist

::: tabs
::: tab Code
```md
- [x] Setup meja
- [ ] Briefing tim
- [ ] Cek stok bar
```
:::

::: tab View
- [x] Setup meja
- [ ] Briefing tim
- [ ] Cek stok bar
:::
:::

## 9. Blockquote

::: tabs
::: tab Code
```md
> Panduan operasional harian restoran.
```
:::

::: tab View
> Panduan operasional harian restoran.
:::
:::

## 10. Callout (NOTE / TIP / IMPORTANT)

::: tabs
::: tab Code
```md
> [!NOTE] Info
> File service dulu sebelum membuka restoran.

> [!TIP] Tips
> Gunakan jigger untuk mengukur minuman.

> [!IMPORTANT] Penting
> Patuhi SOP kebersihan.
```
:::

::: tab View
> [!NOTE] Info
> File service dulu sebelum membuka restoran.

> [!TIP] Tips
> Gunakan jigger untuk mengukur minuman.

> [!IMPORTANT] Penting
> Patuhi SOP kebersihan.
:::
:::

## 11. Container VitePress (info / tip / warning / danger / details)

::: tabs
::: tab Code
```md
::: info
Ini kotak info.
:::

::: tip
Ini kotak tip.
:::

::: warning
Ini kotak peringatan.
:::

::: danger
Ini kotak bahaya.
:::

::: details
Ini konten yang bisa dibuka-tutup.
:::
```
:::

::: tab View
::: info
Ini kotak info.
:::

::: tip
Ini kotak tip.
:::

::: warning
Ini kotak peringatan.
:::

::: danger
Ini kotak bahaya.
:::

::: details
Ini konten yang bisa dibuka-tutup.
:::
:::
:::

## 12. Steps Container

::: tabs
::: tab Code
```md
:::steps
1. Persiapan
2. Pelayanan
3. Penutupan
:::
```
:::

::: tab View
:::steps
1. Persiapan
2. Pelayanan
3. Penutupan
:::
:::
:::

## 13. Tabs Container

::: tabs
::: tab Code
```md
::: tabs
::: tab Code
Isi kode di sini.
:::
::: tab View
Hasil tampilan di sini.
:::
:::
```
:::

::: tab View
::: tabs
::: tab Code
Isi kode di sini.
:::
::: tab View
Hasil tampilan di sini.
:::
:::
:::
:::

## 14. Tabel

::: tabs
::: tab Code
```md
| Item | Keterangan |
| :--- | :--- |
| Kopi | Disajikan panas |
| Teh | Disajikan hangat |
```
:::

::: tab View
| Item | Keterangan |
| :--- | :--- |
| Kopi | Disajikan panas |
| Teh | Disajikan hangat |
:::
:::

## 15. Link

::: tabs
::: tab Code
```md
[Dokumentasi VitePress](https://vitepress.dev)
```
:::

::: tab View
[Dokumentasi VitePress](https://vitepress.dev)
:::
:::

## 16. Referensi / Sitasi

::: tabs
::: tab Code
```md
Sumber utama [[1]](#ref-1).

::: details Lihat Referensi
1. <a id="ref-1"></a>[EHL Hospitality Insights](https://ehl.edu)
:::
```
:::

::: tab View
Sumber utama [[1]](#ref-1).

::: details Lihat Referensi
1. <a id="ref-1"></a>[EHL Hospitality Insights](https://ehl.edu)
:::
:::
:::

## 17. Gambar (Markdown)

::: tabs
::: tab Code
```md
![Restoran](https://picsum.photos/seed/hotel-restaurant/800/400)
```
:::

::: tab View
![Restoran](https://picsum.photos/seed/hotel-restaurant/800/400)
:::
:::

## 18. Gambar (HTML `img-full`)

::: tabs
::: tab Code
```html
<img class="img-full" src="https://picsum.photos/seed/hotel-bar/800/400" alt="Bar hotel">
```
:::

::: tab View
<img class="img-full" src="https://picsum.photos/seed/hotel-bar/800/400" alt="Bar hotel">
:::
:::

## 19. Code Fence (backtick 3 + highlight baris)

::: tabs
::: tab Code
````md
```js{2}
const sambutan = 'Halo';
console.log(sambutan);
```
````
:::

::: tab View
```js{2}
const sambutan = 'Halo';
console.log(sambutan);
```
:::
:::

## 20. Nested Code Fence (backtick 4)

::: tabs
::: tab Code
````md
```md
Blok kode di dalam markdown.
```
````
:::

::: tab View
````md
```md
Blok kode di dalam markdown.
```
````
:::
:::
