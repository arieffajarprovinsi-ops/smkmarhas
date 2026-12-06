# Panduan Deployment VPS Produksi - SMK Marhas Margahayu

Panduan ini menjelaskan langkah deployment penuh **Frontend Next.js 16** + **Backend NestJS 11** + **Database MySQL 8.0 Lokal di VPS** (Ubuntu 22.04 / 24.04 LTS).

---

## 1. Persiapan Database MySQL 8.0 Lokal di VPS
Jangan gunakan akun `root` untuk koneksi aplikasi produksi. Buat database dan user khusus yang dikunci hanya ke `127.0.0.1`:

```sql
sudo mysql -u root -p

CREATE DATABASE smk_marhas_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'marhas_app'@'127.0.0.1' IDENTIFIED BY 'GANTI_PASSWORD_MYSQL_KUAT_DI_SINI';
GRANT ALL PRIVILEGES ON smk_marhas_db.* TO 'marhas_app'@'127.0.0.1';
FLUSH PRIVILEGES;
EXIT;
```

Pastikan port `3306` tertutup dari publik di firewall VPS:
```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw deny 3306
sudo ufw enable
```

---

## 2. Konfigurasi Backend NestJS 11 (`backend/`)
1. Salin `.env.example` menjadi `.env`:
   ```bash
   cd /var/www/Company_Profile_Marhas/backend
   cp .env.example .env
   ```
2. Buat secret JWT kriptografis 64-karakter acak:
   ```bash
   openssl rand -hex 32
   ```
3. Sesuaikan nilai pada `backend/.env`:
   ```env
   NODE_ENV=production
   PORT=4000
   API_PREFIX=api/v1
   DATABASE_URL="mysql://marhas_app:GANTI_PASSWORD_MYSQL_KUAT_DI_SINI@127.0.0.1:3306/smk_marhas_db"
   JWT_ACCESS_SECRET="<hasil_openssl_rand_hex_1>"
   JWT_REFRESH_SECRET="<hasil_openssl_rand_hex_2>"
   CORS_ORIGINS="https://smkmarhas.sch.id,https://www.smkmarhas.sch.id"
   PUBLIC_BACKEND_URL="https://smkmarhas.sch.id"
   INITIAL_ADMIN_EMAIL="admin@smkmarhas.sch.id"
   INITIAL_ADMIN_PASSWORD="<password_kuat_super_admin>"
   ```
4. Install, jalankan migrasi produksi, seed awal, dan build:
   ```bash
   npm ci
   npx prisma migrate deploy
   npx prisma db seed
   npm run build
   pm2 start ecosystem.config.cjs
   pm2 save
   ```

---

## 3. Konfigurasi Frontend Next.js 16 (`frontend/`)
1. Buat `frontend/.env.production`:
   ```env
   NEXT_PUBLIC_API_URL="https://smkmarhas.sch.id/api/v1"
   NEXT_PUBLIC_BACKEND_ORIGIN="https://smkmarhas.sch.id"
   INTERNAL_API_URL="http://127.0.0.1:4000/api/v1"
   ```
   *(Variabel `INTERNAL_API_URL` mempercepat SSR metadata OpenGraph untuk `/berita/[slug]`, `/pengumuman/[slug]`, `/prestasi/[slug]`, `/bursa-kerja/[slug]`, serta `/sitemap.xml` langsung melalui loopback VPS.)*
2. Build & jalankan dengan PM2:
   ```bash
   cd /var/www/Company_Profile_Marhas/frontend
   npm ci
   npm run build
   pm2 start npm --name "smk-marhas-web" -- start
   pm2 save
   ```

---

## 4. Konfigurasi Reverse Proxy Nginx (`/etc/nginx/sites-available/smkmarhas`)
```nginx
server {
    listen 80;
    server_name smkmarhas.sch.id www.smkmarhas.sch.id;

    client_max_body_size 12M;

    # Backend REST API
    location /api/ {
        proxy_pass http://127.0.0.1:4000/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Media Upload Auto-WebP & PDF Lokal VPS
    location /uploads/ {
        alias /var/www/Company_Profile_Marhas/backend/storage/uploads/;
        expires 365d;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # Frontend Next.js & Admin Dashboard (/admin)
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
Aktifkan SSL otomatis menggunakan Certbot:
```bash
sudo ln -s /etc/nginx/sites-available/smkmarhas /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d smkmarhas.sch.id -d www.smkmarhas.sch.id
```

---

## 5. Backup Harian Otomatis Database & Media VPS
Repositori sudah menyediakan skrip produksi di `scripts/backup-mysql.sh` untuk melakukan dump terkompresi MySQL 8.0 + arsip `backend/storage/uploads/` (termasuk dokumen PDF, piagam, dan CV pelamar BKK) dengan retensi otomatis 14 hari.

1. Simpan kredensial MySQL aman di `~/.my.cnf` (`chmod 600 ~/.my.cnf`):
   ```ini
   [client]
   user=marhas_app
   password=GANTI_PASSWORD_MYSQL_KUAT_DI_SINI
   ```
2. Beri izin eksekusi dan uji manual:
   ```bash
   chmod +x /var/www/Company_Profile_Marhas/scripts/backup-mysql.sh
   /var/www/Company_Profile_Marhas/scripts/backup-mysql.sh
   ```
3. Pasang jadwal harian otomatis pada pukul 02:00 WIB lewat `crontab -e`:
   ```cron
   0 2 * * * /var/www/Company_Profile_Marhas/scripts/backup-mysql.sh >> /var/log/marhas-backup.log 2>&1
   ```
