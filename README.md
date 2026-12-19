# Poincaré Conjecture 3D

Laboratorium topologi interaktif berbasis Three.js untuk presentasi Komandro. Lima adegan menyusun alur dari loop di bola dan donat, ke intuisi Ricci flow, proyeksi S3, lalu surgery. Demo ini membantu membayangkan pertanyaan Poincaré; demo ini bukan bukti.

## Kenapa proyek ini

Pertanyaannya sederhana untuk dilihat: bisakah setiap loop menyusut menjadi titik? Bola dan torus memberi intuisi 2D yang mudah dibandingkan. Adegan berikutnya memperlihatkan ide geometri yang membawa Perelman menuju penyelesaian. Topik ini cocok sebagai pengantar topologi karena pertanyaannya visual, sementara pembuktiannya menghubungkan topologi dengan geometri dan aliran Ricci.

## Jalankan offline

Klik dua kali `index.html`, atau jalankan server lokal dari folder proyek:

```sh
python3 -m http.server 8000
```

Buka `http://localhost:8000`. Three.js r147 ada di `lib/three.min.js`; tidak ada build step, paket npm, font daring, atau referensi jaringan yang dipakai aplikasi saat berjalan. File aplikasi juga dapat di-host di GitHub Pages.

## Fitur dan kontrol

- **1–5** memilih preset; **N** menuju preset berikutnya.
- **Spasi** putar/jeda animasi; **R** mengulang adegan aktif; **0** mengembalikan bola dan kamera awal.
- **P** mengaktifkan Mode Presenter; **F** fullscreen; **T** timer 75 detik; **S** membuka catatan sains; **Esc** menutup modal atau presenter.
- Seret untuk mengorbit, roda mouse/pinch untuk zoom. Mode **Geser loop** mengubah slider dengan seretan vertikal.
- Slider mengendalikan kontraksi loop, waktu Ricci flow ilustratif, irisan proyeksi S3, atau penyempitan dan surgery skematis.
- Tampilan sentuh memiliki kontrol bawah. Tombol **Kontrol demo** dapat menciutkan panel pada layar kecil.
- Preferensi `prefers-reduced-motion` menghentikan animasi otomatis; tombol putar tetap tersedia.

## Batas visualisasi

Poincaré Conjecture menyatakan bahwa setiap manifold 3D tertutup dan simply connected homeomorfik dengan S3. S3 adalah bola satuan berdimensi 3 di ruang 4D, sehingga adegan ini hanya menunjukkan proyeksi stereografis beberapa serat lingkaran. Donat adalah analogi permukaan 2D, bukan contoh penyangkal dalam dimensi 3. Bentuk bumpy, ukuran indikator, proyeksi S3, loop, dan surgery di layar adalah model visual kualitatif; tidak menghitung kurvatur geometris, tidak menjalankan Ricci flow numerik, dan tidak merepresentasikan konstruksi surgery Perelman secara presisi. Label “Model intuisi, bukan bukti” selalu tampil.

## Urutan demo 75 detik

| Waktu | Aksi | Kalimat utama |
|---|---|---|
| 00–06 | Tampilkan bola dan loop emas. | “Poincaré bertanya: bisakah setiap loop menyusut menjadi titik?” |
| 06–17 | Gerakkan slider bola ke kanan. | “Pada permukaan bola, loop ini mengerut sampai menjadi titik.” |
| 17–29 | Tekan **2**, kecilkan loop emas, tunjukkan loop merah. | “Di donat, analogi 2D, loop yang melingkari lubang tetap tersangkut.” |
| 29–42 | Tekan **3**, gerakkan slider waktu. | “Hamilton memperkenalkan Ricci flow: intuisi geometri yang menyebarkan kelengkungan.” |
| 42–53 | Tekan **4**, geser irisan dan putar. | “S3 berada di empat dimensi; lingkaran ini adalah proyeksi ke ruang kita.” |
| 53–67 | Tekan **5**, gerakkan slider ke surgery. | “Perelman memahami singularitas dan memakai surgery agar aliran dapat berlanjut.” |
| 67–75 | Tekan **S** untuk pertanyaan atau **0** untuk reset. | “Pada 2002–2003 Perelman membuktikan geometrisasi, yang mencakup Poincaré.” |

### Naskah presentasi (sekitar 75 detik)

“Poincaré mengajukan pertanyaan ini pada 1904: bagaimana mengenali sebuah bola tiga dimensi dari pengukuran di dalamnya? Syarat yang ia temukan adalah simply connected: setiap loop bisa ditarik ke titik tanpa keluar dari ruang. Di permukaan bola, loop emas ini mengerut. Pada donat, analogi dua dimensinya, loop yang mengitari lubang tidak bisa mengerut. Pertanyaan aslinya tentang ruang tiga dimensi tertutup dan S3, yang berada di ruang empat dimensi, jadi layar hanya dapat memberi proyeksi.

Richard Hamilton memperkenalkan Ricci flow pada 1982. Bayangkan kelengkungan menyebar seperti panas; kesulitan matematisnya adalah munculnya singularitas. Dalam tiga preprint pada 2002 dan 2003, Grigori Perelman memahami singularitas dan Ricci flow dengan surgery. Hasilnya membuktikan geometrisasi Thurston, dan Poincaré menjadi kasus khususnya. Visual ini hanya intuisi—bukan bukti.”

## Audit akurasi

| Klaim yang tampil | Lokasi | Dasar / batas |
|---|---|---|
| Poincaré bertanya tentang loop/simple connectivity dan S3 berdimensi 3 di ruang 4D. | Modal, README, naskah | Press Release 10 Maret 2010, “Poincaré’s conjecture and Perelman’s proof”; Press Release mendeskripsikan S3 sebagai himpunan titik berjarak tetap dalam ruang 4D. |
| Bola dan donat memberi perbandingan loop yang dapat/tidak dapat dikecilkan. | Adegan 1–2, README, naskah | Analogi untuk permukaan 2D; Press Release dan pengantar volume. UI secara eksplisit menyebut donat sebagai analogi dimensi lebih rendah. |
| Hamilton mengembangkan Ricci flow sekitar 1982; analogi persamaan panas. | Modal, adegan 3, naskah | Press Release 10 Maret 2010, “Ricci Flow” dan “Richard Hamilton”; rumus tidak ditampilkan. |
| Singularitas menjadi kendala; Perelman memublikasikan tiga preprint pada 2002–2003 dan membuktikan geometrisasi, yang mengimplikasikan Poincaré. | Modal, adegan 5, README, naskah | Press Release 10 Maret 2010: “Geometrization”, “Ricci Flow”, “Perelman Announces a Solution”; CMI overview juga merangkum geometrisasi sebagai hasil Perelman. |
| Clay mengumumkan Perelman sebagai penerima Millennium Prize pada 2010; ia menolak hadiah. | Modal | Press Release volume, bagian hadiah/pengumuman; penolakan dikonfirmasi oleh CMI, “Poincaré Chair” (2014). |
| Manifold, simply connected, dan homeomorfik diberi definisi awam. | Modal, batas visual di README | Definisi diringkas sebagai istilah topologi dasar; klaim teorema sendiri mengikuti Press Release dan pernyataan konjektur dalam volume. |
| Model bukan bukti; indikator hanya relatif; proyeksi dan surgery bersifat skematis. | Label layar, modal, README | Keterangan tentang perangkat visual ini, bukan klaim hasil matematika. Tidak menyatakan animasi sebagai simulasi numerik atau pembuktian. |

**Patokan:** *The Poincaré Conjecture*, Clay Mathematics Proceedings Vol. 19, editor James Carlson (AMS/CMI, 2014), terutama Preface dan Press Release 10 Maret 2010: History and Background, Geometrization, Ricci Flow, Richard Hamilton, dan Perelman Announces a Solution. PDF patokan tidak ada di lampiran repo; klaim dicocokkan dengan edisi digital resmi CMI. Rujukan ringkas: [volume dan PDF di CMI](https://www.claymath.org/resource/the-poincare-conjecture/), [overview Poincaré di CMI](https://www.claymath.org/millennium/poincare-conjecture/), [catatan CMI tentang penolakan hadiah](https://www.claymath.org/news/poincare-chair-2/).

## Audit dan pemeriksaan

- Pustaka lokal: Three.js r147 global build, 607.784 byte, header lisensi MIT; diambil dari `https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js`.
- Referensi jaringan runtime dalam HTML/CSS/JS: **0**. Link sumber hanya ada di README; aplikasi tetap berfungsi offline.
- Pemeriksaan statis: `node --check main.js`, delimiter CSS seimbang, dan HTML lolos parser standar.
- Pemeriksaan browser manual di Codex in-app browser (680×800): WebGL tampil; lima preset, slider Ricci dan surgery, Putar/Jeda, R, N, 0 ketika slider fokus, mode Geser Loop/drag, P/Esc, T, dan modal S/Esc diperiksa. Adegan dan modal ditinjau lewat screenshot browser.
- Batas QA: screenshot browser tidak tersedia sebagai berkas lokal, jadi `screenshots/` tidak berisi gambar. Uji viewport 1920×1080 dan 1366×768, pinch sentuh, DevTools console, dan hasil fullscreen F belum diverifikasi. Tidak ada klaim bahwa console bersih.

## Catatan demo

- Repo yang disarankan: `poincare-topology-lab`.
- Pesan commit yang disarankan: `Build interactive Poincare topology lab`.
