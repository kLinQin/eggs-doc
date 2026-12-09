# Referensi Markdown

Kumpulan elemen markdown yang tersedia di vault ini.
Setiap elemen ditampilkan dalam dua tab: **preview** (hasil render) dan **code** (sumber).

## MD Kustom

Elemen markdown kustom yang membutuhkan plugin atau pengaturan khusus.

## Tabs

````md
```tabs
tab: Ringkasan
Ringkasan singkat di sini.

tab: Detail
Detail lengkap di sini.
```
````

## Callout

### Info

````tabs
tab: preview
> [!INFO]
> Kopi robusta punya kadar kafein lebih tinggi.

tab: code
```md
> [!INFO]
> Kopi robusta punya kadar kafein lebih tinggi.
```
````

### Tip

````tabs
tab: preview
> [!TIP]
> Gunakan air bersuhu 90–95°C.

tab: code
```md
> [!TIP]
> Gunakan air bersuhu 90–95°C.
```
````

### Important

````tabs
tab: preview
> [!IMPORTANT]
> Simpan biji kopi di wadah kedap udara.

tab: code
```md
> [!IMPORTANT]
> Simpan biji kopi di wadah kedap udara.
```
````

### Warning

````tabs
tab: preview
> [!WARNING]
> Jangan pakai air mendidih untuk green tea.

tab: code
```md
> [!WARNING]
> Jangan pakai air mendidih untuk green tea.
```
````

### Caution

````tabs
tab: preview
> [!CAUTION]
> Hati-hati, susu bisa menggumpal jika kena asam.

tab: code
```md
> [!CAUTION]
> Hati-hati, susu bisa menggumpal jika kena asam.
```
````

### Question

````tabs
tab: preview
> [!QUESTION]
> Kenapa espresso pakai gelas kecil?

tab: code
```md
> [!QUESTION]
> Kenapa espresso pakai gelas kecil?
```
````

### Note

````tabs
tab: preview
> [!NOTE]
> Teh hitam difermentasi penuh.

tab: code
```md
> [!NOTE]
> Teh hitam difermentasi penuh.
```
````

### Summary

````tabs
tab: preview
> [!SUMMARY]
> Intinya: rasa kopi dipengaruhi asal, roasting, dan seduhan.

tab: code
```md
> [!SUMMARY]
> Intinya: rasa kopi dipengaruhi asal, roasting, dan seduhan.
```
````

### Example

````tabs
tab: preview
> [!EXAMPLE]
> Contoh: cold brew dibuat dengan perendaman 12–24 jam.

tab: code
```md
> [!EXAMPLE]
> Contoh: cold brew dibuat dengan perendaman 12–24 jam.
```
````

### Success

````tabs
tab: preview
> [!SUCCESS]
> Ekstraksi berhasil, crema terbentuk sempurna.

tab: code
```md
> [!SUCCESS]
> Ekstraksi berhasil, crema terbentuk sempurna.
```
````

### Quote

````tabs
tab: preview
> [!QUOTE]
> "Kopi adalah bahasa universal." — Anonim

tab: code
```md
> [!QUOTE]
> "Kopi adalah bahasa universal." — Anonim
```
````

### Abstract

````tabs
tab: preview
> [!ABSTRACT]
> Fermentasi mengubah gula menjadi alkohol dan karbon dioksida.

tab: code
```md
> [!ABSTRACT]
> Fermentasi mengubah gula menjadi alkohol dan karbon dioksida.
```
````

### Danger

````tabs
tab: preview
> [!DANGER]
> Jangan minum jika alergi kacang.

tab: code
```md
> [!DANGER]
> Jangan minum jika alergi kacang.
```
````

### Cite

````tabs
tab: preview
> [!CITE]
> Ninemeier and Hayes (2006), *Restaurant Operations Management*.

tab: code
```md
> [!CITE]
> Ninemeier and Hayes (2006), *Restaurant Operations Management*.
```
````

### Todo

````tabs
tab: preview
> [!TODO]
> - [ ] Tambahkan foto produk
> - [ ] Update harga

tab: code
```md
> [!TODO]
> - [ ] Tambahkan foto produk
> - [ ] Update harga
```
````

### Bug

````tabs
tab: preview
> [!BUG]
> Crema terlalu tipis — cek ukuran gilingan.

tab: code
```md
> [!BUG]
> Crema terlalu tipis — cek ukuran gilingan.
```
````

### Failure

````tabs
tab: preview
> [!FAILURE]
> Batch ini gagal: suhu fermentasi terlalu tinggi.

tab: code
```md
> [!FAILURE]
> Batch ini gagal: suhu fermentasi terlalu tinggi.
```
````

### Accordion (Callout Collapsible)

````tabs
tab: preview
> [!NOTE]- Ringkasan
> Klik untuk membuka detail.

tab: code
```md
> [!NOTE]- Ringkasan
> Klik untuk membuka detail.
```
````

### Fenced Blocks Kustom

### Mermaid

`````tabs
tab: preview
```mermaid
graph TD
    A[Mulai] --> B{Selesai?}
    B -->|Ya| C[Selesai]
    B -->|Tidak| A
```

tab: code
````md
```mermaid
graph TD
    A[Mulai] --> B{Selesai?}
    B -->|Ya| C[Selesai]
    B -->|Tidak| A
```
````
`````

### Chart Bar

`````tabs
tab: preview
```chart
type: bar
labels: [Es Kopi, Teh, Jus]
series:
  - title: Penjualan
    data: [120, 80, 150]
width: 80%
labelColors: false
fill: false
beginAtZero: true
bestFit: false
```

tab: code
````md
```chart
type: bar
labels: [Es Kopi, Teh, Jus]
series:
  - title: Penjualan
    data: [120, 80, 150]
width: 80%
labelColors: false
fill: false
beginAtZero: true
bestFit: false
```
````
`````

### Chart Pie

`````tabs
tab: preview
```chart
type: pie
labels: [Kopi, Teh, Jus]
series:
  - data: [40, 25, 35]
width: 80%
labelColors: false
```

tab: code
````md
```chart
type: pie
labels: [Kopi, Teh, Jus]
series:
  - data: [40, 25, 35]
width: 80%
labelColors: false
```
````
`````

### Chart Scatter

`````tabs
tab: preview
```chart
type: scatter
series:
  - title: Suhu vs Waktu
    data:
      - x: 0
        y: 20
      - x: 5
        y: 60
tension: 0
width: 80%
labelColors: false
fill: false
beginAtZero: true
bestFit: false
```

tab: code
````md
```chart
type: scatter
series:
  - title: Suhu vs Waktu
    data:
      - x: 0
        y: 20
      - x: 5
        y: 60
tension: 0
width: 80%
labelColors: false
fill: false
beginAtZero: true
bestFit: false
```
````
`````

### Steps

`````tabs
tab: preview
```steps
+ Persiapan
+ Siapkan bahan-bahan.
+ Masak
+ Masak dengan api kecil selama 10 menit.
```

tab: code
````md
```steps
+ Persiapan
+ Siapkan bahan-bahan.
+ Masak
+ Masak dengan api kecil selama 10 menit.
```
````
`````

### Timeline

`````tabs
tab: preview
```timeline
+ 2024-01-15
+ Peluncuran menu baru
+ Menu musiman diluncurkan.
+ 2024-02-01
+ Evaluasi
+ Data penjualan dievaluasi.
```

tab: code
````md
```timeline
+ 2024-01-15
+ Peluncuran menu baru
+ Menu musiman diluncurkan.
+ 2024-02-01
+ Evaluasi
+ Data penjualan dievaluasi.
```
````
`````

### Diff

````diff
Judul: Resep v1 vs v2
+ 200g gula
- 150g gula
  Campur semua bahan

  ```js
  const x = 1;
  ```
````

## MD Biasa

Markdown standar yang didukung bawaan (tanpa plugin khusus).

### Teks

### Bold

````tabs
tab: preview
**teks tebal**

tab: code
```md
**teks tebal**
```
````

### Italic

````tabs
tab: preview
*teks miring*

tab: code
```md
*teks miring*
```
````

### Heading

````tabs
tab: preview
## Judul Section

tab: code
```md
## Judul Section
```
````

### Highlight (Mark)

````tabs
tab: preview
==teks tersorot==

tab: code
```md
==teks tersorot==
```
````

### Subscript

````tabs
tab: preview
H~2~O

tab: code
```md
H~2~O
```
````

### Superscript

````tabs
tab: preview
E = mc^2^

tab: code
```md
E = mc^2^
```
````

## Fenced Block

### Code Block

`````tabs
tab: preview
```python
def halo():
    print("Halo!")
```

tab: code
````md
```python
def halo():
    print("Halo!")
```
````
`````

## Lainnya

### Table

````tabs
tab: preview
| Minuman | Kategori | Kalori |
| --- | --- | --- |
| Es Kopi | Kopi | 120 |
| Teh Tarik | Teh | 180 |

tab: code
```md
| Minuman | Kategori | Kalori |
| --- | --- | --- |
| Es Kopi | Kopi | 120 |
| Teh Tarik | Teh | 180 |
```
````

### Tasklist

````tabs
tab: preview
- [ ] Beli biji kopi
- [x] Giling biji kopi
- [ ] Seduh espresso

tab: code
```md
- [ ] Beli biji kopi
- [x] Giling biji kopi
- [ ] Seduh espresso
```
````

### List Bullet

````tabs
tab: preview
### Peralatan
- Timbangan digital
- Grinder
- Mesin espresso

tab: code
```md
### Peralatan
- Timbangan digital
- Grinder
- Mesin espresso
```
````

### List Numbered

````tabs
tab: preview
### Langkah
1. Panaskan mesin.
2. Giling kopi.
3. Ekstraksi espresso.

tab: code
```md
### Langkah
1. Panaskan mesin.
2. Giling kopi.
3. Ekstraksi espresso.
```
````

### Footnote

````tabs
tab: preview
Kopi robusta[^1] punya rasa lebih pahit.

[^1]: Coffea canephora, tumbuh di dataran rendah.

tab: code
```md
Kopi robusta[^1] punya rasa lebih pahit.

[^1]: Coffea canephora, tumbuh di dataran rendah.
```
````

### Image

````tabs
tab: preview
![Espresso](/images/espresso.webp)

tab: code
```md
![Espresso](/images/espresso.webp)
```
````

### LaTeX Block

````tabs
tab: preview
$$
E = mc^2
$$

tab: code
```md
$$
E = mc^2
$$
```
````

### LaTeX Inline

````tabs
tab: preview
Rumus energi adalah $E = mc^2$.

tab: code
```md
Rumus energi adalah $E = mc^2$.
```
````

### LaTeX Matrix

````tabs
tab: preview
$$
\begin{pmatrix}
a & b \\
c & d
\end{pmatrix}
$$

tab: code
```md
$$
\begin{pmatrix}
a & b \\
c & d
\end{pmatrix}
$$
```
````

