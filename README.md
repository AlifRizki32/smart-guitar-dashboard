# Smart Guitar Detector Dashboard

Dashboard Next.js untuk menampilkan telemetri deteksi gitar dari Firebase Realtime Database. Tanpa konfigurasi Firebase, aplikasi tetap dapat dijalankan dalam mode demo menggunakan data contoh.

## Menjalankan secara lokal

1. Clone repository dan masuk ke direktorinya:

   ```bash
   git clone https://github.com/AlifRizki32/smart-guitar-dashboard.git
   cd smart-guitar-dashboard
   ```

2. Pasang dependensi dan siapkan konfigurasi lokal:

   ```bash
   npm ci
   cp .env.example .env.local
   ```

3. Untuk menghubungkan Firebase, isi variabel `NEXT_PUBLIC_FIREBASE_*` di `.env.local` dari konfigurasi aplikasi web Firebase milik Anda:

   | Variabel | Nilai dari Firebase |
   | --- | --- |
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | API key aplikasi web |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Auth domain |
   | `NEXT_PUBLIC_FIREBASE_DATABASE_URL` | URL Realtime Database |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Project ID |
   | `NEXT_PUBLIC_FIREBASE_APP_ID` | App ID |

   Jika belum memiliki Firebase, biarkan nilai kosong untuk menggunakan mode demo. Dashboard membaca data pada path `/guitar_data` dengan bentuk seperti berikut:

   ```json
   {
     "chord": "C Major",
     "freq": 261.63,
     "rawNote": "E4",
     "buffer": ["C", "E", "G"]
   }
   ```

4. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000).

Untuk memeriksa build produksi, jalankan `npm run build`, lalu `npm run start`.

## Keamanan konfigurasi Firebase

File `.env.local` bersifat lokal dan tidak boleh di-commit. Nilai dengan awalan `NEXT_PUBLIC_` akan disertakan dalam bundle browser, jadi API key Firebase bukan rahasia server-side. Batasi API key sesuai kebutuhan dan atur Firebase Realtime Database Security Rules agar hanya pengguna yang berwenang dapat mengakses data; jangan membuka akses database hanya demi menghubungkan dashboard.

