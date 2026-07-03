# Deskripsi Sequence Diagram Sistem Manajemen Stok Farmasi Internal Freya Skin Clinic

## Pendahuluan

Sequence diagram menggambarkan interaksi antar objek dalam sistem berdasarkan urutan waktu eksekusi. Diagram ini memvisualisasikan pertukaran pesan antara objek-objek yang terlibat dalam setiap use case, dengan fokus pada alur komunikasi dan kronologi pemanggilan metode. Sistem Manajemen Stok Farmasi Internal Freya Skin Clinic menerapkan arsitektur berlapis (layered architecture) yang memisahkan tanggung jawab antara lapisan presentasi, logika bisnis, dan akses data.

Struktur objek dalam sequence diagram mengikuti pola Boundary-Control-Entity (BCE), di mana objek Boundary merepresentasikan antarmuka pengguna (UI components), objek Control merepresentasikan handler dan service yang mengatur logika bisnis, dan objek Entity merepresentasikan repository yang bertanggung jawab atas akses data ke database. Setiap interaksi dimulai dari aktor (Admin Farmasi) yang berinteraksi dengan boundary object, kemudian boundary object memanggil control object untuk memproses logika bisnis, dan control object memanggil entity object untuk operasi basis data.

Berikut ini diuraikan deskripsi sequence diagram untuk delapan use case utama dalam sistem, yang mencakup alur login, pengelolaan data master, transaksi stok, monitoring, stok opname, dan pelaporan.

---

## 4.3.4.1 Sequence Diagram Login

### Partisipan

Sequence diagram untuk use case Login melibatkan empat partisipan utama:

1. **Admin Farmasi** (Actor): Pengguna sistem yang melakukan autentikasi
2. **LoginPage** (Boundary): Komponen antarmuka halaman login yang menerima input kredensial
3. **AuthHandler** (Control): Handler yang memproses request autentikasi dan validasi
4. **AuthService** (Control): Service yang mengimplementasikan logika bisnis autentikasi
5. **UserRepository** (Entity): Repository yang mengakses data pengguna dari database

### Alur Interaksi

Proses autentikasi dimulai ketika Admin Farmasi mengakses aplikasi melalui browser. Sistem menampilkan LoginPage yang berisi formulir dengan field username dan password. Admin Farmasi mengisi kedua field tersebut dan menekan tombol login, yang memicu pemanggilan metode pada LoginPage.

LoginPage menerima event submit dan memanggil metode `login(username, password)` pada AuthHandler. Pemanggilan ini merupakan synchronous call yang mengirimkan kredensial ke lapisan handler. AuthHandler kemudian melakukan validasi awal terhadap kelengkapan data, memastikan bahwa username dan password tidak kosong.

Setelah validasi awal berhasil, AuthHandler memanggil metode `login(ctx, username, password)` pada AuthService untuk memproses autentikasi. AuthService kemudian memanggil metode `findByUsername(ctx, username)` pada UserRepository untuk mengambil data pengguna dari database berdasarkan username yang diberikan.

UserRepository menjalankan query SQL untuk mencari record pengguna dan mengembalikan objek User yang berisi id, username, password_hash, is_default_password, dan session_id. Nilai kembalian ini dikirim kembali ke AuthService melalui return message.

AuthService menerima objek User dan melakukan verifikasi password dengan memanggil fungsi `comparePassword(user.passwordHash, password)` dari package hash. Fungsi ini membandingkan password yang diinput dengan hash yang tersimpan menggunakan algoritma bcrypt. Jika password tidak cocok, AuthService mengembalikan error dengan pesan "Kredensial tidak valid" ke AuthHandler, yang kemudian diteruskan ke LoginPage untuk ditampilkan kepada Admin Farmasi.

Jika password cocok, AuthService membuat session ID baru dengan memanggil fungsi `uuid.New()` untuk menghasilkan identifier unik. Session ID ini kemudian disimpan ke database dengan memanggil metode `updateSessionID(ctx, userID, sessionID)` pada UserRepository. Pembaruan session ID ini berfungsi untuk membatalkan sesi aktif di device lain, memastikan hanya satu sesi aktif per akun (single active session).

Setelah session ID berhasil diperbarui, AuthService memanggil fungsi `generateToken(userID, username, sessionID, secret, expiry)` dari package jwt untuk membuat token JWT. Token ini memuat payload berupa user_id, username, dan session_id yang akan digunakan untuk autentikasi request berikutnya.

AuthService membentuk objek LoginResponse yang berisi token, informasi user (id dan username), serta flag is_default_password. Objek ini dikembalikan ke AuthHandler melalui return message. AuthHandler kemudian mengirimkan response sukses dengan status HTTP 200 dan data LoginResponse ke LoginPage.

LoginPage menerima response sukses, menyimpan token ke local storage browser, dan memanggil method navigasi untuk mengarahkan Admin Farmasi ke halaman dashboard. Dashboard menampilkan pesan selamat datang, ringkasan stok, dan menu navigasi utama sistem.

### Kondisi Alternatif

Terdapat beberapa kondisi alternatif dalam alur login ini. Jika username tidak ditemukan di database, UserRepository mengembalikan error ErrUserNotFound. AuthService menangkap error ini dan mengubahnya menjadi ErrInvalidCredentials untuk alasan keamanan, mencegah attacker mengetahui username yang valid dalam sistem.

Jika terjadi kesalahan koneksi database atau error internal lainnya, UserRepository mengembalikan error ke AuthService, yang kemudian meneruskannya ke AuthHandler. AuthHandler mengembalikan response error dengan status HTTP 500 dan pesan "Terjadi kesalahan server" ke LoginPage, yang menampilkan notifikasi error kepada Admin Farmasi.

Sesi akan berakhir secara otomatis ketika token JWT melewati masa berlaku (expired) atau ketika Admin Farmasi melakukan logout. Proses logout tidak digambarkan dalam sequence diagram ini karena termasuk dalam flow terpisah.

---

## 4.3.4.2 Sequence Diagram Kelola Data Kategori

### Partisipan

Sequence diagram untuk use case Kelola Data Kategori melibatkan partisipan berikut:

1. **Admin Farmasi** (Actor): Pengguna yang mengelola data kategori produk
2. **KategoriPage** (Boundary): Komponen halaman yang menampilkan daftar kategori dan formulir input
3. **KategoriHandler** (Control): Handler yang memproses request HTTP terkait kategori
4. **KategoriService** (Control): Service yang mengimplementasikan logika bisnis kategori
5. **KategoriRepository** (Entity): Repository untuk akses data kategori ke database
6. **ProdukRepository** (Entity): Repository untuk validasi jumlah produk terkait kategori

### Alur Interaksi - Tampil Daftar Kategori

Proses dimulai ketika Admin Farmasi mengakses menu Kelola Data Kategori dari navigasi sistem. Sistem memanggil metode `componentDidMount()` atau equivalent lifecycle pada KategoriPage yang memicu pemanggilan metode `getAll()`.

KategoriPage memanggil metode `getAll()` pada KategoriHandler untuk mengambil seluruh data kategori. KategoriHandler meneruskan request dengan memanggil metode `getAll(ctx)` pada KategoriService. KategoriService kemudian memanggil metode `findAll(ctx)` pada KategoriRepository.

KategoriRepository menjalankan query SQL yang mengambil data kategori beserta jumlah produk terkait melalui operasi JOIN dan agregasi COUNT. Query mengembalikan collection yang berisi id, kode_kategori, nama_kategori, dan jumlah_produk_terkait untuk setiap record kategori.

Data collection dikembalikan ke KategoriService melalui return message, kemudian diteruskan ke KategoriHandler. KategoriHandler membentuk response JSON dengan struktur standar yang berisi status success, message, dan data array kategori. Response dikirimkan ke KategoriPage dengan status HTTP 200.

KategoriPage menerima data dan melakukan rendering tabel yang menampilkan kolom Kode Kategori, Nama Kategori, Jumlah Produk Terkait, dan kolom Aksi yang berisi tombol Tambah, Ubah, dan Hapus.

### Alur Interaksi - Tambah Kategori

Ketika Admin Farmasi menekan tombol Tambah, KategoriPage menampilkan modal dialog atau form yang berisi field Nama Kategori. Admin Farmasi mengisi nama kategori dan menekan tombol Simpan, memicu event submission.

KategoriPage memanggil metode `create(namaKategori)` pada KategoriHandler dengan mengirimkan objek request berisi nama_kategori. KategoriHandler melakukan validasi input untuk memastikan nama kategori tidak kosong, kemudian memanggil metode `create(ctx, request)` pada KategoriService.

KategoriService melakukan validasi bisnis dengan memanggil metode `isNamaExists(ctx, namaKategori)` pada KategoriRepository untuk memeriksa duplikasi nama kategori. KategoriRepository menjalankan query SELECT COUNT untuk memeriksa keberadaan kategori dengan nama yang sama, mengembalikan nilai boolean.

Jika nama kategori sudah ada (true), KategoriService mengembalikan error ErrKategoriNamaDuplikat ke KategoriHandler. KategoriHandler menerjemahkan error ini menjadi response HTTP 409 Conflict dengan pesan "Nama kategori sudah terdaftar dalam sistem." Response dikirim ke KategoriPage yang menampilkan notifikasi error kepada Admin Farmasi.

Jika nama kategori unik (false), KategoriService memanggil fungsi `generateKodeKategori()` untuk membuat kode kategori secara otomatis. Fungsi ini menghasilkan kode unik berdasarkan pola tertentu, misalnya menggunakan prefix "KAT" diikuti nomor urut atau kombinasi karakter lain.

KategoriService kemudian memanggil metode `create(ctx, kategori)` pada KategoriRepository dengan mengirimkan objek kategori yang berisi kode_kategori dan nama_kategori. KategoriRepository menjalankan query INSERT untuk menyimpan record baru ke tabel kategori, kemudian mengembalikan objek kategori lengkap yang sudah termasuk id dan timestamp.

Objek kategori yang baru dibuat dikembalikan ke KategoriService, lalu diteruskan ke KategoriHandler. KategoriHandler membentuk response sukses dengan status HTTP 201 Created dan data kategori baru. Response dikirim ke KategoriPage yang menutup form dan memperbarui tabel dengan memanggil kembali metode `getAll()` untuk me-refresh daftar kategori.

### Alur Interaksi - Edit Kategori

Proses edit dimulai ketika Admin Farmasi menekan tombol Ubah pada salah satu baris kategori. KategoriPage menampilkan form yang telah terisi dengan data kategori yang dipilih, dengan field Kode Kategori ditampilkan sebagai read-only dan field Nama Kategori dapat diubah.

Admin Farmasi mengubah nama kategori dan menekan tombol Simpan. KategoriPage memanggil metode `update(id, namaKategoriBaru)` pada KategoriHandler dengan mengirimkan id kategori dan objek request berisi nama_kategori yang baru.

KategoriHandler memanggil metode `update(ctx, id, request)` pada KategoriService. KategoriService melakukan validasi duplikasi dengan memanggil metode `isNamaExistsExcept(ctx, namaKategori, id)` pada KategoriRepository. Method ini memeriksa apakah nama kategori sudah digunakan oleh kategori lain (mengecualikan kategori yang sedang diedit).

Jika ditemukan duplikasi, KategoriRepository mengembalikan true dan KategoriService mengembalikan error ErrKategoriNamaDuplikat. Error ini diterjemahkan menjadi response HTTP 409 oleh KategoriHandler dan ditampilkan sebagai notifikasi error di KategoriPage.

Jika nama unik, KategoriService memanggil metode `update(ctx, id, kategori)` pada KategoriRepository. KategoriRepository menjalankan query UPDATE untuk memperbarui field nama_kategori dan updated_at berdasarkan id yang diberikan. Record kategori yang telah diperbarui dikembalikan ke KategoriService.

KategoriService meneruskan objek kategori ke KategoriHandler, yang membentuk response sukses dengan status HTTP 200 dan data kategori yang diperbarui. KategoriPage menerima response, menutup form, dan me-refresh tabel kategori.

### Alur Interaksi - Hapus Kategori

Ketika Admin Farmasi menekan tombol Hapus pada salah satu kategori, KategoriPage memanggil metode `delete(id)` pada KategoriHandler dengan mengirimkan id kategori yang akan dihapus.

KategoriHandler memanggil metode `delete(ctx, id)` pada KategoriService. KategoriService melakukan validasi dengan memanggil metode `countProdukByKategori(ctx, kategoriID)` pada ProdukRepository untuk menghitung jumlah produk yang masih terkait dengan kategori tersebut.

ProdukRepository menjalankan query SELECT COUNT dengan filter kategori_id dan mengembalikan jumlah produk. Jika jumlah lebih dari 0, KategoriService mengembalikan error ErrKategoriHasProduk ke KategoriHandler.

KategoriHandler menerjemahkan error ini menjadi response HTTP 409 Conflict dengan pesan "Kategori tidak dapat dihapus karena masih memiliki produk terkait." Response dikirim ke KategoriPage yang menampilkan notifikasi error kepada Admin Farmasi.

Jika jumlah produk adalah 0, KategoriPage menampilkan dialog konfirmasi kepada Admin Farmasi. Jika Admin Farmasi memilih "Batal", proses dihentikan. Jika memilih "Lanjut", KategoriPage kembali memanggil request delete.

KategoriService memanggil metode `delete(ctx, id)` pada KategoriRepository. KategoriRepository menjalankan query DELETE untuk menghapus record kategori berdasarkan id. Operasi ini mengembalikan status berhasil ke KategoriService, yang meneruskannya ke KategoriHandler.

KategoriHandler membentuk response sukses dengan status HTTP 200 dan pesan konfirmasi. KategoriPage menerima response, menutup dialog konfirmasi, menampilkan notifikasi sukses, dan me-refresh tabel kategori dengan memanggil kembali metode `getAll()`.

---

## 4.3.4.3 Sequence Diagram Kelola Data Produk

### Partisipan

Sequence diagram untuk use case Kelola Data Produk melibatkan partisipan berikut:

1. **Admin Farmasi** (Actor): Pengguna yang mengelola data produk
2. **ProdukPage** (Boundary): Komponen halaman yang menampilkan daftar produk dan formulir
3. **ProdukHandler** (Control): Handler yang memproses request HTTP produk
4. **ProdukService** (Control): Service yang mengimplementasikan logika bisnis produk
5. **ProdukRepository** (Entity): Repository untuk akses data produk ke database
6. **KategoriRepository** (Entity): Repository untuk validasi kategori yang dipilih
7. **BatchRepository** (Entity): Repository untuk validasi keberadaan stok aktif

### Alur Interaksi - Tampil Daftar Produk

Proses dimulai ketika Admin Farmasi mengakses menu Kelola Data Produk. ProdukPage memanggil metode `getAll()` pada lifecycle initialization, yang memicu pemanggilan metode `getAll()` pada ProdukHandler.

ProdukHandler meneruskan request dengan memanggil metode `getAll(ctx)` pada ProdukService. ProdukService memanggil metode `findAllWithStok(ctx)` pada ProdukRepository untuk mengambil data produk beserta informasi stok terkini.

ProdukRepository menjalankan query SQL kompleks yang melibatkan JOIN antara tabel produk, kategori, dan agregasi dari tabel batch_stok untuk menghitung total stok kemasan dan total isi tersedia. Query mengembalikan collection yang berisi kode_produk, nama_produk, nama_kategori, bentuk_kemasan, satuan_isi, isi_per_kemasan, pola_penggunaan, stok_kemasan, dan total_isi_tersedia.

Data collection dikembalikan ke ProdukService, kemudian diteruskan ke ProdukHandler yang membentuk response JSON. Response dikirim ke ProdukPage dengan status HTTP 200. ProdukPage melakukan rendering tabel dengan kolom-kolom yang sesuai dan tombol aksi Tambah, Ubah, dan Hapus.

### Alur Interaksi - Tambah Produk

Ketika Admin Farmasi menekan tombol Tambah, ProdukPage menampilkan formulir dengan field Nama Produk (text input), Kategori (dropdown select), Bentuk Kemasan (text input bebas), Satuan Isi (text input bebas seperti pcs, ml, g, IU), Isi per Kemasan (numeric input), dan Pola Penggunaan (radio button Full Use atau Partial Use).

ProdukPage memanggil metode `getAllKategori()` untuk mengisi dropdown kategori. Request dikirim ke KategoriHandler yang memanggil KategoriService dan KategoriRepository untuk mengambil daftar kategori aktif. Data kategori dikembalikan dan digunakan untuk populate dropdown.

Admin Farmasi mengisi seluruh field dan menekan tombol Simpan. ProdukPage melakukan validasi client-side untuk memastikan seluruh field wajib telah diisi, kemudian memanggil metode `create(produkRequest)` pada ProdukHandler dengan mengirimkan objek request.

ProdukHandler melakukan validasi input dan memanggil metode `create(ctx, request)` pada ProdukService. ProdukService melakukan validasi bisnis dengan memanggil metode `findByID(ctx, kategoriID)` pada KategoriRepository untuk memastikan kategori yang dipilih valid dan masih aktif.

Jika kategori tidak ditemukan, KategoriRepository mengembalikan error dan ProdukService mengembalikan error ErrProdukKategoriNotFound. KategoriHandler menerjemahkan ini menjadi response HTTP 404 dengan pesan "Kategori tidak ditemukan." ProdukPage menampilkan notifikasi error.

Jika kategori valid, ProdukService memanggil fungsi `generateKodeProduk()` untuk membuat kode produk unik secara otomatis. Fungsi ini dapat menggunakan pola seperti prefix kategori diikuti nomor urut atau kombinasi karakter tertentu.

ProdukService kemudian memanggil metode `create(ctx, produk)` pada ProdukRepository dengan mengirimkan objek produk lengkap yang berisi kode_produk, nama_produk, kategori_id, bentuk_kemasan, satuan_isi, isi_per_kemasan, dan pola_penggunaan. ProdukRepository menjalankan query INSERT dan mengembalikan objek produk yang telah tersimpan beserta id dan timestamp.

Objek produk dikembalikan melalui rantai return message ke ProdukService, ProdukHandler, dan akhirnya ke ProdukPage. ProdukHandler membentuk response sukses dengan status HTTP 201 Created. ProdukPage menutup formulir, menampilkan notifikasi sukses, dan me-refresh tabel produk.

### Alur Interaksi - Edit Produk

Proses edit dimulai ketika Admin Farmasi menekan tombol Ubah pada salah satu baris produk. ProdukPage menampilkan formulir yang telah terisi dengan data produk terpilih. Field Kode Produk ditampilkan sebagai read-only, sedangkan field lainnya dapat diubah.

Admin Farmasi melakukan perubahan pada field yang diinginkan dan menekan tombol Simpan. ProdukPage memanggil metode `update(id, produkRequest)` pada ProdukHandler dengan mengirimkan id produk dan objek request berisi data yang diperbarui.

ProdukHandler memanggil metode `update(ctx, id, request)` pada ProdukService. ProdukService melakukan validasi kategori dengan memanggil metode `findByID(ctx, kategoriID)` pada KategoriRepository jika kategori diubah.

ProdukService kemudian memanggil metode `update(ctx, id, produk)` pada ProdukRepository. ProdukRepository menjalankan query UPDATE untuk memperbarui field-field produk kecuali kode_produk yang bersifat immutable. Record produk yang diperbarui dikembalikan melalui return message.

ProdukHandler membentuk response sukses dengan status HTTP 200 dan data produk yang telah diperbarui. ProdukPage menerima response, menutup formulir, menampilkan notifikasi sukses, dan me-refresh tabel produk.

### Alur Interaksi - Hapus Produk

Ketika Admin Farmasi menekan tombol Hapus pada salah satu produk, ProdukPage memanggil metode `delete(id)` pada ProdukHandler dengan mengirimkan id produk yang akan dihapus.

ProdukHandler memanggil metode `delete(ctx, id)` pada ProdukService. ProdukService melakukan validasi ganda untuk memastikan produk dapat dihapus dengan aman. Validasi pertama memanggil metode `getTotalStokByProduk(ctx, produkID)` pada BatchRepository untuk menghitung total stok aktif dari seluruh batch produk tersebut.

BatchRepository menjalankan query SELECT SUM(jumlah_kemasan) dengan filter produk_id dan status aktif. Jika hasil agregasi menunjukkan nilai lebih dari 0, BatchRepository mengembalikan jumlah stok. ProdukService mengembalikan error ErrProdukStokAktif ke ProdukHandler.

ProdukHandler menerjemahkan error menjadi response HTTP 409 Conflict dengan pesan "Produk tidak dapat dihapus karena masih memiliki stok aktif." ProdukPage menampilkan notifikasi error kepada Admin Farmasi.

Jika total stok adalah 0, ProdukService melanjutkan dengan validasi kedua dengan memanggil metode `hasTransaksi(ctx, produkID)` pada ProdukRepository. Method ini memeriksa keberadaan riwayat transaksi stok masuk atau stok keluar yang melibatkan produk tersebut.

ProdukRepository menjalankan query yang memeriksa tabel stok_masuk dan stok_keluar dengan filter produk_id. Jika ditemukan record transaksi, method mengembalikan true dan ProdukService mengembalikan error ErrProdukHasTransaksi.

ProdukHandler menerjemahkan error menjadi response HTTP 409 dengan pesan "Produk tidak dapat dihapus karena memiliki riwayat transaksi." ProdukPage menampilkan notifikasi error.

Jika kedua validasi lolos (tidak ada stok aktif dan tidak ada riwayat transaksi), ProdukPage menampilkan dialog konfirmasi kepada Admin Farmasi. Jika Admin Farmasi memilih "Batal", proses dihentikan. Jika memilih "Lanjut", ProdukPage melanjutkan request delete.

ProdukService memanggil metode `delete(ctx, id)` pada ProdukRepository. ProdukRepository menjalankan query DELETE untuk menghapus record produk berdasarkan id. Operasi berhasil dikembalikan ke ProdukService, lalu ke ProdukHandler.

ProdukHandler membentuk response sukses dengan status HTTP 200 dan pesan konfirmasi. ProdukPage menutup dialog, menampilkan notifikasi sukses, dan me-refresh tabel produk.

---

## 4.3.4.4 Sequence Diagram Kelola Stok Masuk

### Partisipan

Sequence diagram untuk use case Kelola Stok Masuk melibatkan partisipan berikut:

1. **Admin Farmasi** (Actor): Pengguna yang mencatat penerimaan produk
2. **StokMasukPage** (Boundary): Komponen halaman yang menampilkan daftar stok masuk dan formulir
3. **StokMasukHandler** (Control): Handler yang memproses request HTTP stok masuk
4. **StokMasukService** (Control): Service yang mengimplementasikan logika bisnis stok masuk dan FEFO
5. **StokMasukRepository** (Entity): Repository untuk akses data transaksi stok masuk
6. **BatchRepository** (Entity): Repository untuk mengelola data batch produk
7. **ProdukRepository** (Entity): Repository untuk akses dan update data produk

### Alur Interaksi - Tampil Daftar Stok Masuk

Proses dimulai ketika Admin Farmasi mengakses menu Kelola Stok Masuk. StokMasukPage memanggil metode `getAll()` yang memicu pemanggilan ke StokMasukHandler.

StokMasukHandler memanggil metode `getAll(ctx)` pada StokMasukService. StokMasukService memanggil metode `findAllWithDetails(ctx)` pada StokMasukRepository untuk mengambil data stok masuk beserta informasi produk terkait.

StokMasukRepository menjalankan query SQL yang melakukan JOIN antara tabel stok_masuk, produk, batch_stok, dan kategori. Query mengembalikan collection berisi tanggal_penerimaan, kode_batch, nama_produk, expired_date, dan jumlah_kemasan untuk setiap record.

Data collection dikembalikan melalui return message ke StokMasukService, kemudian ke StokMasukHandler yang membentuk response JSON dengan status HTTP 200. StokMasukPage menerima data dan melakukan rendering tabel dengan kolom-kolom yang sesuai serta tombol aksi Tambah, Ubah, dan Hapus.

### Alur Interaksi - Tambah Stok Masuk

Ketika Admin Farmasi menekan tombol Tambah, StokMasukPage menampilkan formulir yang berisi field Tanggal Penerimaan (date picker), Produk (dropdown select), Expired Date (date picker), dan Jumlah Kemasan (numeric input).

StokMasukPage memanggil metode `getAllProduk()` untuk mengisi dropdown produk. Request dikirim ke ProdukHandler yang memanggil ProdukService dan ProdukRepository. Data produk dikembalikan dan digunakan untuk populate dropdown.

Ketika Admin Farmasi memilih produk dari dropdown, StokMasukPage memanggil metode `getProdukDetail(id)` pada ProdukHandler untuk mengambil informasi detail produk. ProdukHandler memanggil ProdukService yang memanggil metode `findByID(ctx, id)` pada ProdukRepository.

ProdukRepository menjalankan query SELECT dengan JOIN ke tabel kategori untuk mendapatkan data lengkap produk termasuk kategori, bentuk_kemasan, satuan_isi, isi_per_kemasan, dan pola_penggunaan. Data dikembalikan ke ProdukService, lalu ke ProdukHandler yang mengirimkan response ke StokMasukPage.

StokMasukPage menampilkan kotak informasi read-only yang memuat detail produk yang dipilih. Admin Farmasi melanjutkan dengan mengisi tanggal penerimaan, expired date, dan jumlah kemasan, kemudian menekan tombol Simpan.

StokMasukPage memanggil metode `create(stokMasukRequest)` pada StokMasukHandler dengan mengirimkan objek request berisi produk_id, tanggal_penerimaan, expired_date, dan jumlah_kemasan.

StokMasukHandler melakukan validasi input dan memanggil metode `create(ctx, request, userID)` pada StokMasukService. StokMasukService melakukan validasi bisnis dengan memeriksa beberapa kondisi.

Validasi pertama memastikan tanggal penerimaan tidak melebihi tanggal hari ini dengan membandingkan tanggal_penerimaan dengan waktu sistem saat ini. Jika tanggal penerimaan lebih besar dari hari ini, StokMasukService mengembalikan error ErrStokMasukTanggalFuture.

Validasi kedua memastikan expired date lebih besar dari tanggal penerimaan. Jika expired_date kurang dari atau sama dengan tanggal_penerimaan, StokMasukService mengembalikan error ErrStokMasukExpiredTooEarly.

Validasi ketiga memastikan jumlah kemasan lebih dari 0. Jika seluruh validasi lolos, StokMasukService memanggil fungsi `generateKodeBatch(expiredDate)` untuk membuat kode batch otomatis. Fungsi ini menghasilkan kode unik berdasarkan tanggal kedaluwarsa dengan format seperti ED-YYYYMMDD-XXX, di mana XXX adalah sequence number untuk membedakan batch yang diterima pada hari yang sama dengan expired date yang sama.

StokMasukService kemudian melakukan transaksi database dengan memanggil beberapa repository secara berurutan. Pemanggilan pertama adalah `create(ctx, stokMasuk)` pada StokMasukRepository untuk menyimpan record transaksi stok masuk ke tabel stok_masuk. StokMasukRepository menjalankan query INSERT dan mengembalikan objek stok masuk beserta id yang baru dibuat.

Setelah record stok masuk berhasil disimpan, StokMasukService memanggil metode `createBatch(ctx, batch)` pada BatchRepository untuk membuat record batch baru di tabel batch_stok. Objek batch berisi produk_id, kode_batch, expired_date, jumlah_kemasan, dan referensi ke stok_masuk_id. BatchRepository menjalankan query INSERT dan mengembalikan objek batch lengkap.

Langkah terakhir adalah memperbarui total stok produk dengan memanggil metode `addStok(ctx, produkID, jumlah)` pada ProdukRepository. ProdukRepository menjalankan query UPDATE yang menambahkan jumlah kemasan ke field stok_kemasan dan menghitung ulang total_isi_tersedia dengan mengalikan penambahan stok dengan isi_per_kemasan produk.

Setelah seluruh operasi berhasil, objek stok masuk dikembalikan melalui return message ke StokMasukService, lalu ke StokMasukHandler. StokMasukHandler membentuk response sukses dengan status HTTP 201 Created dan data stok masuk yang baru dibuat. StokMasukPage menerima response, menutup formulir, menampilkan notifikasi sukses, dan me-refresh tabel.

### Alur Interaksi - Edit Stok Masuk

Proses edit dimulai ketika Admin Farmasi menekan tombol Ubah pada salah satu record stok masuk. StokMasukPage memanggil metode `getBatchUsage(batchID)` pada StokMasukHandler untuk memeriksa apakah batch telah digunakan dalam transaksi stok keluar.

StokMasukHandler memanggil metode `isBatchUsed(ctx, batchID)` pada StokMasukService. StokMasukService memanggil metode `countStokKeluarByBatch(ctx, batchID)` pada BatchRepository untuk menghitung jumlah transaksi stok keluar yang menggunakan batch tersebut.

BatchRepository menjalankan query SELECT COUNT pada tabel detail_stok_keluar dengan filter batch_id. Jika hasil COUNT lebih dari 0, method mengembalikan jumlah transaksi. StokMasukService mengembalikan error ErrBatchSudahDigunakan ke StokMasukHandler.

StokMasukHandler menerjemahkan error menjadi response HTTP 409 Conflict dengan pesan "Batch sudah digunakan dalam transaksi stok keluar, tidak dapat diubah atau dihapus." StokMasukPage menampilkan notifikasi error dan proses dihentikan.

Jika batch belum pernah digunakan (COUNT = 0), StokMasukPage menampilkan formulir edit yang telah terisi dengan data stok masuk terpilih. Admin Farmasi dapat mengubah tanggal penerimaan, expired date, atau jumlah kemasan. Perubahan produk tidak diizinkan untuk menjaga konsistensi batch.

Admin Farmasi melakukan perubahan dan menekan tombol Simpan. StokMasukPage memanggil metode `update(id, updateRequest)` pada StokMasukHandler dengan mengirimkan id stok masuk dan objek request berisi data yang diperbarui.

StokMasukHandler memanggil metode `update(ctx, id, request)` pada StokMasukService. StokMasukService melakukan validasi yang sama seperti pada proses tambah (tanggal tidak future, expired date valid, jumlah positif).

StokMasukService mengambil data stok masuk lama dengan memanggil metode `findByID(ctx, id)` pada StokMasukRepository untuk mendapatkan jumlah kemasan sebelumnya. Setelah itu, StokMasukService menghitung selisih antara jumlah baru dengan jumlah lama.

StokMasukService memanggil metode `update(ctx, id, stokMasuk)` pada StokMasukRepository untuk memperbarui record stok masuk. Kemudian memanggil metode `updateJumlahKemasan(ctx, batchID, jumlahBaru)` pada BatchRepository untuk memperbarui stok batch.

Terakhir, StokMasukService memanggil metode `adjustStok(ctx, produkID, selisih)` pada ProdukRepository untuk menyesuaikan total stok produk. Jika jumlah baru lebih besar, stok ditambah. Jika lebih kecil, stok dikurangi. ProdukRepository menjalankan query UPDATE dengan operasi increment atau decrement sesuai selisih.

Setelah seluruh operasi berhasil, StokMasukHandler membentuk response sukses dengan status HTTP 200. StokMasukPage menutup formulir, menampilkan notifikasi sukses, dan me-refresh tabel.

### Alur Interaksi - Hapus Stok Masuk

Ketika Admin Farmasi menekan tombol Hapus pada salah satu record stok masuk, proses validasi yang sama dengan edit dilakukan. StokMasukPage memanggil metode `delete(id)` pada StokMasukHandler.

StokMasukHandler memanggil metode `delete(ctx, id)` pada StokMasukService. StokMasukService memanggil metode `isBatchUsed(ctx, batchID)` pada BatchRepository untuk validasi. Jika batch telah digunakan, error ErrBatchSudahDigunakan dikembalikan dan ditampilkan sebagai notifikasi error.

Jika batch belum digunakan, StokMasukPage menampilkan dialog konfirmasi. Jika Admin Farmasi memilih "Lanjut", StokMasukService melanjutkan proses penghapusan.

StokMasukService mengambil data stok masuk dengan memanggil metode `findByID(ctx, id)` pada StokMasukRepository untuk mendapatkan jumlah kemasan dan produk_id. Kemudian memanggil metode `delete(ctx, id)` pada StokMasukRepository untuk menghapus record stok masuk.

StokMasukService memanggil metode `deleteBatch(ctx, batchID)` pada BatchRepository untuk menghapus record batch terkait. Terakhir, memanggil metode `reduceStok(ctx, produkID, jumlah)` pada ProdukRepository untuk mengurangi total stok produk sesuai jumlah yang dihapus.

StokMasukHandler membentuk response sukses dengan status HTTP 200 dan pesan konfirmasi. StokMasukPage menutup dialog, menampilkan notifikasi sukses, dan me-refresh tabel.

---

## 4.3.4.5 Sequence Diagram Kelola Stok Keluar

### Partisipan

Sequence diagram untuk use case Kelola Stok Keluar melibatkan partisipan berikut:

1. **Admin Farmasi** (Actor): Pengguna yang mencatat penggunaan produk
2. **StokKeluarPage** (Boundary): Komponen halaman yang menampilkan formulir tambah penggunaan
3. **StokKeluarHandler** (Control): Handler yang memproses request HTTP stok keluar
4. **StokKeluarService** (Control): Service yang mengimplementasikan logika FEFO dan pengelolaan stok keluar
5. **StokKeluarRepository** (Entity): Repository untuk akses data transaksi stok keluar
6. **BatchRepository** (Entity): Repository untuk mengambil batch prioritas dan mengelola stok batch
7. **KemasanTerbukaRepository** (Entity): Repository untuk mengelola kemasan terbuka pada produk Partial Use
8. **ProdukRepository** (Entity): Repository untuk akses data produk dan update total stok
9. **OpnameRepository** (Entity): Repository untuk memeriksa status sesi stok opname

### Alur Interaksi - Preview Batch Prioritas

Proses dimulai ketika Admin Farmasi mengakses menu Stok Keluar dan memilih tombol Tambah Penggunaan. StokKeluarPage menampilkan formulir yang berisi field Tanggal Penggunaan dan dropdown Produk.

Ketika Admin Farmasi memilih produk dari dropdown, StokKeluarPage memanggil metode `getPreviewBatch(produkID)` pada StokKeluarHandler untuk mendapatkan informasi batch prioritas berdasarkan FEFO.

StokKeluarHandler memanggil metode `getPreviewBatch(ctx, produkID)` pada StokKeluarService. StokKeluarService memanggil metode `findBatchPrioritas(ctx, produkID)` pada BatchRepository untuk mengambil batch dengan expired date paling awal yang masih memiliki stok.

BatchRepository menjalankan query SELECT pada tabel batch_stok dengan filter produk_id, jumlah_kemasan > 0, dan ORDER BY expired_date ASC LIMIT 1. Query mengembalikan objek batch prioritas yang berisi kode_batch, expired_date, dan jumlah_kemasan tersedia.

StokKeluarService memeriksa apakah batch yang dikembalikan masih dalam masa berlaku dengan membandingkan expired_date dengan tanggal sistem saat ini. Jika batch sudah expired, StokKeluarService mengembalikan error ErrBatchExpired ke StokKeluarHandler.

Jika batch masih berlaku, StokKeluarService membentuk objek PreviewBatchResponse yang berisi informasi batch prioritas dan status expired. Objek dikembalikan ke StokKeluarHandler yang mengirimkan response dengan status HTTP 200 ke StokKeluarPage.

StokKeluarPage menampilkan panel informasi yang memuat Batch Prioritas (kode batch), Expired Date, dan Status Expired (badge warna hijau untuk "Aman" atau merah untuk "Kadaluwarsa").

### Alur Interaksi - Tambah Penggunaan Produk Full Use

Setelah preview batch ditampilkan, StokKeluarPage memanggil metode `getProdukDetail(produkID)` pada ProdukHandler untuk mendapatkan pola penggunaan produk. ProdukHandler memanggil ProdukService yang memanggil metode `findByID(ctx, produkID)` pada ProdukRepository.

ProdukRepository mengembalikan objek produk yang berisi informasi lengkap termasuk pola_penggunaan. Jika pola_penggunaan adalah "Full Use", StokKeluarPage menampilkan field input Jumlah Kemasan pada panel informasi.

Admin Farmasi menginput jumlah kemasan yang digunakan dan menekan tombol Simpan. StokKeluarPage memanggil metode `create(stokKeluarRequest)` pada StokKeluarHandler dengan mengirimkan objek request berisi produk_id, tanggal_penggunaan, dan jumlah_kemasan.

StokKeluarHandler melakukan validasi input dan memanggil metode `create(ctx, request, userID)` pada StokKeluarService. StokKeluarService pertama-tama memanggil metode `isOpnameActive(ctx)` pada OpnameRepository untuk memeriksa apakah terdapat sesi stok opname yang sedang berlangsung.

OpnameRepository menjalankan query SELECT pada tabel sesi_opname untuk mencari record dengan status "aktif". Jika ditemukan sesi aktif, OpnameRepository mengembalikan true dan StokKeluarService mengembalikan error ErrOpnameSedangBerlangsung ke StokKeluarHandler.

StokKeluarHandler menerjemahkan error menjadi response HTTP 409 Conflict dengan pesan "Transaksi stok keluar tidak dapat dilakukan karena sesi stok opname sedang berlangsung." StokKeluarPage menampilkan notifikasi error.

Jika tidak ada sesi opname aktif, StokKeluarService memanggil metode `findBatchesFEFO(ctx, produkID)` pada BatchRepository untuk mengambil daftar batch yang diurutkan berdasarkan expired date secara ascending.

BatchRepository menjalankan query SELECT dengan filter produk_id dan jumlah_kemasan > 0, ORDER BY expired_date ASC. Query mengembalikan collection batch yang tersedia untuk produk tersebut.

StokKeluarService melakukan iterasi untuk mendistribusikan jumlah yang diminta ke batch-batch sesuai urutan FEFO. Proses dimulai dengan batch prioritas (expired date paling awal). Jika stok batch prioritas mencukupi untuk seluruh kebutuhan, StokKeluarService memanggil metode `reduceStokBatch(ctx, batchID, jumlah)` pada BatchRepository.

BatchRepository menjalankan query UPDATE pada tabel batch_stok untuk mengurangi field jumlah_kemasan sesuai jumlah yang digunakan. Operasi berhasil dikembalikan ke StokKeluarService.

Jika stok batch prioritas tidak mencukupi, StokKeluarService menerapkan batch splitting. Sistem mengambil seluruh stok dari batch prioritas dan mencatat sisanya sebagai kekurangan. Kemudian melanjutkan ke batch berikutnya dalam urutan FEFO untuk memenuhi kekurangan tersebut. Proses berlanjut hingga seluruh kebutuhan terpenuhi atau sampai tidak ada batch tersedia lagi.

Jika total stok seluruh batch tidak mencukupi jumlah yang diminta, StokKeluarService mengembalikan error ErrStokKurang ke StokKeluarHandler. Error diterjemahkan menjadi response HTTP 409 dengan pesan "Stok tidak mencukupi untuk jumlah yang diminta." StokKeluarPage menampilkan notifikasi error.

Jika distribusi berhasil, StokKeluarService memanggil metode `create(ctx, stokKeluar)` pada StokKeluarRepository untuk menyimpan record transaksi ke tabel stok_keluar. StokKeluarRepository menjalankan query INSERT dan mengembalikan objek stok keluar dengan id yang baru dibuat.

Untuk setiap batch yang digunakan, StokKeluarService memanggil metode `createDetail(ctx, detail)` pada StokKeluarRepository untuk menyimpan detail penggunaan ke tabel detail_stok_keluar. Setiap record detail berisi stok_keluar_id, batch_id, jumlah_kemasan_dipakai, dan timestamp.

Terakhir, StokKeluarService memanggil metode `reduceStok(ctx, produkID, totalJumlah)` pada ProdukRepository untuk mengurangi total stok produk. ProdukRepository menjalankan query UPDATE yang mengurangi field stok_kemasan dan total_isi_tersedia.

Setelah seluruh operasi berhasil, StokKeluarHandler membentuk response sukses dengan status HTTP 201 Created dan data transaksi stok keluar. StokKeluarPage menutup formulir, menampilkan notifikasi sukses, dan me-refresh halaman.

### Alur Interaksi - Tambah Penggunaan Produk Partial Use

Jika pola_penggunaan produk adalah "Partial Use", StokKeluarPage menampilkan informasi tambahan pada panel berupa Status Kemasan Terbuka, BUD (Beyond Use Date), dan Sisa Isi Saat Ini. StokKeluarPage juga menampilkan field input Jumlah Pemakaian dalam satuan isi yang sesuai dengan produk.

Sebelum Admin Farmasi menginput jumlah, StokKeluarPage memanggil metode `getKemasanTerbuka(produkID)` pada StokKeluarHandler untuk mengambil informasi kemasan terbuka aktif pada batch prioritas.

StokKeluarHandler memanggil metode `getKemasanTerbuka(ctx, produkID)` pada StokKeluarService. StokKeluarService memanggil metode `findKemasanTerbukaAktif(ctx, batchID)` pada KemasanTerbukaRepository untuk mencari kemasan terbuka yang masih aktif.

KemasanTerbukaRepository menjalankan query SELECT pada tabel kemasan_terbuka dengan filter batch_id dan status "aktif". Jika ditemukan kemasan terbuka aktif, repository mengembalikan objek yang berisi tanggal_dibuka, bud, dan sisa_isi.

StokKeluarService memeriksa status BUD dengan membandingkan bud dengan tanggal sistem saat ini. Jika BUD masih berlaku, informasi kemasan terbuka dikembalikan ke StokKeluarHandler yang mengirimkan response ke StokKeluarPage.

StokKeluarPage menampilkan informasi kemasan terbuka di panel. Admin Farmasi menginput jumlah pemakaian dalam satuan isi dan menekan tombol Simpan. StokKeluarPage memanggil metode `create(stokKeluarRequest)` pada StokKeluarHandler dengan mengirimkan objek request berisi produk_id, tanggal_penggunaan, dan jumlah_isi_dipakai.

StokKeluarHandler memanggil metode `create(ctx, request, userID)` pada StokKeluarService. Setelah validasi sesi opname, StokKeluarService memanggil metode `findKemasanTerbukaAktif(ctx, batchID)` pada KemasanTerbukaRepository.

Jika tidak terdapat kemasan terbuka aktif, StokKeluarService membuka kemasan baru dengan memanggil metode `openNewKemasan(ctx, batch)` pada internal logic. Proses ini mengurangi satu kemasan dari batch dengan memanggil metode `reduceStokBatch(ctx, batchID, 1)` pada BatchRepository.

StokKeluarService kemudian memanggil fungsi `calculateBUD(tanggalDibuka)` untuk menghitung BUD secara otomatis. Fungsi ini menambahkan 28 hari ke tanggal dibuka untuk menghasilkan BUD. Kemudian memanggil metode `getProdukIsiPerKemasan(ctx, produkID)` pada ProdukRepository untuk mendapatkan kapasitas isi per kemasan.

StokKeluarService memanggil metode `create(ctx, kemasanTerbuka)` pada KemasanTerbukaRepository untuk menyimpan record kemasan terbuka baru. Objek berisi batch_id, tanggal_dibuka, bud, sisa_isi (diinisialisasi dengan isi_per_kemasan), dan status "aktif".

Jika terdapat kemasan terbuka aktif, StokKeluarService memeriksa status BUD. Jika BUD telah terlewati, StokKeluarService memanggil metode `deactivateKemasan(ctx, kemasanID)` pada KemasanTerbukaRepository untuk mengubah status kemasan menjadi "nonaktif". Kemudian proses berlanjut dengan membuka kemasan baru seperti skenario sebelumnya.

Jika BUD masih berlaku, StokKeluarService memeriksa apakah jumlah_isi_dipakai melebihi sisa_isi kemasan terbuka. Jika melebihi, StokKeluarService mengembalikan error ErrIsiDipakaiMelebihiSisa ke StokKeluarHandler yang ditampilkan sebagai notifikasi error.

Jika jumlah tidak melebihi sisa, StokKeluarService memanggil metode `reduceIsi(ctx, kemasanID, jumlahIsi)` pada KemasanTerbukaRepository. KemasanTerbukaRepository menjalankan query UPDATE untuk mengurangi field sisa_isi sesuai jumlah yang dipakai.

Setelah sisa_isi diperbarui, KemasanTerbukaRepository memeriksa apakah sisa_isi telah mencapai 0. Jika ya, repository otomatis mengubah status kemasan menjadi "habis" dalam operasi UPDATE yang sama.

StokKeluarService kemudian menyimpan transaksi dengan memanggil metode `create(ctx, stokKeluar)` pada StokKeluarRepository. Record transaksi menyertakan flag pola_penggunaan "Partial Use" dan jumlah_isi_dipakai.

StokKeluarService memanggil metode `createDetail(ctx, detail)` pada StokKeluarRepository untuk menyimpan detail yang mencatat batch_id, kemasan_terbuka_id, dan jumlah_isi_dipakai.

Terakhir, StokKeluarService memanggil metode `reduceIsiTersedia(ctx, produkID, jumlahIsi)` pada ProdukRepository untuk mengurangi field total_isi_tersedia pada tabel produk.

StokKeluarHandler membentuk response sukses dengan status HTTP 201 Created. StokKeluarPage menutup formulir, menampilkan notifikasi sukses, dan me-refresh halaman.

---

## 4.3.4.6 Sequence Diagram Monitoring Stok

### Partisipan

Sequence diagram untuk use case Monitoring Stok melibatkan partisipan berikut:

1. **Admin Farmasi** (Actor): Pengguna yang memantau kondisi stok
2. **MonitoringStokPage** (Boundary): Komponen halaman monitoring dengan filter dan tab
3. **MonitoringHandler** (Control): Handler yang memproses request monitoring
4. **MonitoringService** (Control): Service yang mengambil data monitoring
5. **MonitoringRepository** (Entity): Repository khusus untuk query monitoring dengan status otomatis
6. **WorkerService** (Background Process): Service yang berjalan periodik untuk update status

### Alur Interaksi - Tampil Halaman Monitoring

Proses dimulai ketika Admin Farmasi mengakses menu Monitoring Stok. MonitoringStokPage memanggil metode lifecycle initialization yang memicu rendering komponen halaman.

MonitoringStokPage menampilkan antarmuka yang terdiri dari panel filter di bagian atas dan navigasi tab di bagian bawah. Panel filter memuat dropdown Kategori, dropdown Status, dan field Pencarian Produk. Navigasi tab terdiri dari tab "Produk Full Use" dan tab "Produk Partial Use".

Secara default, tab "Produk Full Use" aktif dan tidak ada filter yang diaplikasikan. MonitoringStokPage memanggil metode `getMonitoringData(filter)` pada MonitoringHandler dengan mengirimkan objek filter kosong untuk mengambil seluruh data.

MonitoringHandler memanggil metode `getAll(ctx, filter)` pada MonitoringService dengan meneruskan parameter filter. MonitoringService memanggil metode `findAllForMonitoring(ctx, filter)` pada MonitoringRepository.

MonitoringRepository menjalankan query SQL kompleks yang melakukan JOIN antara tabel produk, batch_stok, kategori, dan kemasan_terbuka. Query mengambil data berdasarkan pola_penggunaan produk untuk menentukan informasi yang perlu ditampilkan.

Untuk produk Full Use, query mengambil nama_produk, kode_batch, expired_date, jumlah_kemasan, dan menghitung indikator_expired berdasarkan selisih hari antara expired_date dengan tanggal sistem. Kategori indikator adalah "Aman" jika expired date lebih dari 30 hari, "Mendekati Expired" jika 7-30 hari, dan "Kadaluwarsa" jika sudah lewat atau kurang dari 7 hari.

Untuk produk Partial Use, query menambahkan informasi kemasan terbuka termasuk sisa_isi, tanggal_dibuka, bud, dan status_bud. Status BUD dihitung dengan membandingkan bud dengan tanggal sistem, menghasilkan kategori "BUD Aman" jika masih berlaku atau "BUD Kadaluwarsa" jika sudah terlewati.

Perhitungan status ini dilakukan secara real-time dalam query menggunakan CASE WHEN statement SQL, bukan di-cache. Data yang dikembalikan sudah termasuk badge status yang sesuai.

MonitoringRepository mengembalikan collection data monitoring ke MonitoringService, kemudian diteruskan ke MonitoringHandler yang membentuk response JSON dengan status HTTP 200. MonitoringStokPage menerima data dan melakukan rendering tabel sesuai tab yang aktif.

Pada tab "Produk Full Use", tabel menampilkan kolom Nama Produk, Kode Batch, Expired Date, Jumlah Kemasan Utuh, dan Status Expired dengan badge berwarna (hijau untuk "Aman", kuning untuk "Mendekati Expired", merah untuk "Kadaluwarsa").

Pada tab "Produk Partial Use", tabel menampilkan kolom Nama Produk, Kode Batch, Expired Date, Status Expired, Jumlah Kemasan Utuh, Sisa Isi, Tanggal Dibuka, BUD, dan Status BUD dengan badge berwarna.

### Alur Interaksi - Aplikasi Filter

Ketika Admin Farmasi memilih kategori dari dropdown filter, MonitoringStokPage menangkap event change dan memanggil metode `getMonitoringData(filter)` pada MonitoringHandler dengan mengirimkan objek filter yang berisi kategori_id.

MonitoringHandler memanggil MonitoringService yang memanggil MonitoringRepository dengan parameter filter. MonitoringRepository menambahkan kondisi WHERE kategori_id pada query SQL untuk membatasi hasil sesuai kategori yang dipilih.

Proses serupa terjadi ketika Admin Farmasi memilih filter Status (misalnya hanya menampilkan produk dengan status "Kadaluwarsa") atau menginput teks pada field Pencarian Produk. MonitoringRepository menambahkan kondisi filter yang sesuai pada query SQL.

Jika multiple filter diaplikasikan bersamaan (misalnya kategori + status + pencarian), MonitoringRepository menggabungkan seluruh kondisi filter menggunakan operator AND dalam clause WHERE. Data hasil filter dikembalikan dan ditampilkan di tabel.

### Alur Interaksi - Background Process Update Status

Secara paralel dengan interaksi Admin Farmasi, sistem menjalankan WorkerService sebagai goroutine yang berjalan secara periodik di background. WorkerService diinisialisasi saat aplikasi backend startup dan berjalan setiap interval tertentu (misalnya setiap 1 jam).

Pada setiap iterasi, WorkerService memanggil metode `updateExpiredStatus(ctx)` untuk memperbarui status batch yang telah melewati expired date. WorkerService memanggil metode `findExpiredBatches(ctx)` pada BatchRepository untuk mencari batch dengan expired_date kurang dari tanggal sistem dan status masih "aktif".

BatchRepository menjalankan query SELECT untuk mengidentifikasi batch yang kadaluwarsa. Untuk setiap batch yang ditemukan, WorkerService memanggil metode `updateStatus(ctx, batchID, status)` pada BatchRepository untuk mengubah status menjadi "expired".

WorkerService juga memanggil metode `updateBUDStatus(ctx)` untuk memperbarui status kemasan terbuka yang BUD-nya telah terlewati. WorkerService memanggil metode `findExpiredBUD(ctx)` pada KemasanTerbukaRepository untuk mencari kemasan terbuka dengan bud kurang dari tanggal sistem dan status masih "aktif".

KemasanTerbukaRepository menjalankan query SELECT dan mengembalikan collection kemasan yang BUD-nya expired. WorkerService memanggil metode `updateStatus(ctx, kemasanID, status)` untuk mengubah status menjadi "expired_bud".

Proses background ini tidak memerlukan interaksi langsung dengan Admin Farmasi. Ketika Admin Farmasi membuka atau me-refresh halaman monitoring, data yang ditampilkan sudah mencerminkan status terkini karena perhitungan status dilakukan real-time dalam query MonitoringRepository, bukan bergantung pada status yang di-cache.

---

## 4.3.4.7 Sequence Diagram Stok Opname

### Partisipan

Sequence diagram untuk use case Stok Opname melibatkan partisipan berikut:

1. **Admin Farmasi** (Actor): Pengguna yang melakukan stok opname
2. **StokOpnamePage** (Boundary): Komponen halaman dengan dua tab opname
3. **OpnameHandler** (Control): Handler yang memproses request stok opname
4. **OpnameService** (Control): Service yang mengelola sesi opname dan kalkulasi selisih
5. **OpnameRepository** (Entity): Repository untuk data sesi opname dan detail
6. **BatchRepository** (Entity): Repository untuk akses dan update stok batch
7. **KemasanTerbukaRepository** (Entity): Repository untuk akses dan update kemasan terbuka
8. **ProdukRepository** (Entity): Repository untuk recalculate total stok produk

### Alur Interaksi - Mulai Sesi Opname

Proses dimulai ketika Admin Farmasi mengakses menu Stok Opname dan menekan tombol "Mulai Stok Opname Baru". StokOpnamePage memanggil metode `startOpname()` pada OpnameHandler.

OpnameHandler memanggil metode `createSession(ctx, userID)` pada OpnameService. OpnameService memanggil metode `hasActiveSession(ctx)` pada OpnameRepository untuk memeriksa apakah sudah ada sesi opname yang sedang berlangsung.

OpnameRepository menjalankan query SELECT pada tabel sesi_opname untuk mencari record dengan status "aktif". Jika ditemukan sesi aktif, OpnameRepository mengembalikan true dan OpnameService mengembalikan error ke OpnameHandler.

Jika tidak ada sesi aktif, OpnameService memanggil metode `createSession(ctx, session)` pada OpnameRepository untuk membuat record sesi baru. Objek session berisi user_id, tanggal_opname (sistem saat ini), dan status "aktif". OpnameRepository menjalankan query INSERT dan mengembalikan objek sesi dengan id yang baru dibuat.

Setelah sesi dibuat, OpnameService memanggil metode `lockStokKeluar(ctx)` untuk mencegah transaksi stok keluar selama opname berlangsung. Implementasi lock menggunakan flag di konfigurasi sistem atau database yang diperiksa oleh StokKeluarService sebelum memproses transaksi baru.

OpnameHandler membentuk response sukses dengan status HTTP 201 dan data sesi opname. StokOpnamePage menerima response dan menampilkan antarmuka stok opname yang terdiri dari dua tab: "Tab Opname Full Use" dan "Tab Opname Partial Use".

### Alur Interaksi - Input Data Fisik Full Use

StokOpnamePage secara otomatis aktif pada tab "Tab Opname Full Use". StokOpnamePage memanggil metode `getDataOpnameFullUse()` pada OpnameHandler untuk mengambil data stok sistem untuk produk Full Use.

OpnameHandler memanggil metode `getDataFullUse(ctx)` pada OpnameService. OpnameService memanggil metode `findBatchesForOpnameFullUse(ctx)` pada BatchRepository.

BatchRepository menjalankan query yang melakukan JOIN antara tabel batch_stok dan produk dengan filter pola_penggunaan "Full Use". Query mengembalikan collection yang berisi nama_produk, kode_batch, expired_date, dan stok_sistem (jumlah_kemasan dari batch_stok) untuk setiap batch.

Data dikembalikan ke OpnameService, lalu ke OpnameHandler yang mengirimkan response ke StokOpnamePage. StokOpnamePage melakukan rendering tabel dengan kolom Nama Produk, Batch, Expired Date, Stok Sistem, Stok Fisik (input field), Selisih (calculated field), dan Keterangan (text area).

Admin Farmasi melakukan perhitungan fisik di gudang dan menginput hasil perhitungan ke kolom Stok Fisik untuk setiap baris. Setiap kali Admin Farmasi menginput atau mengubah nilai Stok Fisik, StokOpnamePage memanggil fungsi JavaScript lokal untuk menghitung selisih secara real-time.

Fungsi kalkulasi menghitung selisih dengan formula: `selisih = stokFisik - stokSistem`. Hasil kalkulasi langsung ditampilkan di kolom Selisih tanpa perlu request ke backend. Jika selisih bernilai 0, kolom ditampilkan tanpa highlight. Jika tidak 0, kolom di-highlight dengan warna untuk menarik perhatian.

### Alur Interaksi - Input Data Fisik Partial Use

Admin Farmasi berpindah ke tab "Tab Opname Partial Use". StokOpnamePage memanggil metode `getDataOpnamePartialUse()` pada OpnameHandler.

OpnameHandler memanggil metode `getDataPartialUse(ctx)` pada OpnameService. OpnameService memanggil metode `findBatchesForOpnamePartialUse(ctx)` pada BatchRepository dan metode `findKemasanTerbukaForOpname(ctx)` pada KemasanTerbukaRepository.

BatchRepository menjalankan query dengan filter pola_penggunaan "Partial Use" dan mengembalikan data batch. KemasanTerbukaRepository menjalankan query untuk mengambil data kemasan terbuka aktif dari setiap batch dengan field sisa_isi_sistem.

OpnameService menggabungkan kedua hasil query dan membentuk collection data untuk produk Partial Use. Data dikembalikan ke OpnameHandler yang mengirimkan response ke StokOpnamePage.

StokOpnamePage melakukan rendering tabel dengan kolom Nama Produk, Batch, Expired Date, Stok Sistem, Stok Fisik (input), Selisih Kemasan, Sisa Isi Kemasan Terbuka Sistem, Sisa Isi Kemasan Terbuka Fisik (input), Selisih Sisa Isi, dan Keterangan.

Admin Farmasi menginput jumlah kemasan fisik dan sisa isi fisik kemasan terbuka. StokOpnamePage melakukan kalkulasi real-time untuk kedua selisih: `selisihKemasan = stokFisik - stokSistem` dan `selisihSisaIsi = sisaIsiFisik - sisaIsiSistem`. Hasil ditampilkan di kolom masing-masing.

Jika produk secara fisik telah expired atau melewati BUD dan dimusnahkan, Admin Farmasi menginput nilai 0 pada kolom fisik yang sesuai dan mengisi kolom Keterangan dengan "Expired" atau "BUD Expired".

### Alur Interaksi - Validasi dan Selesaikan Opname

Setelah seluruh data fisik diinput, Admin Farmasi menekan tombol "Selesaikan Opname". StokOpnamePage memanggil metode `completeOpname(sesiID, dataOpname)` pada OpnameHandler dengan mengirimkan id sesi dan array data opname yang berisi stok fisik, selisih, dan keterangan untuk setiap item.

OpnameHandler memanggil metode `complete(ctx, sesiID, dataOpname)` pada OpnameService. OpnameService melakukan validasi untuk memeriksa apakah ada item dengan selisih tidak 0 yang belum memiliki keterangan.

OpnameService melakukan iterasi pada dataOpname dan memeriksa setiap item. Jika ditemukan item dengan selisih tidak 0 dan keterangan kosong, OpnameService mengembalikan error ke OpnameHandler yang ditampilkan sebagai notifikasi error. Admin Farmasi harus melengkapi keterangan sebelum dapat melanjutkan.

Jika validasi lolos, OpnameService memulai transaksi database untuk memperbarui stok. Untuk setiap item dalam dataOpname, OpnameService melakukan operasi berikut:

Untuk produk Full Use, OpnameService memanggil metode `updateStokBatch(ctx, batchID, stokFisik)` pada BatchRepository. BatchRepository menjalankan query UPDATE untuk mengubah field jumlah_kemasan menjadi nilai stok fisik hasil opname, menggantikan nilai sistem sebelumnya.

Untuk produk Partial Use, OpnameService memanggil metode `updateStokBatch(ctx, batchID, stokFisikKemasan)` pada BatchRepository untuk memperbarui jumlah kemasan utuh. Kemudian memanggil metode `updateSisaIsi(ctx, kemasanID, sisaIsiFisik)` pada KemasanTerbukaRepository untuk memperbarui sisa isi kemasan terbuka sesuai hasil perhitungan fisik.

Setelah seluruh batch dan kemasan terbuka diperbarui, OpnameService memanggil metode `recalculateTotalStok(ctx, produkID)` pada ProdukRepository untuk setiap produk yang terlibat dalam opname.

ProdukRepository menjalankan query agregasi yang menghitung ulang total_stok_kemasan dengan menjumlahkan jumlah_kemasan dari seluruh batch yang masih aktif untuk produk tersebut. Kemudian menghitung total_isi_tersedia dengan menjumlahkan (jumlah_kemasan \* isi_per_kemasan) ditambah sisa_isi dari kemasan terbuka aktif.

ProdukRepository menjalankan query UPDATE untuk memperbarui field stok_kemasan dan total_isi_tersedia pada tabel produk dengan hasil kalkulasi. Operasi ini memastikan data master produk mencerminkan kondisi fisik aktual di gudang.

Setelah update stok selesai, OpnameService menyimpan histori koreksi dengan memanggil metode `saveDetails(ctx, sesiID, details)` pada OpnameRepository. Untuk setiap item, OpnameRepository menyimpan record ke tabel detail_opname yang berisi sesi_opname_id, batch_id, stok_sistem, stok_fisik, selisih, keterangan, dan timestamp.

OpnameService kemudian memanggil metode `updateSessionStatus(ctx, sesiID, status)` pada OpnameRepository untuk mengubah status sesi dari "aktif" menjadi "selesai". OpnameRepository menjalankan query UPDATE dan mencatat waktu penyelesaian.

Terakhir, OpnameService memanggil metode `unlockStokKeluar(ctx)` untuk membuka kembali akses transaksi stok keluar yang sebelumnya di-lock.

OpnameHandler membentuk response sukses dengan status HTTP 200 dan pesan konfirmasi. StokOpnamePage menutup antarmuka opname, menampilkan notifikasi sukses "Proses stok opname telah berhasil diselesaikan", dan mengarahkan Admin Farmasi kembali ke halaman daftar riwayat opname atau dashboard.

### Kondisi Alternatif - Session Expired

Jika token JWT Admin Farmasi expired sebelum menekan tombol "Selesaikan Opname" (misalnya karena browser ditutup atau waktu idle terlalu lama), sistem secara otomatis mengakhiri sesi opname.

Mekanisme ini diimplementasikan melalui middleware autentikasi yang mendeteksi token expired. Ketika token tidak valid, middleware memanggil cleanup handler yang memanggil metode `cleanupExpiredSessions(ctx)` pada OpnameService.

OpnameService memanggil metode `findActiveSessions(ctx)` pada OpnameRepository untuk mencari sesi aktif. Untuk setiap sesi yang ditemukan, OpnameService memeriksa apakah session_id yang tersimpan di tabel users masih cocok dengan sesi yang aktif.

Jika session_id tidak cocok (berarti user sudah login dari device lain atau token expired), OpnameService memanggil metode `cancelSession(ctx, sesiID)` pada OpnameRepository untuk mengubah status sesi menjadi "dibatalkan" dan memanggil metode `unlockStokKeluar(ctx)` untuk melepas lock.

Seluruh data input fisik yang belum di-submit akan hilang karena hanya disimpan di state frontend yang tidak persisten. Admin Farmasi perlu memulai sesi opname baru untuk melanjutkan.

---

## 4.3.4.8 Sequence Diagram Laporan Stok

### Partisipan

Sequence diagram untuk use case Laporan Stok melibatkan partisipan berikut:

1. **Admin Farmasi** (Actor): Pengguna yang mengakses dan mengunduh laporan
2. **LaporanStokPage** (Boundary): Komponen halaman dengan formulir parameter laporan
3. **LaporanHandler** (Control): Handler yang memproses request laporan
4. **LaporanService** (Control): Service yang menghasilkan data laporan berdasarkan jenis
5. **LaporanRepository** (Entity): Repository yang menjalankan query agregasi untuk laporan

### Alur Interaksi - Tampil Halaman Laporan

Proses dimulai ketika Admin Farmasi mengakses menu Laporan Stok. LaporanStokPage menampilkan formulir parameter yang berisi dropdown Jenis Laporan dengan tiga pilihan: "Laporan Stok Masuk", "Laporan Stok Keluar", dan "Laporan Sisa Stok".

Formulir juga memuat field Tanggal Awal (date picker), field Tanggal Akhir (date picker), dropdown Kategori (opsional untuk filter), dropdown Produk (opsional untuk filter), serta tombol Tampilkan dan tombol Unduh/Export.

Admin Farmasi memilih jenis laporan yang diinginkan dari dropdown. Jika "Laporan Sisa Stok" dipilih, LaporanStokPage menampilkan label yang menjelaskan bahwa laporan ini akan menampilkan snapshot kondisi stok pada rentang tanggal yang dipilih.

### Alur Interaksi - Generate Laporan Stok Masuk

Admin Farmasi memilih "Laporan Stok Masuk" dari dropdown, mengisi tanggal awal dan tanggal akhir, kemudian menekan tombol Tampilkan. LaporanStokPage melakukan validasi client-side untuk memastikan tanggal akhir tidak lebih kecil dari tanggal awal.

Jika validasi lolos, LaporanStokPage memanggil metode `getStokMasuk(dari, sampai, kategoriID, produkID)` pada LaporanHandler dengan mengirimkan parameter yang dipilih.

LaporanHandler memanggil metode `getStokMasuk(ctx, dari, sampai, kategoriID, produkID)` pada LaporanService. LaporanService melakukan validasi parameter untuk memastikan tanggal valid dan kategoriID serta produkID (jika diisi) merujuk ke record yang ada.

LaporanService memanggil metode `findStokMasuk(ctx, params)` pada LaporanRepository dengan mengirimkan objek parameter filter. LaporanRepository menjalankan query SQL kompleks yang melakukan JOIN antara tabel stok_masuk, produk, batch_stok, dan kategori.

Query menggunakan clause WHERE untuk memfilter berdasarkan rentang tanggal (tanggal_penerimaan BETWEEN dari AND sampai), kategori_id (jika parameter kategoriID tidak kosong), dan produk_id (jika parameter produkID tidak kosong).

Query mengembalikan collection yang berisi tanggal_penerimaan, kode_batch, nama_produk, nama_kategori, expired_date, jumlah_kemasan, dan nama_user untuk setiap record transaksi stok masuk dalam periode yang dipilih. Data diurutkan berdasarkan tanggal_penerimaan secara descending.

LaporanRepository mengembalikan collection ke LaporanService, yang membentuk objek response dengan struktur laporan. LaporanService menghitung total agregasi seperti total_kemasan_masuk untuk seluruh record yang dikembalikan.

LaporanService mengembalikan data laporan ke LaporanHandler yang membentuk response JSON dengan status HTTP 200. LaporanStokPage menerima data dan melakukan rendering tabel dengan kolom Tanggal Penerimaan, Kode Batch, Nama Produk, Kategori, Expired Date, Jumlah Kemasan, dan Petugas.

Tabel menampilkan baris data untuk setiap transaksi, dan di bagian bawah tabel ditampilkan baris total yang menunjukkan agregasi total_kemasan_masuk untuk seluruh periode.

### Alur Interaksi - Generate Laporan Stok Keluar

Admin Farmasi memilih "Laporan Stok Keluar" dan mengisi parameter dengan cara yang sama seperti Laporan Stok Masuk. LaporanStokPage memanggil metode `getStokKeluar(dari, sampai, kategoriID, produkID)` pada LaporanHandler.

LaporanHandler memanggil metode `getStokKeluar(ctx, dari, sampai, kategoriID, produkID)` pada LaporanService. LaporanService memanggil metode `findStokKeluar(ctx, params)` pada LaporanRepository.

LaporanRepository menjalankan query yang melakukan JOIN antara tabel stok_keluar, detail_stok_keluar, batch_stok, produk, dan kategori. Query memfilter berdasarkan tanggal_penggunaan dalam rentang yang ditentukan serta kategori dan produk jika parameter diisi.

Query mengembalikan collection yang berisi tanggal_penggunaan, nama_produk, nama_kategori, kode_batch, pola_penggunaan, jumlah_kemasan_dipakai (untuk Full Use), jumlah_isi_dipakai (untuk Partial Use), dan nama_user.

Untuk produk Full Use, kolom yang relevan adalah jumlah_kemasan_dipakai. Untuk produk Partial Use, kolom yang relevan adalah jumlah_isi_dipakai dengan satuan_isi yang sesuai (ml, IU, dll).

LaporanRepository mengembalikan data ke LaporanService yang menghitung agregasi terpisah untuk produk Full Use (total_kemasan_keluar) dan Partial Use (total_isi_keluar). Data dikembalikan ke LaporanHandler yang mengirimkan response ke LaporanStokPage.

LaporanStokPage melakukan rendering tabel dengan kolom Tanggal Penggunaan, Nama Produk, Kategori, Kode Batch, Pola Penggunaan, Jumlah Dipakai (dengan satuan yang sesuai), dan Petugas. Baris total menampilkan agregasi berdasarkan pola penggunaan.

### Alur Interaksi - Generate Laporan Sisa Stok

Admin Farmasi memilih "Laporan Sisa Stok" dan mengisi parameter tanggal. Untuk laporan ini, tanggal yang dipilih menentukan snapshot kondisi stok pada periode tersebut, bukan transaksi dalam rentang tanggal.

LaporanStokPage memanggil metode `getSisaStok(dari, sampai, kategoriID, produkID)` pada LaporanHandler. LaporanHandler memanggil metode `getSisaStok(ctx, dari, sampai, kategoriID, produkID)` pada LaporanService.

LaporanService memanggil metode `findSisaStok(ctx, params)` pada LaporanRepository. LaporanRepository menjalankan query yang menghitung saldo akhir persediaan dengan logika berikut:

Query mengambil data dari tabel produk dengan JOIN ke batch_stok dan kategori. Untuk setiap produk, query menghitung stok_awal (stok sebelum tanggal_awal), stok_masuk (total penerimaan dalam periode), stok_keluar (total penggunaan dalam periode), dan saldo_akhir.

Perhitungan stok_awal dilakukan dengan subquery yang menjumlahkan seluruh transaksi stok masuk hingga sebelum tanggal_awal dikurangi seluruh transaksi stok keluar hingga sebelum tanggal_awal.

Perhitungan stok_masuk menggunakan subquery yang menjumlahkan jumlah_kemasan dari tabel stok_masuk dengan filter tanggal_penerimaan BETWEEN dari AND sampai untuk produk tersebut.

Perhitungan stok_keluar menggunakan subquery yang menjumlahkan jumlah_kemasan_dipakai dari detail_stok_keluar dengan filter tanggal_penggunaan dalam rentang yang sama.

Saldo_akhir dihitung dengan formula: stok_awal + stok_masuk - stok_keluar. Query juga menyertakan expired_date_terdekat dari batch prioritas untuk setiap produk.

LaporanRepository mengembalikan collection yang berisi nama_produk, nama_kategori, satuan (kemasan atau isi sesuai pola_penggunaan), stok_awal, stok_masuk, stok_keluar, saldo_akhir, dan expired_date_terdekat.

Data dikembalikan ke LaporanService yang membentuk response laporan. LaporanHandler mengirimkan response ke LaporanStokPage yang melakukan rendering tabel dengan kolom Nama Produk, Kategori, Satuan, Stok Awal, Stok Masuk, Stok Keluar, Saldo Akhir, dan Expired Date Terdekat.

### Alur Interaksi - Unduh/Export Laporan

Setelah laporan ditampilkan, Admin Farmasi dapat menekan tombol Unduh/Export untuk menyimpan laporan dalam format file. LaporanStokPage memanggil metode yang sama dengan parameter tambahan format "excel" atau "pdf".

LaporanHandler memanggil LaporanService yang mengambil data yang sama seperti proses tampilkan, namun memanggil fungsi utility untuk mengonversi data menjadi format file yang diminta.

Jika format excel dipilih, LaporanService memanggil fungsi `generateExcel(data, headers)` yang membentuk file spreadsheet dengan library seperti excelize atau xlsx. Fungsi membuat worksheet dengan header kolom dan baris data, kemudian mengembalikan file buffer.

Jika format pdf dipilih, LaporanService memanggil fungsi `generatePDF(data, headers)` yang membentuk dokumen PDF dengan library seperti gofpdf. Fungsi membuat tabel dengan styling yang sesuai.

File buffer dikembalikan ke LaporanHandler yang membentuk response dengan content-type yang sesuai (application/vnd.ms-excel atau application/pdf) dan header Content-Disposition untuk trigger download.

LaporanStokPage menerima response dan browser secara otomatis mendownload file dengan nama yang digenerate sesuai jenis laporan dan tanggal (misalnya "Laporan_Stok_Masuk_2024-01-01_2024-01-31.xlsx").

---

## Penutup

Kedelapan deskripsi sequence diagram di atas merepresentasikan interaksi antar objek dalam Sistem Manajemen Stok Farmasi Internal Freya Skin Clinic secara lengkap. Setiap use case digambarkan melalui pertukaran pesan synchronous antara objek-objek yang terstruktur dalam arsitektur berlapis, mengikuti pola Boundary-Control-Entity.

Deskripsi sequence diagram ini menekankan pada alur komunikasi antar objek tanpa menggambarkan detail implementasi internal seperti algoritma perhitungan atau struktur data yang digunakan. Fokus deskripsi adalah pada pemanggilan metode, parameter yang dikirimkan, nilai yang dikembalikan, serta kondisi alternatif yang mungkin terjadi dalam setiap interaksi.

Penerapan metode FEFO sebagai mekanisme prioritas pengeluaran stok tercermin dalam interaksi antara StokKeluarService dengan BatchRepository yang selalu mengambil batch berdasarkan urutan expired date paling awal. Pengelolaan produk Full Use dan Partial Use beserta mekanisme Beyond Use Date (BUD) digambarkan melalui percabangan alur pada sequence diagram Kelola Stok Keluar yang membedakan perlakuan berdasarkan pola_penggunaan produk.

Seluruh deskripsi sequence diagram ini disusun berdasarkan analisis terhadap source code actual sistem yang mengimplementasikan arsitektur Clean Architecture dengan pemisahan tanggung jawab yang jelas antara lapisan Handler (HTTP), Service (business logic), dan Repository (data access), sebagaimana dijelaskan dalam activity diagram pada dokumen Source of Truth sistem.
