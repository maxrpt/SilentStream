<img width="1044" height="595" alt="image" src="https://github.com/user-attachments/assets/c44ec8d1-9d68-4d7e-82c2-307c8074cc05" />

# SilentStream AI

**SilentStream AI** adalah aplikasi web modern berbasis browser yang memungkinkan pengguna untuk menghapus audio (mute) dari banyak video sekaligus (**Batch Processing**) dengan cepat dan aman. 

Aplikasi ini berjalan **100% di sisi klien (Client-Side)**. Artinya, video Anda tidak pernah diunggah ke server mana pun, menjamin privasi data dan kecepatan pemrosesan tanpa memakan kuota internet untuk upload.

## ✨ Fitur Unggulan

*   **🚫 Hapus Audio Instan:** Mengkonversi video biasa menjadi video tanpa suara (mute) dengan mempertahankan kualitas visual.
*   **📦 Batch Processing:** Upload dan proses puluhan video sekaligus dalam satu antrean.
*   **⏯️ Pause & Resume:** Kontrol penuh atas proses antrean. Jeda proses jika Anda butuh menghemat resource CPU dan lanjutkan kapan saja.
*   **🔒 100% Privasi:** Tidak ada database, tidak ada server backend. Semua pemrosesan terjadi di RAM browser Anda.
*   **⬇️ Download All (ZIP):** Unduh semua video yang telah selesai diproses sekaligus dalam satu file ZIP.
*   **⚡ Ringan & Cepat:** Dibangun menggunakan teknologi web modern yang optimal.
*   **📱 Responsif:** Tampilan antarmuka yang rapi dan responsif (Mobile & Desktop friendly).

## 🛠️ Teknologi yang Digunakan

*   **Frontend:** [React](https://react.dev/) (TypeScript)
*   **Build Tool:** [Vite](https://vitejs.dev/)
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
*   **Icons:** [Lucide React](https://lucide.dev/)
*   **Utilities:** [JSZip](https://stuk.github.io/jszip/) (untuk kompresi file download)

## 🚀 Cara Menjalankan di Lokal

Ikuti langkah-langkah berikut untuk menjalankan proyek ini di komputer Anda:

### Prasyarat
Pastikan Anda sudah menginstal **Node.js** di komputer Anda.

### Instalasi

1.  **Clone repositori ini** (atau download zip):
    ```bash
    git clone https://github.com/username-anda/silentstream.git
    cd silentstream
    ```

2.  **Install dependensi:**
    ```bash
    npm install
    ```

3.  **Jalankan server development:**
    ```bash
    npm run dev
    ```

4.  Buka browser dan kunjungi alamat yang muncul (biasanya `http://localhost:5173`).

### Build untuk Production
Untuk membuat versi optimal yang siap di-deploy:

```bash
npm run build
```

Hasil build akan berada di folder `dist`.

## 📖 Cara Penggunaan

1.  **Upload Video:** Drag & drop file video Anda ke area yang disediakan, atau klik area tersebut untuk memilih file dari komputer.
2.  **Mulai Proses:** Klik tombol **"Process Batch"**. Aplikasi akan memproses video satu per satu.
3.  **Kontrol Proses:** 
    *   Klik **Pause** jika ingin menjeda proses sementara.
    *   Klik **Resume** untuk melanjutkan.
4.  **Download:**
    *   Klik tombol **Download** pada masing-masing kartu video untuk mengunduh satu per satu.
    *   Jika semua video selesai, tombol "Process Batch" akan berubah menjadi **"Download All"**. Klik untuk mengunduh semua video dalam format `.zip`.

## ☁️ Deployment (Vercel)

Aplikasi ini sudah dikonfigurasi untuk deployment mudah ke **Vercel**:

1.  Push kode Anda ke GitHub.
2.  Buka dashboard Vercel dan buat "New Project".
3.  Impor repositori GitHub Anda.
4.  Vercel akan mendeteksi Vite secara otomatis. Klik **Deploy**.

## 📝 Lisensi

[MIT License](LICENSE) © 2025 SilentStream AI.
