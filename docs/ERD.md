# ERD & Entity Definition - TanyaJurnal (Revisi 1.1)

**Versi:** 1.1  
**Tanggal:** 20 Juni 2026

---

## 1. Design Philosophy

- **Workspace adalah root object** ,  semua aktivitas riset berada di dalam Workspace.
- **Simplicity di V0** ,  hindari kompleksitas yang tidak perlu.
- **Research Continuity** ,  setiap interaksi harus berkontribusi ke memori jangka panjang.
- **Lean Entity** ,  jangan menambah entity kecuali benar-benar dibutuhkan.

---

## 2. Entity List

### User

| Field         | Type     | Notes                                      |
|---------------|----------|--------------------------------------------|
| id            | UUID     | PK                                         |
| email         | String   | Unique                                     |
| emailVerified | DateTime | Nullable ,  diisi oleh Auth.js              |
| name          | String   | **Nullable** (lihat catatan di §6)         |
| image         | String   | **Nullable** (lihat catatan di §6)         |
| createdAt     | DateTime |                                            |
| updatedAt     | DateTime |                                            |

> `name` & `image` sengaja dibuat **nullable** demi kompatibilitas dengan Auth.js DrizzleAdapter. Lihat **§6 Catatan Keputusan**.

### Workspace

| Field       | Type     | Notes                          |
|-------------|----------|--------------------------------|
| id          | UUID     | PK                             |
| userId      | UUID     | FK → User                      |
| title       | String   |                                |
| description | String   | Opsional                       |
| archived    | Boolean  | Default: false                 |
| createdAt   | DateTime |                                |
| updatedAt   | DateTime |                                |

> **Workspace adalah root object.**

### Conversation

| Field        | Type     | Notes                     |
|--------------|----------|---------------------------|
| id           | UUID     | PK                        |
| workspaceId  | UUID     | FK → Workspace            |
| title        | String   |                           |
| createdAt    | DateTime |                           |
| updatedAt    | DateTime |                           |

### Message

| Field           | Type     | Notes                          |
|-----------------|----------|--------------------------------|
| id              | UUID     | PK                             |
| conversationId  | UUID     | FK → Conversation              |
| role            | Enum     | `user` / `assistant`           |
| content         | Text     |                                |
| createdAt       | DateTime |                                |

> V0 menggunakan struktur sederhana ini.  
> Metadata (sources, confidence, model, dll) akan dipertimbangkan di V2/V3.

### Search

| Field            | Type     | Notes                                      |
|------------------|----------|--------------------------------------------|
| id               | UUID     | PK                                         |
| workspaceId      | UUID     | FK → Workspace                             |
| conversationId   | UUID     | FK → Conversation (nullable)               |
| query            | String   |                                            |
| createdAt        | DateTime |                                            |

> `conversationId` dibuat nullable karena user bisa search dari luar conversation.

### Paper

| Field         | Type     | Notes                              |
|---------------|----------|------------------------------------|
| id            | UUID     | PK                                 |
| semanticId    | String   | ID dari Semantic Scholar           |
| title         | String   |                                    |
| authors       | JSON     | Array of authors (V0)              |
| abstract      | Text     |                                    |
| year          | Integer  |                                    |
| venue         | String   |                                    |
| pdfUrl        | String   |                                    |
| doi           | String   |                                    |
| citationCount | Integer  |                                    |
| createdAt     | DateTime |                                    |

> `authors` pakai JSON di V0. Bisa dinormalisasi nanti kalau dibutuhkan.

### SavedPaper

| Field       | Type     | Notes                          |
|-------------|----------|--------------------------------|
| id          | UUID     | PK                             |
| workspaceId | UUID     | FK → Workspace                 |
| paperId     | UUID     | FK → Paper                     |
| createdAt   | DateTime |                                |

> Junction table. `notes` akan ditambahkan di V1.

---

## 2b. Auth.js Infrastructure Tables

> ⚠️ **Bukan bagian dari 7 entitas utama ERD.**
> Tabel-tabel berikut adalah **infrastruktur Auth.js** (dikelola otomatis oleh
> `DrizzleAdapter`). Tabel ini tidak boleh di-query langsung oleh logika aplikasi
> dan tidak mencerminkan domain riset ,  keberadaannya murni untuk autentikasi.
> Skema mengikuti kontrak resmi Auth.js v4.

### accounts

OAuth account linkage (mis. Google). Satu User bisa punya banyak account.

| Field             | Type    | Notes                                   |
|-------------------|---------|-----------------------------------------|
| userId            | UUID    | FK → User (cascade)                     |
| type              | String  | `oauth` / `oidc` / `email` / `webauthn` |
| provider          | String  | mis. `google`                           |
| providerAccountId | String  | ID akun di sisi provider                |
| refresh_token     | String  | Nullable                                |
| access_token      | String  | Nullable                                |
| expires_at        | Integer | Nullable                                |
| token_type        | String  | Nullable                                |
| scope             | String  | Nullable                                |
| id_token          | String  | Nullable                                |
| session_state     | String  | Nullable                                |

> **PK komposit:** (`provider`, `providerAccountId`).

### sessions

Database session store. Cookie browser hanya menyimpan `sessionToken` opak yang menunjuk ke baris ini.

| Field        | Type     | Notes                |
|--------------|----------|----------------------|
| sessionToken | String   | PK                   |
| userId       | UUID     | FK → User (cascade)  |
| expires      | DateTime |                      |

### verification_tokens

Token verifikasi (email magic-link). Opsional di V0 karena hanya memakai Google OAuth, tapi diwajibkan oleh adapter.

| Field      | Type     | Notes  |
|------------|----------|--------|
| identifier | String   |        |
| token      | String   |        |
| expires    | DateTime |        |

> **PK komposit:** (`identifier`, `token`).

---

## 3. Entity Relationship

**Domain (7 entitas utama):**

```
User
└── Workspace (1:N)
    ├── Conversation (1:N)
    │     └── Message (1:N)
    ├── Search (1:N)
    └── SavedPaper (1:N) ──── Paper (N:1)
```

**Auth.js (infrastruktur, terpisah dari domain):**

```
User
├── accounts (1:N)
└── sessions (1:N)
verification_tokens  (berdiri sendiri)
```

---

## 4. Design Decisions

| Keputusan                        | Alasan |
|----------------------------------|--------|
| **Workspace sebagai root**       | Semua aktivitas riset terorganisir per proyek |
| **Search punya `conversationId` (nullable)** | Memberi konteks tanpa memaksa |
| **Message tetap simple di V0**   | Menghindari over-engineering |
| **SavedPaper sebagai junction**  | Paper bisa digunakan di banyak workspace |
| **Tidak ada Folder / Notes / Tag di V0** | Menjaga simplicity |
| **Tabel auth terpisah dari domain** | Dikelola Auth.js DrizzleAdapter, bukan logika riset (lihat §2b & §6) |
| **`name` & `image` nullable di User** | Kompatibilitas kontrak AdapterUser Auth.js (lihat §6) |

---

## 5. V0 Entity Scope

Entity yang digunakan di V0:
- User
- Workspace
- Conversation
- Message
- Search
- Paper
- SavedPaper

Entity yang belum dipakai di V0:
- Notes (V1)

---

## 6. Catatan Keputusan: Integrasi Auth.js

**Konteks.** Autentikasi V0 memakai Auth.js v4 dengan `DrizzleAdapter` dan
`session.strategy: "database"`. Adapter mengelola sendiri pembuatan user dan
sesi, sehingga schema harus mengikuti kontraknya.

**Keputusan 1 ,  Tabel auth dipisah dari domain.**
`accounts`, `sessions`, dan `verification_tokens` (§2b) **bukan** bagian dari 7
entitas riset. Mereka infrastruktur murni, di-generate mengikuti spesifikasi
Auth.js, dan tidak boleh dijadikan acuan domain. Hanya `users` yang dipakai
bersama oleh auth dan domain (sebagai pemilik Workspace).

**Keputusan 2 ,  `name` & `image` di `users` jadi nullable.**
ERD awal menandai `name` sebagai non-nullable. Namun kontrak `AdapterUser`
Auth.js memperlakukan `name`/`image` sebagai opsional: `createUser()` mengisi
kolom ini dari profil provider saat sign-up, dan tidak semua provider
(mis. Email magic-link) mengirim `name`. Jika kolom `notNull`, sign-up via
provider tersebut akan **gagal di level DB**.

> **Trade-off yang disengaja:** jaminan "name selalu terisi" dipindahkan dari
> *constraint database* ke *level aplikasi* (mis. callback `signIn` atau langkah
> onboarding). Ini menjaga sign-up tetap robust untuk provider apa pun di masa
> depan tanpa mengubah skema lagi.

---

**Selesai.**