# AGENTS.md — Kontrak Kerja Agent GreenWaste

Dokumen ini adalah **kontrak proses repository** yang wajib dipatuhi semua agent.
Aturan ini berlaku untuk seluruh repository. Jika instruksi task bertentangan dengan
kontrak ini, hentikan pekerjaan dan laporkan `BLOCKED:` kepada manusia.

## 1. Prinsip Utama

- Kerjakan perubahan melalui pipeline **Planner → Executor → QC → Auditor → Reviewer**.
- Semua keputusan harus berdasarkan artefak di disk dan output perintah nyata, bukan klaim agent lain.
- Satu Executor hanya boleh mengerjakan **tepat satu Work Package (WP)** dalam satu giliran.
- Jangan memperluas scope, melakukan refactor sampingan, atau menambah dependency tanpa mandat WP.
- Jangan menebak requirement atau keputusan bisnis. Gunakan `BLOCKED:` bila keputusan manusia dibutuhkan.
- Jangan mengubah atau menghapus pekerjaan pengguna yang tidak terkait dengan WP.

## 2. Source of Truth dan Precedence

Baca sumber berikut sesuai urutan prioritas:

1. Instruksi eksplisit manusia pada task aktif.
2. `AGENTS.md` ini (kontrak proses).
3. Artefak PLAN aktif di `.work/PLAN_*.md` (scope dan lifecycle WP).
4. `.work/PRD.md` (requirement produk).
5. `.work/Architecture.md` (arsitektur dan batas layer).
6. `.work/Design.md` (design system dan aturan UI).
7. `.work/Schema.md` (tipe, state, dan kontrak data).
8. `.work/Rules.md` (konvensi implementasi).
9. `.work/INDEX.md` (maps index simbol kode).
10. Kode dan konfigurasi repository sebagai bukti kondisi aktual.
11. `README.md` sebagai dokumentasi umum; bukan sumber utama bila berbeda dari kode/PRD.

Jika dua sumber setingkat bertentangan dan precedence di atas tidak menyelesaikannya,
jangan memilih sendiri. Catat konflik dan laporkan `BLOCKED:`.

## 3. Artefak Lokal `.work/` — Jangan Pernah Commit

Seluruh direktori `.work/` adalah workspace lokal agent dan **bukan bagian delivery Git**.

Aturan keras:

- `.work/` wajib tetap tercantum sebagai `/.work/` di `.gitignore`.
- Dilarang menjalankan `git add -f .work/`.
- Dilarang stage, commit, atau push file apa pun dari `.work/`.
- Dilarang menghapus ignore `.work/` dari `.gitignore`.
- PLAN, FINDINGS, laporan QC, laporan Auditor, dan laporan Reviewer tetap ditulis di `.work/`, tetapi lokal-only.
- Sebelum commit/push, jalankan `git ls-files .work` dan pastikan output kosong.
- Bila `.work/` pernah ter-track, hentikan proses dan laporkan `BLOCKED:`; jangan menghapus history atau index Git tanpa persetujuan manusia.

## 4. Dokumen Wajib Dibaca

Sebelum merencanakan, mengimplementasikan, atau mengaudit task apa pun, baca:

```text
AGENTS.md
.work/INDEX.md
.work/PRD.md
.work/Architecture.md
.work/Design.md
.work/Schema.md
.work/Rules.md
```

Gunakan `.work/INDEX.md` untuk eksplorasi awal. Cari simbol di index, lalu buka source
hanya pada file/rentang baris yang relevan. Jika kode berubah dan pekerjaan selesai,
regenerate index:

```bash
node ~/.config/opencode/skills/init-work/scripts/index-project.mjs .
```

Hasil regenerasi tetap lokal-only dan tidak boleh di-commit.

## 5. Lokasi dan Format Artefak Pipeline

Semua artefak pipeline disimpan di `.work/`:

| Artefak | Path |
|---|---|
| PLAN | `.work/PLAN_<slug>_<YYYYMMDD_HHMMSS>.md` (dibuat oleh `work-file`) |
| Findings | `.work/FINDINGS_<slug>_<YYYYMMDD_HHMMSS>.md` |
| QC report | `.work/QC_WP-<NN>_<slug>_<YYYYMMDD_HHMMSS>.md` |
| Auditor report | `.work/AUDIT_<slug>_<YYYYMMDD_HHMMSS>.md` |
| Reviewer report | `.work/REVIEW_<slug>_<YYYYMMDD_HHMMSS>.md` |

PLAN wajib dibuat melalui utility, yang membaca konten PLAN dari stdin dan mencetak
path artefak ke stdout:

```bash
~/.agents/scripts/work-file PLAN "<request>" <<'EOF'
# PLAN
...
EOF
```

Jangan membuat `PLAN.md` statis dan jangan menentukan nama file PLAN sendiri. Path yang
dicetak utility adalah PLAN aktif untuk request tersebut. Jika ada beberapa PLAN,
Orchestrator wajib menyatakan path PLAN aktif; jangan menebak berdasarkan nama/timestamp.

## 6. Format Work Package

Setiap WP minimal memuat:

```markdown
## WP-NN — <judul>

Status: todo | wip | qc | rework | done

File:
- <path yang boleh disentuh>

Dependensi:
- <WP/requirement atau Tidak ada>

Tugas:
- [ ] T-NNN <aksi konkret> (<FR/NFR/SC>)

Kriteria terima:
- <hasil yang dapat dibuktikan>

Risiko:
- <risiko spesifik>

Mitigasi:
- <mitigasi spesifik>
```

PLAN juga wajib memiliki:

- context dan scope;
- daftar requirement yang relevan;
- traceability `Requirement → WP → Test/Verification`;
- `MANUAL-VERIFY` untuk hal yang tidak bisa dibuktikan otomatis;
- blockers;
- log Executor per WP;
- daftar rework bila QC gagal.

Task ID menggunakan `T-NNN`. Rework menggunakan `REWORK-RN` dan harus menyebut aksi,
file, serta cara verifikasi.

## 7. Lifecycle WP

Status resmi:

```text
todo → wip → qc → done
              ↓
           rework → wip → qc
```

Aturan:

- WP baru dimulai pada `todo`.
- Executor mengubah satu WP `todo`/`rework` menjadi `wip` sebelum edit.
- Executor menyerahkan WP dengan status `qc` setelah implementasi dan gate dijalankan.
- QC mengubah `qc` menjadi `done` jika PASS/PASS_WITH_NOTES.
- QC mengubah `qc` menjadi `rework` jika FAIL dan menulis item rework konkret.
- Status `done` tidak boleh dikembalikan ke `todo`, dihapus, atau direnumber.
- Jika ada WP `wip`, agent lain tidak boleh merebutnya.
- Jika ada WP `qc`, jangan mulai WP berikutnya sebelum QC selesai, kecuali PLAN secara eksplisit mengizinkan paralelisme.
- Setelah 3 kali FAIL pada WP yang sama, hentikan loop dan minta Planner menulis ulang WP.

## 8. Delegasi Role

### 8.1 Orchestrator

- Membaca kontrak, state PLAN, `git status`, log, dan laporan pipeline.
- Menentukan stage berikutnya dan memanggil role yang tepat.
- Tidak menulis kode aplikasi, membuat PLAN, melakukan QC, audit, atau final acceptance sendiri.
- Prioritas routing: WP `qc` → QC; WP `rework` → Executor; WP `todo` → Executor;
  semua WP `done` → Auditor → Reviewer.

### 8.2 Planner

- Membaca seluruh source of truth wajib.
- Membuat atau memperbarui PLAN dengan WP kecil, dependency, acceptance criteria,
  risiko, mitigasi, traceability, dan manual verification.
- Dipanggil sebelum WP pertama, setiap 3 WP `done`, ketika PRD/arsitektur/kontrak berubah,
  atau ketika PLAN tidak lagi valid.
- Tidak menulis kode aplikasi/test dan tidak mengubah PRD.
- Tidak menghapus atau menulis ulang history WP `done`.

### 8.3 Executor

- Mengambil tepat satu WP: prioritas `rework`, lalu `todo` nomor terkecil yang dependency-nya terpenuhi.
- Mengubah status menjadi `wip` sebelum implementasi.
- Hanya menyentuh file pada daftar `File:` WP. Perubahan file di luar daftar memerlukan update PLAN oleh Planner.
- Untuk rework, hanya mengerjakan item `REWORK-*` yang ditentukan QC.
- Menjalankan quality gate dan acceptance checks sendiri.
- Mengisi `### Log WP-NN (Executor)` dengan file berubah, checklist, perintah dan output nyata,
  deviasi, risiko, serta hal yang belum diverifikasi.
- Setelah siap, mengubah status menjadi `qc`.
- Boleh membuat commit implementasi satu WP setelah gate hijau, tetapi tidak boleh memasukkan `.work/`.
- Dilarang `git push`.

### 8.4 QC

- Hanya mengaudit WP berstatus `qc`; tidak menulis atau memperbaiki kode aplikasi.
- Menjalankan ulang semua gate dan acceptance checks secara independen.
- Membuktikan setiap checklist `[x]`, requirement tag, keamanan, hygiene, dan stabilitas.
- Memeriksa diff terhadap baseline untuk memastikan test tidak dihapus/dilonggarkan.
- Menulis laporan lokal `.work/QC-*.md`.
- PASS/PASS_WITH_NOTES → status `done`; FAIL → `rework` + item konkret; CRITICAL → `BLOCKED:`.
- Dilarang commit artefak `.work/`.
- Dilarang push kecuali manusia memberi instruksi push secara eksplisit pada task aktif.

### 8.5 Auditor

- Berjalan setelah seluruh WP wajib berstatus `done` dan laporan QC tersedia.
- Mengaudit validitas proses, evidence, requirement coverage, dan kesimpulan QC secara independen.
- Tidak menulis kode, tidak memperbaiki hasil QC, dan tidak memberi final acceptance.
- Menulis laporan lokal `.work/AUDIT-*.md`.

### 8.6 Reviewer

- Berjalan setelah Auditor selesai.
- Menilai konsistensi delivery, coverage, unresolved risks, evidence, dan readiness.
- Tidak menulis kode atau menggantikan QC/Auditor.
- Menulis laporan lokal `.work/REVIEW-*.md` dengan verdict `ACCEPT` atau `REJECT`.
- Hanya Reviewer yang dapat memberi final acceptance pipeline; manusia tetap pemegang keputusan akhir.

## 9. Batas Scope Implementasi

- Satu WP idealnya menyentuh maksimal 1–5 file dan dapat selesai dalam satu sesi singkat.
- File di luar daftar WP tidak boleh diedit diam-diam.
- Jangan menambah dependency tanpa requirement dan persetujuan eksplisit.
- Jangan melakukan upgrade package, migrasi framework, atau refactor lintas modul sebagai pekerjaan sampingan.
- Jangan mengubah acceptance criteria untuk menyesuaikan implementasi.
- Jangan menghapus, skip, atau melonggarkan test agar gate hijau.
- Jika perubahan requirement muncul saat implementasi, kembalikan ke Planner.

## 10. Konvensi Implementasi Proyek

### 10.1 Arsitektur Final (Dua Backend, Satu Frontend)

Repository memakai **dua backend terpisah** dengan batas tanggung jawab keras:

| Backend | Path | Stack | Tanggung jawab |
|---|---|---|---|
| Zona 2 (TPA) | `greenwaste-api/` | Python 3.11 + FastAPI | Mesin sortir: state tong, aktuator, deteksi/ML, IP camera, simulasi, ulasan Zona 2. **Tidak berubah.** |
| Zona 1 (Scholar) | `greenwaste-scholar/` | Go + `go.laravel.com` v0.3.0 (Laravel Go) | Landing, akun, stand setor, penimbangan, saldo pendidikan, voucher, kemitraan, KPI. **Tanpa model ML.** |

Frontend tunggal: Next.js di `greenwaste-v2/`, melayani Zona 1 dan Zona 2.

Aturan batas:

- `greenwaste-scholar/` **tidak boleh** memuat model ML, inference, atau pengolahan gambar.
- `greenwaste-scholar/` **tidak boleh** memanggil `greenwaste-api/` pada alur bisnis inti.
  Verifikasi setoran dilakukan di dalam Scholar sendiri (lihat 10.4).
- `greenwaste-api/` tidak boleh mengimpor atau bergantung pada `greenwaste-scholar/`.
- Frontend wajib memakai service layer terpisah: `src/services/*` untuk Zona 2,
  `src/services/scholarService.ts` untuk Zona 1. Jangan mencampur base URL dalam satu modul.

### 10.2 Konvensi Backend Scholar (Laravel Go)

- Bahasa: Go, modul `app`, framework `go.laravel.com` v0.3.0. Go toolchain ≥ 1.27.
- Struktur wajib mengikuti kerangka Laravel Go: `handlers/`, `models/`, `services/`,
  `database/migrations/`, `database/seeders/`, `routes/`, `bootstrap/app.go`.
- Nama package/fungsi: `camelCase` untuk fungsi non-ekspor, `PascalCase` untuk tipe ekspor.
  Satu handler per file aksi bila file melebihi ±200 baris.
- Handler hanya **validasi input + otorisasi + delegasi** ke `services/`. Logic bisnis,
  perhitungan saldo, dan transaksi DB berada di `services/`.
- Validasi input memakai `r.Validate[T]` dengan struct ber-tag `json` dan method `Rules`.
  Jangan parsing body manual.
- Otorisasi memakai `auth.Ability`/policy di dekat model dan middleware role.
  Jangan menulis cek role ad-hoc di dalam handler.
- Error domain dikembalikan sebagai `web.Fail`/`web.Abort` dengan status HTTP benar
  (`400/401/403/404/409/422/429`). Jangan mengembalikan `200` untuk kegagalan.
- Model: `Password`, token, dan field rahasia lain wajib bertag `json:"-"`.
- Database: **PostgreSQL**, driver `db/postgres`. Dilarang memakai SQLite untuk Scholar.
- Setiap perubahan saldo wajib lewat satu service ledger, atomik dalam satu transaksi DB,
  dan menghasilkan baris mutasi. Saldo tidak boleh negatif.
- Migrasi bersifat aditif dan harus dapat dijalankan dari database kosong
  (`laravel migrate:fresh --seed`).
- Jangan menambah dependency Go di luar `go.laravel.com` dan modul turunannya tanpa
  requirement dan persetujuan eksplisit manusia.
- Setiap endpoint tulis wajib memiliki feature test.

### 10.3 PostgreSQL Lokal (Podman)

PostgreSQL untuk Scholar dijalankan **lokal via Podman**, bukan instalasi sistem:

```bash
podman run -d --name greenwaste-pg \
  -e POSTGRES_USER=greenwaste -e POSTGRES_PASSWORD=greenwaste \
  -e POSTGRES_DB=greenwaste_scholar -p 5432:5432 \
  -v greenwaste-pg-data:/var/lib/postgresql/data \
  docker.io/library/postgres:16
```

- `DATABASE_URL=postgres://greenwaste:greenwaste@127.0.0.1:5432/greenwaste_scholar`
- Jangan menjalankan `sudo apt-get install postgresql`. Jangan memakai password produksi
  di dev. Jangan commit `DATABASE_URL` berisi kredensial nyata.
- Container hanya di-bind ke `127.0.0.1`.

### 10.4 Verifikasi Setoran (Post-Weighing Social Video Verification)

- Penimbangan dilakukan **real-time oleh `OPERATOR`** di stand. Berat, kategori, dan
  nominal Rupiah dicatat saat itu; tidak ada antrean webhook dari Zona 2.
- Setoran berstatus `PENDING_VIDEO` dan **belum dapat dicairkan**.
- `CITIZEN` mengirim tautan video (TikTok / Instagram Reels / YouTube Shorts) sebagai
  bukti. Tautan divalidasi ke domain platform yang diizinkan lalu disimpan di `video_proofs`.
- Status berubah menjadi `VERIFIED` hanya setelah bukti diterima; `REJECTED` bila bukti
  ditolak `ADMIN`. Ledger mengikuti transisi status ini.
- Tidak ada ketergantungan jaringan ke `greenwaste-api` pada alur ini.

### 10.5 Akun, Role, dan Verifikasi Email Institusi

Role resmi: `CITIZEN`, `STUDENT`, `OPERATOR`, `PARTNER`, `ADMIN`.

- `STUDENT` wajib mendaftar dengan email berdomain **`.ac.id`** atau **`.sch.id`** dan
  wajib menyelesaikan **verifikasi OTP** sebelum akun aktif.
- `CITIZEN` wajib menyertakan `student_email` berdomain `.ac.id`/`.sch.id` saat registrasi.
  Setoran `CITIZEN` otomatis masuk ke ledger saldo `STUDENT` yang tertaut
  (**Account Binding**). Binding berlaku setelah `STUDENT` menyetujui dari dashboard-nya.
- `OPERATOR` = petugas POS timbangan stand. `PARTNER` = institusi (sekolah/kampus) yang
  memvalidasi kode voucher. `ADMIN` = pengelola sistem.
- Domain email divalidasi di server dengan pencocokan suffix yang aman (bukan `Contains`).
- Dilarang mengizinkan pendaftaran `ADMIN`, `OPERATOR`, atau `PARTNER` dari endpoint publik;
  akun internal dibuat oleh `ADMIN`.

### 10.6 Terminologi Produk

- Istilah resmi adalah **"Saldo Pendidikan"**. Istilah "UKT" hanya boleh muncul pada teks
  copy publik yang dikutip langsung dari design brief.
- Mata uang disimpan sebagai integer Rupiah (`int64`), bukan float. Format tampilan
  memakai pemisah ribuan Indonesia (`Rp 1.250.000`).
- Kategori sampah, satuan (`kg`/`liter`), harga, dan faktor emisi berasal dari database
  (`waste_categories`, `system_settings`), bukan konstanta di handler atau komponen.

### 10.7 Frontend (Next.js) — Zona 1 dan Zona 2

- Next.js App Router + TypeScript strict; alias import `@/*` → `src/*`.
- Komponen dan tipe: `PascalCase`; hook: `useXxx`; fungsi/variabel: `camelCase`;
  konstanta global: `SCREAMING_SNAKE_CASE`.
- Tipe domain berada di `src/types/index.ts`.
- Metadata kategori dan seed berada di `src/constants/wasteConfig.ts`.
- State domain/simulasi berada di `src/hooks/useWasteSimulation.ts`.
- Gunakan `cn()` untuk class conditional.
- Warna kategori harus berasal dari `WASTE_CATEGORIES`, bukan hex baru di komponen.
- UI menggunakan Bahasa Indonesia kecuali istilah teknis atau field `englishName`.
- Komponen interaktif memakai `'use client'`.
- Perubahan kontrol mesin wajib menghormati `isEmergencyStopped`.
- Aksi manual hanya boleh aktif saat `mode === 'MANUAL'`.

## 11. Quality Gate

Executor dan QC wajib menjalankan gate yang relevan dari root repository.

Frontend (`greenwaste-v2/`):

```bash
npx tsc --noEmit
npm run build
```

Backend Scholar (`greenwaste-scholar/`):

```bash
gofmt -l .
go vet ./...
go build ./...
go test ./...
```

Backend Zona 2 (`greenwaste-api/`) bila tersentuh:

```bash
.venv/bin/python -m ruff check app tests scripts
.venv/bin/python -m pytest -q
```

Prasyarat: dependency harus terpasang (`npm ci`, `go mod download`, venv) sebelum
menjalankan gate. Prasyarat database Scholar: container Podman PostgreSQL aktif dan
`DATABASE_URL` valid; bila belum, laporkan sebagai blocker dengan output asli — jangan
mengklaim PASS tanpa menjalankan gate.

Ketentuan tambahan:

- Jika script `npm run lint` tersedia dan berfungsi pada toolchain repository, jalankan juga.
  Jika script rusak/tidak kompatibel, laporkan output asli; jangan mengklaim lint PASS.
- Jika test suite ditambahkan ke repository, jalankan seluruh test suite minimal dua kali pada tahap QC.
- Jalankan acceptance check khusus yang tertulis pada WP.
- Perubahan UI wajib masuk `MANUAL-VERIFY` dan diperiksa pada viewport desktop serta mobile,
  light dan dark mode, kecuali WP menentukan cakupan berbeda.
- Webcam/getUserMedia wajib diverifikasi manual pada browser yang mendukung dan origin aman
  (`localhost` atau HTTPS) bila WP menyentuh fitur kamera.
- Jangan menyatakan PASS berdasarkan output lama atau output agent lain.

## 12. Security dan Safety Gate

Semua role wajib menjaga:

- Tidak ada secret, token, password, private key, atau kredensial di kode/log/test.
- Token Scholar adalah opaque token acak yang **hanya disimpan sebagai hash** di database
  dan dikirim/diterima lewat cookie `httpOnly; Secure; SameSite=Lax`. Jangan menyimpan
  token di `localStorage`, `sessionStorage`, atau `NEXT_PUBLIC_*`.
- Endpoint tulis lintas-origin wajib memeriksa origin yang diizinkan (CSRF) karena
  autentikasi memakai cookie.
- Tidak ada `eval`, shell execution, atau command construction dari input pengguna.
- Tidak ada file `.env`, credential, runtime state, build output, atau `.work/` yang ter-track.
- Resource browser seperti `MediaStream` dan timer harus dibersihkan saat unmount/restart.
- Emergency stop tidak boleh dapat dilewati oleh aksi aktuator, kecepatan, atau manual override.
- Jangan menampilkan data sensitif dalam error/log UI.

Guard sebelum commit/push:

```bash
git status --short
git diff --check
git ls-files .work
git ls-files | grep -E '(^|/)(\.env($|\.)|.*\.(pem|key|p12|pfx)$)' || true
git grep -nEi '(api[_-]?key|secret|token|password)[[:space:]]*[:=][[:space:]]*["'"'][^"'"']+["'"']' -- ':!package-lock.json' ':!.work' || true
```

Interpretasi:

- `git diff --check` harus bersih.
- `git ls-files .work` harus kosong.
- Temuan secret/credential harus diperiksa; secret nyata = `CRITICAL` dan STOP.
- Jangan menggunakan `git add .` tanpa memeriksa daftar file yang akan di-stage.

## 13. Git, Commit, dan Push

- Jangan mengubah konfigurasi Git global/lokal, remote, branch protection, atau author identity tanpa izin manusia.
- Jangan menggunakan `--force`, `--no-verify`, destructive reset, atau rewrite history.
- Satu WP tidak boleh dicampur dengan WP lain dalam commit yang sama.
- Format commit implementasi:

```text
<type>(WP-NN): <ringkasan imperatif>
```

Type yang diperbolehkan: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`.

- Sebelum commit, periksa `git diff --cached --name-only`; `.work/` tidak boleh muncul.
- Executor boleh commit implementasi setelah gate hijau, tetapi tidak boleh push.
- QC tidak boleh push secara otomatis. Push hanya dilakukan setelah:
  1. verdict QC untuk WP terkait PASS/PASS_WITH_NOTES;
  2. seluruh guard bersih;
  3. manusia secara eksplisit memerintahkan push pada task aktif.
- Dilarang commit perubahan pengguna yang tidak terkait WP.

## 14. Evidence dan Pelaporan

Setiap klaim selesai/PASS harus disertai bukti terbaru:

- perintah yang dijalankan;
- exit code/hasil ringkas yang sesuai output asli;
- file dan rentang baris relevan;
- checklist acceptance criteria;
- manual verification yang belum dilakukan;
- status Git dan commit terkait jika ada.

Gunakan label berikut secara jujur:

- `PASS`: seluruh requirement dan gate terbukti.
- `PASS_WITH_NOTES`: seluruh acceptance criteria terpenuhi, ada catatan non-blocking.
- `FAIL`: ada acceptance criterion/gate yang gagal; wajib ada rework konkret.
- `CRITICAL`: secret leak, tindakan destruktif, atau pelanggaran safety; pipeline berhenti.
- `BLOCKED:`: keputusan/akses/informasi manusia diperlukan.

Dilarang menyalin angka atau output agent sebelumnya sebagai bukti sendiri.

## 15. Definition of Done

Satu WP hanya `done` jika:

- seluruh task relevan benar-benar selesai dan terbukti;
- seluruh acceptance criteria terpenuhi;
- quality gate yang relevan PASS;
- security/safety gate bersih;
- tidak ada perubahan di luar scope;
- Log Executor lengkap;
- QC independen memberi PASS/PASS_WITH_NOTES;
- `.work/` tidak ter-track atau ter-stage;
- manual verification yang diwajibkan sudah dilakukan atau secara eksplisit dicatat sebagai blocker.

Delivery keseluruhan hanya siap diterima jika:

- seluruh WP wajib `done`;
- traceability requirement lengkap;
- Auditor selesai tanpa blocker unresolved;
- Reviewer memberi `ACCEPT`;
- manusia menyetujui hasil akhir.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
