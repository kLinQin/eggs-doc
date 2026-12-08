# non-alcohol

## Referensi Lengkap Markdown Obsidian

> [!quote] Moto
> Dari judul besar sampai tanda baca terkecil, markdown adalah bahasa catatanmu.

> [!info] Cara pakai
> Ini bukan artikel, melainkan kamus. Setiap bagian menampilkan sintaks, lalu contoh nyata, lalu penjelasan kapan memakainya. Salin cuplikan kode langsung ke catatanmu.

## 1. Heading (Judul)

Heading membentuk hierarki dokumen: satu `#` adalah judul utama, enam `######` adalah level terkecil. Obsidian otomatis membuat daftar isi dari heading jika kamu mengaktifkan plugin Outline.

Sintaks:
```md
# Heading 1
## Heading 2
### Heading 3
#### Heading 4
##### Heading 5
###### Heading 6
```

Tabel pemakaian:
| Level | Pemakaian |
|---|---|
| `#` | Judul dokumen, cukup satu per file |
| `##` | Bagian besar |
| `###` | Sub-bagian |
| `####` sampai `######` | Detail kecil |

> [!tip] Link ke heading
> Kamu bisa menautkan langsung ke heading mana pun: `[[nama-catatan#Heading 2]]` atau di dalam file yang sama: `[[#Heading 2]]`.

## 2. Paragraf & Pemformatan Teks Dasar

### Paragraf
Tulis teks biasa. Baris kosong memisahkan dua paragraf. Satu baris baru tanpa baris kosong tidak membuat paragraf baru.

Sintaks:
Ini paragraf pertama. Lanjutkan menulis di baris yang sama.

Ini paragraf kedua, dipisahkan oleh satu baris kosong.

### Baris baru
Untuk pindah baris di dalam paragraf yang sama, akhiri baris dengan dua spasi, atau gunakan `<br>`.

Sintaks:
Baris pertama dengan dua spasi di akhir  
Baris kedua.

Baris pertama dengan tag HTML<br>
Baris kedua.

### Kutipan (Blockquote)
Gunakan `>` di awal baris. Kutipan bisa bersarang dengan `>>`.

Sintaks:
> Ini kutipan.
> Lanjutan kutipan.

> Level satu
>> Level dua

### Komentar tersembunyi
Teks di dalam `%%` tidak akan terlihat dalam mode membaca, tapi tetap ada di sumber.

Sintaks:
%% Ini komentar tersembunyi, tidak muncul saat membaca %%

## 3. Penekanan & Gaya Teks (Inline)

Ini elemen paling kecil yang hidup di dalam satu baris teks.

| Gaya | Sintaks | Hasil |
|---|---|---|
| Miring | `*teks*` atau `_teks_` | *teks* |
| Tebal | `**teks**` | **teks** |
| Tebal + miring | `***teks***` | ***teks*** |
| Coret | `~~teks~~` | ~~teks~~ |
| Sorot | `==teks==` | ==teks== |
| Subskrip | `H~2~O` | H~2~O |
| Superskrip | `x^2^` | x^2^ |
| Kode inline | `` `teks` `` | `teks` |
| Emoji | `:rocket:` | 🚀 |
| Tombol keyboard | `<kbd>Ctrl</kbd>` | <kbd>Ctrl</kbd> |

Contoh:
**Ini tebal**, *ini miring*, dan ***ini dua-duanya***.
~~Ini tercoret~~ dan ==ini disorot==.
Rumus air adalah H~2~O dan luasnya x^2^.
Tekan <kbd>Ctrl</kbd> + <kbd>S</kbd> untuk menyimpan.

> [!warning] Jaga tanda baca
> Spasi setelah tanda bintang bisa memutus gaya. `Hello * world*` tidak akan menjadi miring karena spasi setelah `*`.

## 4. Daftar (List)

### Daftar tidak berurutan
Sintaks:
- Item satu
- Item dua
  - Sub-item (2 spasi menjorok)
  - Sub-item lain
- Item tiga

### Daftar berurutan
Sintaks:
1. Pertama
2. Kedua
3. Ketiga

> [!tip] Angka otomatis
> Obsidian menghitung ulang angka otomatis. Kamu boleh menulis `1.` untuk semua baris; hasilnya tetap 1, 2, 3.

### Daftar campuran
Sintaks:
1. Langkah satu
   - Detail tambahan
   - Detail lain
2. Langkah dua

### Daftar tugas (Checklist)
Sintaks:
- [ ] Belum selesai
- [x] Sudah selesai
- [ ] Tugas ketiga

> [!info] Checklist interaktif
> Checklist bisa diklik langsung di mode membaca. Untuk menampilkan progres di catatan lain, gunakan query `TASKS` atau plugin Tasks.

## 5. Callout (Fitur Khas Obsidian)

Callout adalah kotak sorotan yang dimulai dengan `> [!tipe]`. Enam tipe yang kamu pakai:

| Tipe | Warna umum | Fungsi |
|---|---|---|
| `[!note]` | Biru | Catatan biasa |
| `[!info]` | Biru cerah | Informasi |
| `[!tip]` | Hijau | Tips |
| `[!warning]` | Kuning | Peringatan |
| `[!danger]` | Merah | Bahaya |
| `[!quote]` | Abu-abu | Kutipan |

Sintaks:
> [!note] Judul callout
> Isi callout ditulis setelah satu spasi.

> [!warning] Perhatikan
> Isi bisa multi-baris, dan tiap baris harus diawali `>`.

### Callout yang bisa dilipat
Tambahkan tanda `-` setelah tipe untuk membuat callout yang bisa dibuka-tutup. Pastikan ada satu baris kosong setelah judul sebelum isi.

Sintaks:
> [!note]- Judul yang bisa dilipat
> 
> Isi tersembunyi sampai diklik.

| Sintaks | Perilaku |
|---|---|
| `> [!note]` | Selalu terbuka |
| `> [!note]-` | Tertutup saat dibuka, bisa diklik |
| `> [!note]+` | Terbuka saat dibuka, bisa dilipat |

> [!info] Tipe lain yang ada di Obsidian
> Obsidian juga mengenal `abstract`, `summary`, `todo`, `success`, `question`, `failure`, `example`, `cite`, dan `bug`. Enam tipe di atas yang kamu gunakan adalah yang paling umum dan direkomendasikan agar konsisten.

## 6. Kode

### Blok kode
Apit kode dengan tiga backtick dan nama bahasa untuk syntax highlighting.

Sintaks:
```javascript
console.log("Halo dunia");
```

### Kode di dalam baris
Gunakan satu backtick di awal dan akhir.

Sintaks:
Gunakan `npm install` di terminal.

### Melarikan backtick di dalam kode
Jika kode yang ingin ditampilkan berisi tiga backtick, gunakan empat backtick sebagai pembungkus luar agar blok kode tidak tertutup lebih awal. Ini berguna saat mendokumentasikan kode yang di dalamnya terdapat blok kode lain.

## 7. Tabel

Tabel dibangun dengan `|` untuk kolom dan `-` untuk baris pemisah.

Sintaks:
| Kolom 1 | Kolom 2 | Kolom 3 |
|----------|----------|----------|
| Isi A | Isi B | Isi C |
| Isi D | Isi E | Isi F |

### Perataan kolom
Sintaks:
| Kiri | Tengah | Kanan |
|:-----|:------:|------:|
| teks | teks | teks |

| Sintaks | Hasil |
|---|---|
| `:---` | Rata kiri |
| `:---:` | Rata tengah |
| `---:` | Rata kanan |
| `---` | Default, rata kiri |

> [!tip] Buat tabel dengan cepat
> Obsidian punya alat (ikon tabel di toolbar) untuk menyisipkan tabel tanpa menulis manual. Dalam mode sumber, tekan `Tab` di dalam sel terakhir untuk membuat baris baru.

## 8. Link

### Internal link (Wikilink)
Sintaks:
[[Nama Catatan]]
[[Nama Catatan|Teks Tampilan]]
[[Nama Catatan#Heading]]
[[Nama Catatan^Blok]]
[[Nama Catatan#Heading|Alias]]

| Sintaks | Fungsi |
|---|---|
| `[[Nama]]` | Link ke catatan |
| `[[Nama|Alias]]` | Link dengan teks berbeda |
| `[[Nama#Heading]]` | Link ke bagian catatan |
| `[[Nama^blok]]` | Link ke blok (tambahkan `^nama-blok` di akhir baris tujuan) |

### External link
Sintaks:
[Obsidian](https://obsidian.md)
https://obsidian.md
<https://obsidian.md>

### Anchor blok
Tandai baris tertentu dengan `^nama` agar bisa ditautkan.

Sintaks:
Ini adalah baris penting. ^penting

[[Nama Catatan^penting]]


> [!warning] Nama file harus tepat
> Nama file bersifat peka huruf besar-kecil tergantung sistem. Jika tautan gambar atau embed tidak muncul, periksa ejaan dan ekstensi.

## 10. Tag

Tag dimulai dengan `#` tanpa spasi. Tag bisa bersarang dengan garis miring.

Sintaks:
#resep
#resep/minuman
#resep/makanan/pembuka

> [!tip] Daftar semua tag
> Buka panel Tag di sidebar kiri untuk melihat semua tag dan menemukan catatan yang memakainya.

## 11. Catatan Kaki (Footnote)

Catatan kaki menuliskan sumber di bagian bawah halaman.

Sintaks:
Ini kalimat dengan sumber.[^1]

[^1]: Sumber detail pertama.

> [!note] Istilah
> Penanda `[^1]` menempel langsung setelah kata, tanpa spasi di antara. Definisi ditulis di mana saja, dan Obsidian otomatis memindahkannya ke bawah halaman.

## 12. Matematika (LaTeX)

### Inline
Sintaks:
Rumus $E = mc^2$ di dalam kalimat.

### Blok
Sintaks:
$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}
$$

### Command yang sering dipakai
| Sintaks | Hasil |
|---|---|
| `x^2` | pangkat |
| `x_1` | index |
| `\frac{a}{b}` | pecahan |
| `\sqrt{x}` | akar |
| `\alpha` | α |
| `\leq` | ≤ |
| `\sum` | ∑ |

## 13. Diagram Mermaid

Sintaks:
```mermaid
graph TD
    A[Mulai] --> B{Benarkah?}
    B -->|Ya| C[Lanjut]
    B -->|Tidak| D[Ulangi]
```

> [!info] Jenis diagram
> Mermaid mendukung flowchart, sequence diagram, class diagram, state diagram, ER diagram, timeline, dan pie chart. Aktifkan di pengaturan core plugin jika belum menyala.

## 14. Komentar & Meta

### Komentar tersembunyi
Sintaks:
%% Ini tidak akan tampil di mode membaca %%

### Kata kunci pencarian
| Sintaks | Fungsi |
|---|---|
| `[[#heading]]` | tautan heading |
| `![[catatan]]` | embed |
| `tag:#resep` | cari berdasarkan tag |
| `path:folder` | cari berdasarkan folder |

## 15. HTML (Lanjutan)

Obsidian mendukung sebagian besar HTML di dalam markdown.

Sintaks:
<details>
  <summary>Klik untuk membuka</summary>
  Isi tersembunyi di sini.
</details>

<div style="text-align:center">Teks di tengah</div>
<u>Garis bawah</u>

> [!warning] HTML dan mode Live Preview
> Beberapa tag HTML hanya merender penuh di mode membaca. Di Live Preview, tag dasar seperti `<b>` dan `<i>` tetap bekerja.

## 16. Karakter Khusus, Escaping & Spasi

### Melarikan karakter markdown
Awali dengan backslash `\` agar karakter tidak diinterpretasikan.

Sintaks:
\*bukan miring\*
\#bukan heading\#
$$
bukan link
$$

| Karakter | Hasil |
|---|---|
| `\*` | tanda bintang biasa |
| `\#` | tanda pagar biasa |
| `\-` | strip biasa (bukan bullet) |
| `\[` | kurung siku biasa |
| `\!` | tanda seru biasa |

### Spasi dan tanda tersembunyi
| Sintaks | Fungsi |
|---|---|
| `&nbsp;` | Spasi tidak terputus |
| `<br>` | Ganti baris |
| `&amp;` | Karakter `&` |
| `&lt;` / `&gt;` | `<` dan `>` |
| `\` | Escape karakter berikutnya |

### Karakter khusus yang sering terlihat
Sintaks:
&mdash;   ! strip panjang —
&ndash;    ! strip pendek –
&copy;     ! ©
&reg;      ! ®
&trade;    ! ™
&hellip;   ! …
&deg;      ! °
&micro;    ! µ

> [!tip] Cari simbol
> Gunakan `&nama;` untuk entitas HTML, atau gunakan emoji langsung dari papan ketik.

## 17. Template Lengkap (Contoh Gabungan)

Sintaks:
# Contoh Resep

> [!info] Ikhtisar
> Resep ini mencontohkan semua elemen markdown dalam satu halaman.

## Bahan

- [ ] 200 ml susu
- [ ] 30 ml sirup vanila
- [ ] 2 g kayu manis

## Cara Membuat

1. Panaskan susu sampai 70°C.
2. Tuang sirup, lalu taburi kayu manis.
3. Sajikan hangat.

## Tabel Nutrisi

| Komponen | Nilai |
|:--------|------:|
| Kalori | 150 kkal |
| Protein | 8 g |
| Gula | 20 g |

## Referensi

Sumber resep ini.[^4]

[^4]: Buku resep keluarga, halaman 12.

> [!tip] Variasi
> Tambahkan 5 ml madu untuk rasa lebih manis.

> [!warning] Perhatian
> Jangan sampai mendidih agar susu tidak pecah.


> [!note] Note
> Contoh callout note.

> [!info] Info
> Contoh callout info.

> [!tip] Tip
> Contoh callout tip.

> [!important] Important
> Contoh callout important.

> [!warning] Warning
> Contoh callout warning.

> [!caution] Caution
> Contoh callout caution.

> [!danger] Danger
> Contoh callout danger.

> [!quote] Quote
> Contoh callout quote.

> [!abstract] Abstract
> Contoh callout abstract.

> [!summary] Summary
> Contoh callout summary.

> [!todo] Todo
> Contoh callout todo.

> [!success] Success
> Contoh callout success.

> [!question] Question
> Contoh callout question.

> [!failure] Failure
> Contoh callout failure.

> [!example] Example
> Contoh callout example.

> [!cite] Cite
> Contoh callout cite.

> [!bug] Bug
> Contoh callout bug.



---

## Contoh Chart (Uji Render)

> Catatan: format ` ```chart ` adalah plugin Obsidian "Charts". Di situs VitePress blok ini tampil sebagai kode, bukan chart.

### Bar

```chart
type: bar
labels: [Jan, Feb, Mar, Apr, Mei, Jun]
series:
  - title: Penjualan (juta)
    data: [40, 55, 48, 70, 85, 92]
    color: "#0ea5e9"
  - title: Target
    data: [50, 50, 50, 50, 50, 50]
    color: "#94a3b8"
tension: 0.2
width: 80%
labelColors: false
fill: false
beginAtZero: true
bestFit: false
bestFitTitle: undefined
bestFitNumber: 0
```

### Line

```chart
type: line
labels: [Senin, Selasa, Rabu, Kamis, Jumat, Sabtu]
series:
  - title: Pengunjung
    data: [120, 150, 135, 180, 210, 260]
    color: "#f59e0b"
  - title: Transaksi
    data: [90, 110, 100, 140, 165, 200]
    color: "#8b5cf6"
tension: 0.3
width: 80%
labelColors: false
fill: false
beginAtZero: true
bestFit: false
bestFitTitle: undefined
bestFitNumber: 0
```

### Pie

```chart
type: pie
labels: [Kopi, Teh, Jus, Mocktail]
series:
  - data: [45, 30, 15, 25]
    color: ["#7c3aed", "#0ea5e9", "#f59e0b", "#10b981"]
width: 80%
labelColors: false
```

### Doughnut

```chart
type: doughnut
labels: [Sarapan, Makan Siang, Makan Malam, Camilan]
series:
  - data: [30, 40, 25, 15]
    color: ["#ef4444", "#3b82f6", "#22c55e", "#eab308"]
width: 80%
labelColors: false
```

### Radar

```chart
type: radar
labels: [Rasa, Harga, Kebersihan, Pelayanan, Suasana]
series:
  - title: Kafe A
    data: [4, 3, 5, 4, 3]
    color: "#8b5cf6"
  - title: Kafe B
    data: [3, 4, 4, 5, 4]
    color: "#f97316"
width: 80%
labelColors: false
fill: false
```

### PolarArea

```chart
type: polarArea
labels: [Appetizer, Main Course, Dessert, Minuman]
series:
  - data: [25, 35, 15, 25]
    color: ["#06b6d4", "#f43f5e", "#a3e635", "#eab308"]
width: 80%
labelColors: false
```

### Scatter

```chart
type: scatter
labels: [08.00, 10.00, 12.00, 14.00, 16.00, 18.00]
series:
  - title: Order per Jam
    data:
      - x: 8
        y: 12
      - x: 10
        y: 25
      - x: 12
        y: 40
      - x: 14
        y: 38
      - x: 16
        y: 30
      - x: 18
        y: 22
    color: "#22c55e"
tension: 0
width: 80%
labelColors: false
fill: false
beginAtZero: true
bestFit: false
```

