-- Script untuk Cleansing Data Produksi dan Seed Data Dummy
-- Freya Skin Clinic Backend
-- 
-- Cara menjalankan:
-- psql <DATABASE_URL> -f scripts/reset_and_seed.sql
-- atau
-- make reset-seed-prod

-- ============================================================================
-- 1. CLEANSING DATA (DELETE ALL TRANSACTION DATA)
-- ============================================================================

BEGIN;

-- Hapus semua data transaksi (keep referential integrity)
DELETE FROM detail_opname;
DELETE FROM stok_opname;
DELETE FROM stok_keluar;
DELETE FROM kemasan_terbuka;
DELETE FROM stok_masuk;
DELETE FROM batch_stok;
DELETE FROM produk;
DELETE FROM kategori;

-- Reset users dan set semua ke default password
UPDATE users SET 
    password_hash = '$2a$12$TePmBcHvyRaCr84TLd4S.uUetrP0DuneS9/4XJiUByGcyf7zziXJy',
    is_default_password = true,
    session_id = NULL,
    updated_at = NOW();

COMMIT;

-- ============================================================================
-- 2. SEED DATA DUMMY
-- ============================================================================

BEGIN;

-- ──────────────────────────────────────────────────────────────────────────
-- 2.1 KATEGORI (5 kategori - sesuai bisnis klinik kulit)
-- ──────────────────────────────────────────────────────────────────────────

INSERT INTO kategori (id, kode_kategori, nama_kategori) VALUES
('11111111-1111-1111-1111-111111111111', 'KAT-001', 'Skincare'),
('22222222-2222-2222-2222-222222222222', 'KAT-002', 'Injectable'),
('33333333-3333-3333-3333-333333333333', 'KAT-003', 'Obat'),
('44444444-4444-4444-4444-444444444444', 'KAT-004', 'Threadlift'),
('55555555-5555-5555-5555-555555555555', 'KAT-005', 'Facial IPL Laser');

COMMIT;

-- ============================================================================
-- SELESAI
-- ============================================================================

-- Verifikasi hasil
SELECT 'Kategori:' AS tabel, COUNT(*) AS jumlah FROM kategori
UNION ALL
SELECT 'Produk:', COUNT(*) FROM produk
UNION ALL
SELECT 'Users (default password):', COUNT(*) FROM users WHERE is_default_password = true;
