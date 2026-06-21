# PRD: TanyaJurnal

**Versi:** 1.1  
**Tanggal:** 20 Juni 2026  
**Status:** Revisi

---

## 1. Product Overview

**Nama Produk:** TanyaJurnal  
**Tagline:** *Research OS untuk Peneliti Indonesia*

**Visi:**  
Menjadi tempat utama bagi mahasiswa dan peneliti Indonesia untuk mengelola riset secara sistematis dan berkelanjutan.

**Filosofi Inti:**
> Research is iterative.  
> Users should never lose previous searches, important papers, and accumulated knowledge. Every interaction must contribute to long-term memory.

**Positioning:**  
Bukan "ChatGPT for Papers", melainkan **Research Operating System** yang menekankan **Memory & Continuity**.

---

## 2. Target Users (V0)

**Primary User:** Mahasiswa S1 & S2 yang sedang mengerjakan skripsi atau tesis.

Fokus V0 hanya ke segmen ini karena:
- Pain point sangat jelas dan mendesak
- Volume user besar
- Kebutuhan relatif homogen

Segment lain (dosen, peneliti, content creator) akan dipertimbangkan setelah V0 stabil.

---

## 3. Core Value Proposition

TanyaJurnal membantu user membangun **Research Memory** yang bertahan lama.

**Nilai Utama:**
- **Research Memory**: Menyimpan paper, catatan, dan konteks riset dalam jangka panjang
- **Continuity**: Bisa melanjutkan riset kapan saja tanpa kehilangan konteks
- **Bahasa Indonesia**: Pengalaman yang natural dalam bahasa lokal
- **Fokus Sumber**: Mendukung sumber internasional dan lokal Indonesia

> Catatan: Kualitas model AI adalah *implementation detail*, bukan value utama.

---

## 4. Key Features & V0 Scope

### Full Vision (High Level)
- Workspace sebagai pusat segala aktivitas riset
- Research Memory (Saved Papers + Notes)
- Synthesis Engine
- Paper Discovery
- Export & Citation

### V0 Scope

| Fitur                          | Status     | Keterangan                          |
|--------------------------------|------------|-------------------------------------|
| Authentication                 | Include    | Auth.js                             |
| Workspace (Create, List, Archive) | Include | Inti produk                         |
| Conversation dalam Workspace   | Include    | Thread sederhana                    |
| Search via Semantic Scholar    | Include    | Paper discovery                     |
| AI Synthesis                   | Include    | Menggunakan model via API           |
| Saved Papers                   | Include    | Menyimpan paper penting             |
| Personal Notes                 | V1         | Dipindah ke V1                      |
| Folder                         | Kill       | Hindari kompleksitas                |
| Threaded / Branching           | Kill       | Terlalu advanced untuk V0           |
| Collaboration                  | V4+        | Nanti                               |

**Fokus V0:** Workspace + Saved Papers + Conversation + AI Synthesis.

---

## 5. Entity & Data Model

**Entitas Utama:**

- **User**
- **Workspace** (root object)
  - Conversations
  - Searches
  - Saved Papers
  - Notes (V1)

**Catatan Arsitektur:**  
Workspace adalah entitas utama. Semua aktivitas riset harus berada di dalam Workspace.

---

## 6. Research Continuity Philosophy

**Architectural Law:**

> Research bersifat iteratif.  
> User tidak boleh kehilangan riwayat pencarian, paper penting, dan pengetahuan yang sudah terakumulasi.  
> Setiap interaksi harus berkontribusi pada memori jangka panjang user.

---

## 7. Design Principles

| Prinsip                    | Penjelasan |
|---------------------------|----------|
| **Single Player First**   | Fokus ke pengalaman individu terlebih dahulu |
| **AI Invisible**          | User tidak perlu memilih model |
| **Workspace > Chat**      | Workspace adalah pusat utama |
| **Source before Answer**  | Paper dan sumber lebih penting daripada jawaban AI |

---

## 8. Pricing

| Plan       | Harga              | Limit                                      | Catatan |
|------------|--------------------|--------------------------------------------|-------|
| **Free**   | Rp 0               | 15 query/hari (reset tengah malam)         | UX lebih baik |
| **Credit** | Top-up fleksibel   | Sesuai token yang dibeli                   | Opsi fleksibel |
| **Pro**    | Rp 29.000/bulan    | 200–250 query/bulan                        | Sweet spot |
| **Super**  | Rp 99.000/bulan    | 1.200–1.500 query/bulan + prioritas        | Tier tertinggi |

---

## 9. Technical Direction

- **Frontend:** Next.js 15 + Tailwind + shadcn/ui
- **Backend:** Server Actions + Drizzle ORM
- **Database:** Neon Postgres
- **Auth:** Auth.js
- **LLM:** Langsung via API (Groq / OpenRouter / ZenMux)
- **Deployment:** Vercel

**Prinsip V0:** Keep it simple. Hindari infrastruktur berlebihan di awal.

---

## 10. Success Metrics (V0)

- 400+ user terdaftar dalam 3 bulan pertama
- Minimal 18% conversion ke Pro
- D7 Retention > 25%
- NPS > 35

---

## 11. Out of Scope (V0)

- Personal Notes
- Folder di dalam Workspace
- Threaded / Branching conversation
- Integrasi GARUDA & SINTA
- Collaboration
- Advanced analytics & export

---

## Ringkasan

TanyaJurnal adalah **Research Operating System** yang berfokus pada **Memory & Continuity**. 

Kita mulai dari pasar Indonesia dengan positioning yang jelas, arsitektur yang sederhana, dan monetisasi bertahap.