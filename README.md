# 🚀 Modern Fullstack Portfolio

Selamat datang di repositori portofolio saya! Project ini adalah website portofolio modern yang dibangun menggunakan teknologi terbaru di ekosistem React/Next.js, lengkap dengan Admin Dashboard untuk manajemen konten yang dinamis.

## ✨ Fitur Utama

-   **🎨 Desain Premium & Responsif:** UI modern dengan animasi halus menggunakan Framer Motion.
-   **🛠️ Admin Dashboard:** Panel kontrol khusus untuk mengelola data proyek, pengalaman, pendidikan, dan sertifikat secara langsung.
-   **📨 Sistem Pesan:** Integrasi formulir kontak yang tersimpan langsung ke database.
-   **🔐 Autentikasi Keamanan:** Sistem login admin yang aman menggunakan Supabase Auth.
-   **⚡ Performa Tinggi:** Optimasi gambar dan server-side rendering (SSR) dari Next.js.

## 🛠️ Tech Stack

**Frontend:**
-   **Next.js 16 (App Router):** Framework React terbaru untuk performa dan SEO terbaik.
-   **Tailwind CSS v4:** Styling modern dengan pendekatan utility-first.
-   **Framer Motion:** Library animasi tingkat lanjut untuk interaksi yang memikat.
-   **Lucide React:** Set ikon yang konsisten dan elegan.

**Backend & Database:**
-   **Supabase:** Backend-as-a-Service (BaaS) yang menyediakan database PostgreSQL, autentikasi, dan penyimpanan file.
-   **@supabase/ssr:** Adaptasi Supabase untuk Next.js Server Components.

**Bahasa:**
-   **TypeScript:** Pengetikan statis untuk menjaga kualitas kode dan kemudahan pengembangan.

## 🚀 Memulai (Get Started)

### Prasyarat
-   Node.js (versi terbaru direkomendasikan)
-   Akun Supabase untuk database

### Instalasi Lokal

1.  **Clone repositori ini:**
    ```bash
    git clone https://github.com/USERNAME/yohana-portofolio.git
    cd yohana-portofolio
    ```

2.  **Instal dependensi:**
    ```bash
    npm install
    ```

3.  **Konfigurasi Environment Variables:**
    Buat file `.env.local` di root direktori dan masukkan kredensial Supabase Anda:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  **Jalankan server pengembangan:**
    ```bash
    npm run dev
    ```
    Buka [http://localhost:3000](http://localhost:3000) untuk melihat hasilnya.

## 📁 Struktur Direktori

-   `app/`: Routing dan halaman utama (termasuk dashboard admin).
-   `components/`: Komponen UI yang dapat digunakan kembali.
-   `lib/`: Konfigurasi library (Supabase, Framer Motion, dsb).
-   `public/`: Aset statis seperti gambar dan logo.

---

Dibuat dengan ❤️ oleh **Yohana**.
