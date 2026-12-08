# GreenWaste - Smart Waste Sorting Dashboard

Aplikasi web dashboard monitoring dan kontrol IoT untuk sistem pemilah sampah pintar berbasis Edge AI dan aktuator pneumatic/servo multi-bin.

## 🛠️ Stack & Teknologi

- **Framework**: Next.js 16 (App Router) + TypeScript
- **Styling**: Tailwind CSS (Dark/Modern Clean Industrial SCADA UI)
- **Icons**: Lucide React (`lucide-react`)
- **Data Visualization**: Recharts (`recharts`)
- **Utilities**: `clsx`, `tailwind-merge` (`cn` helper)
- **Backend**: FastAPI + ONNX Runtime (`../greenwaste-api`)

## 🎨 Color-Coding Paten 6 Kelas Sampah

| Kategori | Nama Inggris | Color Code | Tailwind / Hex |
| :--- | :--- | :--- | :--- |
| **Kaca** | Glass | `cyan-500` | `#06b6d4` |
| **Kardus** | Cardboard | `amber-700 / orange-600` | `#d97706` |
| **Kertas** | Paper | `sky-500` | `#0ea5e9` |
| **Logam** | Metal | `slate-500` | `#64748b` |
| **Organik** | Organic | `emerald-500` | `#10b981` |
| **Plastik** | Plastic | `amber-500` | `#f59e0b` |

## 🚀 Fitur Utama

1. **Header / Navbar**:
   - Status Koneksi Device: Live/Online, latensi dan FPS dikirim oleh backend.
   - Mode Toggle: "Auto Mode" vs "Manual Override" (diproses backend).
   - Emergency Stop Button: Pemutus sirkuit darurat interaktif dengan modal konfirmasi dan status "EMERGENCY HALTED".
   - Kontrol Simulasi: Tombol Jeda dan kecepatan konveyor dikirim ke backend.

2. **Panel Admin (Floating Menu 5 Halaman)**:
   - `/admin` Dashboard: status mesin, telemetri, isi tong read-only.
   - `/admin/setting` Setting: sumber kamera (simulasi/webcam/IP cam), URL + token IP cam, kecepatan konveyor, sudut armbot per kategori, jeda simulasi, mode manual, kosongkan tong.
   - `/admin/statistik` Statistik: ringkasan API `/stats/summary`, komposisi deteksi, grafik isi tong.
   - `/admin/ulasan` Ulasan: moderasi balas/hapus ulasan warga.
   - `/admin/live-cam` Live Cam: kamera admin + kirim frame webcam.
   - Semua route admin memakai `AdminShell` (PIN gate + Navbar admin + floating menu yang sama dengan publik).

3. **Halaman Publik (Floating Menu)**:
   - `/` Landing Page: penjelasan alat, cara kerja, form ulasan bintang, daftar ulasan + balasan admin.
   - `/dashboard` Dashboard warga: status mesin, 6 kartu kapasitas tong, total sampah hari ini, kategori dominan.
   - `/live-cam` Live Cam read-only: kamera mesin, overlay bounding box, status siaran.

4. **Kamera & Inference**:
   - Viewport 16:9 dengan simulasi conveyor belt dan overlay bounding box dari backend.
   - Mode webcam: browser ambil frame JPEG tiap 1,5 detik lalu kirim ke `WS /ws/detections?save=true`; hasil inference langsung memperbarui state mesin.

5. **Backend-Driven State**:
   - `useWasteSystem` polling `GET /api/v1/system` setiap 1,5 detik untuk mode, tong, aktuator, telemetri, dan deteksi aktif.
   - Kamera laptop mengirim frame ke `WS /ws/detections`; hasil inference dan update tong diproses backend.
   - Ulasan warga serta PIN admin memakai REST API, bukan `localStorage`.
   - Tombol kontrol admin memanggil `POST /api/v1/system/*`; backend mengembalikan snapshot terbaru.

## 💻 Cara Menjalankan

Jalankan backend lebih dulu (lihat `greenwaste-api/README.md`), lalu:

```bash
cp .env.example .env.local
# sesuaikan NEXT_PUBLIC_API_BASE_URL bila backend bukan localhost:8000

npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) pada browser Anda.
