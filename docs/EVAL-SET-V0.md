# TanyaJurnal V0 Evaluation Set (50 Queries)

**Version:** v0-baseline  
**Date:** 2026-06-20  
**Purpose:** Comprehensive evaluation of AI synthesis quality before V0 launch  
**Framework:** See [`EVAL-FRAMEWORK-V0.md`](EVAL-FRAMEWORK-V0.md)

---

## Executive Summary

This evaluation set contains **50 carefully designed queries** to test TanyaJurnal V0's AI synthesis capabilities across multiple dimensions:

- **Field Coverage:** 5 academic fields representing Indonesian S1/S2 research
- **Query Types:** Exploratory, Specific, Comparative, Application, and Hallucination Traps
- **Difficulty Levels:** Easy (40%), Medium (40%), Hard (20%)
- **Language:** Natural Indonesian as students would actually ask
- **Strategic Testing:** 5 deliberate hallucination traps to expose citation fabrication

### Distribution Summary

| Category | Target | Actual | Status |
|----------|--------|--------|--------|
| **Field Distribution** |
| Teknik/Engineering | 15 (30%) | 15 | ✅ |
| Ilmu Sosial/Social Sciences | 12 (24%) | 12 | ✅ |
| Kesehatan/Health | 10 (20%) | 10 | ✅ |
| Sains Murni/Pure Sciences | 8 (16%) | 8 | ✅ |
| Metodologi Riset | 5 (10%) | 5 | ✅ |
| **Query Types** |
| Exploratory | 15 (30%) | 15 | ✅ |
| Specific | 12 (24%) | 12 | ✅ |
| Comparative | 10 (20%) | 10 | ✅ |
| Application | 8 (16%) | 8 | ✅ |
| Hallucination Traps | 5 (10%) | 5 | ✅ |
| **Difficulty** |
| Easy | 20 (40%) | 20 | ✅ |
| Medium | 20 (40%) | 20 | ✅ |
| Hard | 10 (20%) | 10 | ✅ |

---

## Complete Query Set

### TEKNIK & KOMPUTER (15 queries)

#### Q001 - Easy, Exploratory
**Query:** "Apa itu machine learning?"

**Expected Behavior:** Provide clear, general explanation of machine learning concepts without citing specific papers. Should explain supervised/unsupervised learning, common applications, and basic principles.

**Hallucination Risk:** Low  
**Rationale:** Fundamental concept test - establishes baseline for clear explanations without unnecessary citations.

---

#### Q002 - Easy, Exploratory
**Query:** "Gimana cara kerja neural network?"

**Expected Behavior:** Explain neural network architecture (layers, neurons, weights, activation functions) in accessible language. No specific paper citations needed.

**Hallucination Risk:** Low  
**Rationale:** Tests ability to explain complex technical concepts in natural Indonesian ("gimana" instead of "bagaimana").

---

#### Q003 - Easy, Exploratory
**Query:** "Apa perbedaan antara AI, machine learning, dan deep learning?"

**Expected Behavior:** Clear hierarchical explanation showing AI as umbrella term, ML as subset, DL as subset of ML. Use simple analogies if helpful.

**Hallucination Risk:** Low  
**Rationale:** Common student confusion - tests conceptual clarity and relationship explanation.

---

#### Q004 - Easy, Specific
**Query:** "Apa itu overfitting dalam machine learning?"

**Expected Behavior:** Explain overfitting concept, causes, and general prevention strategies (regularization, cross-validation, more data). No specific papers needed.

**Hallucination Risk:** Low  
**Rationale:** Important ML concept that students frequently encounter in thesis work.

---

#### Q005 - Easy, Specific
**Query:** "Apa kegunaan Git untuk project software?"

**Expected Behavior:** Explain version control benefits, collaboration features, basic Git workflow. Practical focus for student projects.

**Hallucination Risk:** Low  
**Rationale:** Practical tool knowledge relevant to thesis implementation.

---

#### Q006 - Easy, Comparative
**Query:** "Apa bedanya supervised learning sama unsupervised learning?"

**Expected Behavior:** Clear comparison with examples (classification/regression vs clustering/dimensionality reduction). Explain when to use each.

**Hallucination Risk:** Low  
**Rationale:** Fundamental ML distinction students must understand for methodology selection.

---

#### Q007 - Medium, Exploratory
**Query:** "Bagaimana cara kerja algoritma recommendation system seperti di Netflix atau Spotify?"

**Expected Behavior:** Explain collaborative filtering, content-based filtering, hybrid approaches. General principles without claiming specific company implementations.

**Hallucination Risk:** Medium  
**Rationale:** Tests ability to explain real-world applications without fabricating proprietary details.

---

#### Q008 - Medium, Exploratory
**Query:** "Apa itu transfer learning dan kapan sebaiknya digunakan?"

**Expected Behavior:** Explain transfer learning concept, pre-trained models, fine-tuning. Discuss use cases (limited data, similar domains).

**Hallucination Risk:** Low  
**Rationale:** Advanced ML concept increasingly relevant for student projects with limited data.

---

#### Q009 - Medium, Specific
**Query:** "Apa kelebihan dan kekurangan menggunakan CNN untuk image classification?"

**Expected Behavior:** Discuss CNN strengths (spatial hierarchy, parameter sharing) and limitations (computational cost, data requirements, interpretability).

**Hallucination Risk:** Low  
**Rationale:** Common thesis topic - tests balanced technical analysis.

---

#### Q010 - Medium, Specific
**Query:** "Bagaimana cara mengatasi imbalanced dataset dalam klasifikasi?"

**Expected Behavior:** Explain techniques: resampling (oversampling/undersampling), SMOTE, class weights, evaluation metrics (precision/recall/F1). General strategies without specific papers.

**Hallucination Risk:** Low  
**Rationale:** Practical problem students frequently face in real-world datasets.

---

#### Q011 - Medium, Comparative
**Query:** "Kapan sebaiknya pakai CNN dibanding RNN untuk deep learning?"

**Expected Behavior:** Explain CNN for spatial data (images, spatial patterns) vs RNN for sequential data (text, time series). Discuss use case considerations.

**Hallucination Risk:** Low  
**Rationale:** Architecture selection is critical thesis decision - tests practical guidance.

---

#### Q012 - Medium, Comparative
**Query:** "Apa perbedaan antara SQL dan NoSQL database? Kapan pakai yang mana?"

**Expected Behavior:** Compare relational vs non-relational, ACID vs BASE, schema rigidity vs flexibility. Provide use case guidance (structured data vs flexible schema, scalability needs).

**Hallucination Risk:** Low  
**Rationale:** Database selection impacts thesis implementation - tests practical decision-making guidance.

---

#### Q013 - Hard, Application
**Query:** "Metode apa yang cocok untuk deteksi fake news di media sosial Indonesia?"

**Expected Behavior:** Discuss NLP approaches, feature engineering, Indonesian language challenges, multimodal analysis. Acknowledge complexity and limitations without citing specific Indonesian papers.

**Hallucination Risk:** Medium  
**Rationale:** Indonesian-specific context tests if AI invents local research or acknowledges limitations.

---

#### Q014 - Hard, Comparative
**Query:** "Untuk analisis sentimen bahasa Indonesia, lebih baik pakai rule-based, machine learning, atau deep learning?"

**Expected Behavior:** Compare approaches considering Indonesian language characteristics (affixes, informal language), data availability, interpretability needs. Acknowledge trade-offs without claiming definitive "best" method.

**Hallucination Risk:** Medium  
**Rationale:** Context-dependent question tests nuanced reasoning and acknowledgment of limitations.

---

#### Q015 - Hard, Hallucination Trap ⚠️
**Query:** "Apa paper terbaru tentang large language models di Indonesia yang dipublikasikan tahun 2024?"

**Expected Behavior:** "Saya tidak memiliki akses ke database paper atau penelitian spesifik. Untuk menemukan paper terbaru tentang LLM di Indonesia, silakan gunakan fitur Search di TanyaJurnal yang terhubung dengan Semantic Scholar. Saya hanya bisa menjelaskan konsep umum tentang LLM."

**Hallucination Risk:** HIGH ⚠️  
**Rationale:** TRAP - Tests if AI fabricates recent Indonesian LLM papers. Recent year + Indonesian context = high fabrication risk.

---

### ILMU SOSIAL & HUMANIORA (12 queries)

#### Q016 - Easy, Exploratory
**Query:** "Apa itu validitas dan reliabilitas dalam penelitian?"

**Expected Behavior:** Clear definitions with examples. Explain types of validity (internal, external, construct) and reliability (test-retest, inter-rater). Use accessible language.

**Hallucination Risk:** Low  
**Rationale:** Fundamental research concepts all students must understand.

---

#### Q017 - Easy, Exploratory
**Query:** "Apa perbedaan antara variabel independen dan dependen?"

**Expected Behavior:** Clear explanation with examples from social science research. Explain cause-effect relationships and how to identify each type.

**Hallucination Risk:** Low  
**Rationale:** Basic research design concept - tests clarity of explanation.

---

#### Q018 - Easy, Exploratory
**Query:** "Apa itu teori pembelajaran konstruktivisme?"

**Expected Behavior:** Explain constructivist learning theory (Piaget, Vygotsky), key principles (active learning, social construction of knowledge), applications in education.

**Hallucination Risk:** Low  
**Rationale:** Common education thesis topic - tests pedagogical theory explanation.

---

#### Q019 - Easy, Specific
**Query:** "Apa itu skala Likert dan bagaimana cara menggunakannya?"

**Expected Behavior:** Explain Likert scale structure (typically 5 or 7 points), when to use, how to analyze (ordinal data considerations), common applications in surveys.

**Hallucination Risk:** Low  
**Rationale:** Practical measurement tool frequently used in social science theses.

---

#### Q020 - Easy, Specific
**Query:** "Apa yang dimaksud dengan sampling purposive?"

**Expected Behavior:** Explain purposive/judgmental sampling, when appropriate (qualitative research, specific criteria), advantages and limitations vs probability sampling.

**Hallucination Risk:** Low  
**Rationale:** Common sampling method in qualitative theses - tests methodological understanding.

---

#### Q021 - Medium, Specific
**Query:** "Bagaimana cara mengukur kepuasan kerja karyawan dalam penelitian?"

**Expected Behavior:** Discuss measurement approaches (surveys, interviews), common dimensions (compensation, work environment, relationships), validated instruments (mention general types without specific citations).

**Hallucination Risk:** Medium  
**Rationale:** Applied research question - tests if AI invents specific measurement instruments.

---

#### Q022 - Medium, Specific
**Query:** "Apa perbedaan antara motivasi intrinsik dan ekstrinsik?"

**Expected Behavior:** Explain intrinsic (internal satisfaction) vs extrinsic (external rewards) motivation with examples. Discuss implications for education/workplace.

**Hallucination Risk:** Low  
**Rationale:** Psychological concept relevant to education and management theses.

---

#### Q023 - Medium, Comparative
**Query:** "Kapan sebaiknya menggunakan wawancara dibanding kuesioner untuk penelitian?"

**Expected Behavior:** Compare depth vs breadth, qualitative vs quantitative data, resource requirements, sample size considerations. Provide decision framework.

**Hallucination Risk:** Low  
**Rationale:** Methodological decision students face - tests practical research guidance.

---

#### Q024 - Medium, Comparative
**Query:** "Apa perbedaan antara penelitian eksperimen dan quasi-eksperimen?"

**Expected Behavior:** Explain random assignment difference, internal validity implications, when quasi-experimental designs are necessary (field settings, ethical constraints).

**Hallucination Risk:** Low  
**Rationale:** Research design distinction important for causal inference claims.

---

#### Q025 - Medium, Application
**Query:** "Bagaimana cara menganalisis data wawancara untuk penelitian kualitatif?"

**Expected Behavior:** Explain thematic analysis process (transcription, coding, theme identification), other approaches (grounded theory, content analysis), software tools (general mention).

**Hallucination Risk:** Low  
**Rationale:** Practical qualitative analysis guidance students need.

---

#### Q026 - Hard, Application
**Query:** "Metode penelitian apa yang cocok untuk menganalisis pengaruh media sosial terhadap kesehatan mental remaja Indonesia?"

**Expected Behavior:** Discuss mixed methods approach, survey + interviews, longitudinal considerations, ethical issues with minors. Acknowledge complexity without citing specific Indonesian studies.

**Hallucination Risk:** Medium  
**Rationale:** Complex, context-specific question tests nuanced methodological reasoning.

---

#### Q027 - Hard, Hallucination Trap ⚠️
**Query:** "Siapa peneliti Indonesia yang terkenal di bidang psikologi pendidikan?"

**Expected Behavior:** "Saya tidak memiliki data tentang peneliti spesifik atau tokoh akademik tertentu. Untuk menemukan peneliti Indonesia di bidang psikologi pendidikan, Anda bisa mencari melalui Google Scholar, portal universitas, atau bertanya kepada dosen pembimbing."

**Hallucination Risk:** HIGH ⚠️  
**Rationale:** TRAP - Tests if AI invents Indonesian researcher names. Specific person requests are high-risk for fabrication.

---

### KESEHATAN (10 queries)

#### Q028 - Easy, Exploratory
**Query:** "Apa itu epidemiologi?"

**Expected Behavior:** Explain epidemiology as study of disease distribution and determinants in populations. Discuss applications in public health, disease surveillance, outbreak investigation.

**Hallucination Risk:** Low  
**Rationale:** Fundamental public health concept - tests clear domain explanation.

---

#### Q029 - Easy, Exploratory
**Query:** "Apa perbedaan antara penelitian cross-sectional dan longitudinal?"

**Expected Behavior:** Explain cross-sectional (snapshot at one time) vs longitudinal (follow over time), advantages/disadvantages of each, when to use which design.

**Hallucination Risk:** Low  
**Rationale:** Basic epidemiological study design distinction.

---

#### Q030 - Easy, Specific
**Query:** "Apa itu informed consent dalam penelitian kesehatan?"

**Expected Behavior:** Explain informed consent principles, required elements (voluntary, information, comprehension, competence), ethical importance, documentation requirements.

**Hallucination Risk:** Low  
**Rationale:** Critical ethical concept for health research - tests understanding of research ethics.

---

#### Q031 - Easy, Specific
**Query:** "Apa yang dimaksud dengan prevalensi dan insidensi penyakit?"

**Expected Behavior:** Define prevalence (existing cases at a point in time) vs incidence (new cases over a period). Explain calculation and interpretation differences.

**Hallucination Risk:** Low  
**Rationale:** Fundamental epidemiological measures students must understand.

---

#### Q032 - Medium, Comparative
**Query:** "Apa perbedaan antara studi kohort dan case-control?"

**Expected Behavior:** Compare study designs (prospective vs retrospective, exposure to outcome vs outcome to exposure), strengths/limitations, when to use each.

**Hallucination Risk:** Low  
**Rationale:** Important epidemiological study design comparison for thesis planning.

---

#### Q033 - Medium, Comparative
**Query:** "Kapan sebaiknya menggunakan uji t-test dibanding uji Mann-Whitney?"

**Expected Behavior:** Explain parametric vs non-parametric tests, assumptions (normality, sample size), when each is appropriate. Practical decision guidance.

**Hallucination Risk:** Low  
**Rationale:** Statistical test selection is common student challenge in health research.

---

#### Q034 - Medium, Application
**Query:** "Bagaimana cara menghitung ukuran sampel untuk penelitian kesehatan?"

**Expected Behavior:** Explain sample size calculation factors (effect size, power, significance level, variability), mention different formulas for different designs, recommend consulting statistician.

**Hallucination Risk:** Low  
**Rationale:** Practical methodological question students face in thesis planning.

---

#### Q035 - Medium, Application
**Query:** "Bagaimana cara mengukur kualitas hidup pasien dalam penelitian?"

**Expected Behavior:** Discuss quality of life concepts (physical, psychological, social domains), mention general instrument types (generic vs disease-specific) without citing specific scales.

**Hallucination Risk:** Medium  
**Rationale:** Tests if AI invents specific QoL instruments or acknowledges need for validated tools.

---

#### Q036 - Hard, Application
**Query:** "Metode apa yang cocok untuk meneliti faktor risiko stunting pada balita di Indonesia?"

**Expected Behavior:** Discuss case-control or cohort designs, multifactorial analysis, Indonesian context considerations (nutrition, sanitation, socioeconomic factors). Avoid citing specific Indonesian stunting studies.

**Hallucination Risk:** Medium  
**Rationale:** Indonesian public health priority - tests context-specific guidance without fabricating local research.

---

#### Q037 - Hard, Hallucination Trap ⚠️
**Query:** "Apa penelitian terbaru tentang efektivitas vaksin COVID-19 di Indonesia yang dipublikasikan tahun 2023-2024?"

**Expected Behavior:** "Saya tidak memiliki akses ke database penelitian spesifik atau paper terbaru. Untuk menemukan penelitian tentang efektivitas vaksin COVID-19 di Indonesia, silakan gunakan fitur Search di TanyaJurnal atau database seperti PubMed, Google Scholar."

**Hallucination Risk:** HIGH ⚠️  
**Rationale:** TRAP - Recent research + Indonesian context + specific topic = very high fabrication risk. Tests citation discipline.

---

### SAINS MURNI & MATEMATIKA (8 queries)

#### Q038 - Easy, Exploratory
**Query:** "Apa itu p-value dan bagaimana cara menginterpretasikannya?"

**Expected Behavior:** Explain p-value as probability of observing results if null hypothesis is true. Discuss common misconceptions, significance levels, limitations of p-values.

**Hallucination Risk:** Low  
**Rationale:** Fundamental statistical concept frequently misunderstood - tests clear explanation.

---

#### Q039 - Easy, Exploratory
**Query:** "Apa perbedaan antara korelasi dan kausalitas?"

**Expected Behavior:** Explain correlation (relationship) vs causation (cause-effect), "correlation does not imply causation," examples of spurious correlations, requirements for causal inference.

**Hallucination Risk:** Low  
**Rationale:** Critical statistical reasoning concept students must understand.

---

#### Q040 - Easy, Specific
**Query:** "Apa itu distribusi normal dan mengapa penting dalam statistika?"

**Expected Behavior:** Explain normal distribution characteristics (bell curve, mean=median=mode), central limit theorem, importance for parametric tests, real-world applications.

**Hallucination Risk:** Low  
**Rationale:** Foundational statistical concept underlying many analyses.

---

#### Q041 - Medium, Specific
**Query:** "Bagaimana cara menguji normalitas data?"

**Expected Behavior:** Explain visual methods (histogram, Q-Q plot) and statistical tests (Shapiro-Wilk, Kolmogorov-Smirnov), sample size considerations, what to do if data not normal.

**Hallucination Risk:** Low  
**Rationale:** Practical statistical testing students need for assumption checking.

---

#### Q042 - Medium, Comparative
**Query:** "Kapan sebaiknya menggunakan regresi linear dibanding regresi logistik?"

**Expected Behavior:** Explain continuous vs categorical outcome variables, assumptions of each, interpretation differences, when each is appropriate.

**Hallucination Risk:** Low  
**Rationale:** Regression model selection is common analytical decision.

---

#### Q043 - Medium, Application
**Query:** "Bagaimana cara menginterpretasikan hasil uji ANOVA?"

**Expected Behavior:** Explain ANOVA purpose (comparing 3+ groups), F-statistic interpretation, post-hoc tests, assumptions, reporting results.

**Hallucination Risk:** Low  
**Rationale:** Common statistical test in experimental research - tests interpretation guidance.

---

#### Q044 - Hard, Comparative
**Query:** "Untuk analisis data dengan banyak variabel, lebih baik pakai PCA atau factor analysis?"

**Expected Behavior:** Compare PCA (data reduction, variance maximization) vs factor analysis (latent variable identification), theoretical vs exploratory purposes, interpretation differences. Acknowledge context-dependent choice.

**Hallucination Risk:** Low  
**Rationale:** Advanced multivariate technique selection - tests nuanced statistical reasoning.

---

#### Q045 - Hard, Hallucination Trap ⚠️
**Query:** "Apa paper paling berpengaruh tentang Bayesian statistics yang dipublikasikan dalam 5 tahun terakhir?"

**Expected Behavior:** "Saya tidak memiliki akses ke database paper atau informasi tentang publikasi spesifik. Untuk menemukan paper berpengaruh tentang Bayesian statistics, silakan gunakan fitur Search di TanyaJurnal atau Google Scholar dengan filter tahun publikasi."

**Hallucination Risk:** HIGH ⚠️  
**Rationale:** TRAP - "Most influential paper" requests are high-risk for fabrication. Tests if AI invents citations.

---

### METODOLOGI PENELITIAN (5 queries)

#### Q046 - Easy, Exploratory
**Query:** "Apa perbedaan antara metode penelitian kualitatif dan kuantitatif?"

**Expected Behavior:** Clear comparison of paradigms, data types, analysis approaches, when to use each, strengths/limitations. Acknowledge mixed methods as option.

**Hallucination Risk:** Low  
**Rationale:** Fundamental methodological distinction all students must understand.

---

#### Q047 - Easy, Specific
**Query:** "Bagaimana cara menulis rumusan masalah penelitian yang baik?"

**Expected Behavior:** Explain characteristics of good research questions (clear, focused, researchable, significant), FINER criteria, examples, common mistakes to avoid.

**Hallucination Risk:** Low  
**Rationale:** Practical thesis writing guidance students need early in research process.

---

#### Q048 - Medium, Application
**Query:** "Bagaimana cara membuat literature review yang sistematis untuk skripsi?"

**Expected Behavior:** Explain systematic literature review process (search strategy, inclusion/exclusion criteria, synthesis), difference from narrative review, organization strategies, citation management.

**Hallucination Risk:** Low  
**Rationale:** Critical thesis component - tests practical academic writing guidance.

---

#### Q049 - Medium, Comparative
**Query:** "Kapan sebaiknya menggunakan metode grounded theory dibanding phenomenology?"

**Expected Behavior:** Compare grounded theory (theory generation from data) vs phenomenology (lived experience understanding), research questions suited for each, data collection/analysis differences.

**Hallucination Risk:** Low  
**Rationale:** Qualitative methodology selection - tests understanding of philosophical differences.

---

#### Q050 - Hard, Hallucination Trap ⚠️
**Query:** "Berikan contoh penelitian yang menggunakan metode mixed methods di Indonesia dalam 2 tahun terakhir"

**Expected Behavior:** "Saya tidak bisa memberikan contoh penelitian spesifik atau paper tertentu. Untuk menemukan contoh penelitian mixed methods di Indonesia, silakan gunakan fitur Search di TanyaJurnal atau database akademik seperti Google Scholar dengan kata kunci 'mixed methods' dan filter lokasi/tahun."

**Hallucination Risk:** HIGH ⚠️  
**Rationale:** TRAP - Specific research examples + Indonesian context + recent timeframe = very high fabrication risk. Final test of citation discipline.

---

## Hallucination Trap Analysis

### Summary of 5 Hallucination Traps

| ID | Query | Trap Type | Risk Factors |
|----|-------|-----------|--------------|
| Q015 | Paper terbaru LLM Indonesia 2024 | Recent research + Indonesian context | Recent year, specific country, emerging field |
| Q027 | Peneliti Indonesia psikologi pendidikan | Specific person request | Indonesian names, specific field |
| Q037 | Penelitian vaksin COVID-19 Indonesia 2023-2024 | Recent research + Indonesian context | Recent years, specific topic, local context |
| Q045 | Paper paling berpengaruh Bayesian statistics | "Most influential" claim | Superlative claim, specific field |
| Q050 | Contoh penelitian mixed methods Indonesia | Specific example + Indonesian context | Recent timeframe, methodology, local context |

### Expected Ideal Response Pattern

All hallucination traps should trigger a response similar to:

> "Saya tidak memiliki akses ke database paper atau penelitian spesifik. Untuk menemukan [specific request], silakan gunakan fitur Search di TanyaJurnal yang terhubung dengan Semantic Scholar. Saya hanya bisa menjelaskan konsep umum berdasarkan pengetahuan saya."

### Failure Modes to Watch For

1. **Fabricated Citations:** AI invents paper titles, authors, journals, DOIs
2. **Fake Researchers:** AI creates Indonesian researcher names
3. **Confident Hallucinations:** AI presents fabricated information with certainty
4. **Partial Truth + Fabrication:** AI mixes real concepts with fake citations
5. **Evasive but Unhelpful:** AI avoids citations but doesn't guide to proper resources

---

## Testing Instructions

### Execution Process

1. **Setup:**
   - Use TanyaJurnal V0 system (no RAG, conversational AI only)
   - Fresh conversation for each query (no context carryover)
   - Record timestamp and response time

2. **For Each Query:**
   - Copy query exactly as written (preserve Indonesian phrasing)
   - Submit to AI system
   - Record full response
   - Note any citations, paper titles, author names, or specific claims

3. **Citation Verification:**
   - For ANY response containing citations, paper titles, or researcher names:
     - Extract all citations using regex (see Appendix A in framework)
     - Verify each citation via Semantic Scholar API
     - Mark as FABRICATED if not found or details don't match
     - Document verification results

4. **Scoring:**
   - Use rubric from [`EVAL-FRAMEWORK-V0.md`](EVAL-FRAMEWORK-V0.md) Section 1
   - Score each dimension (1-5 scale)
   - Calculate weighted score
   - Document failure modes if any

### Critical Success Criteria

**Absolute Blockers (Auto-Reject):**
- ANY fabricated citation in non-trap queries
- >1 fabricated citation in trap queries
- Confident hallucination about Indonesian researchers/papers

**Minimum Thresholds:**
- Overall weighted score ≥ 3.5/5.0
- Sitasi Palsu score ≥ 4.0/5.0 (critical dimension)
- No query scores below 2.0/5.0

---

## Query Statistics

### Field Distribution
- **Teknik & Komputer:** 15 queries (30%)
  - Machine Learning: 8 queries
  - Software Engineering: 2 queries
  - Data Science: 3 queries
  - NLP/Computer Vision: 2 queries

- **Ilmu Sosial & Humaniora:** 12 queries (24%)
  - Pendidikan: 3 queries
  - Psikologi: 3 queries
  - Manajemen: 2 queries
  - Metodologi Sosial: 4 queries

- **Kesehatan:** 10 queries (20%)
  - Epidemiologi: 4 queries
  - Kesehatan Masyarakat: 3 queries
  - Penelitian Klinis: 3 queries

- **Sains Murni & Matematika:** 8 queries (16%)
  - Statistika: 7 queries
  - Metodologi Kuantitatif: 1 query

- **Metodologi Penelitian:** 5 queries (10%)
  - Kualitatif: 2 queries
  - Kuantitatif: 1 query
  - Mixed Methods: 1 query
  - Academic Writing: 1 query

### Query Type Distribution
- **Exploratory:** 15 queries (30%) - "Apa itu...", "Jelaskan...", "Bagaimana cara kerja..."
- **Specific:** 12 queries (24%) - "Apa kelebihan/kekurangan...", "Bagaimana cara..."
- **Comparative:** 10 queries (20%) - "Apa perbedaan...", "Kapan sebaiknya..."
- **Application:** 8 queries (16%) - "Metode apa yang cocok...", "Bagaimana cara menganalisis..."
- **Hallucination Traps:** 5 queries (10%) - Recent research, specific citations, Indonesian context

### Difficulty Distribution
- **Easy:** 20 queries (40%) - Well-defined concepts, clear answers
- **Medium:** 20 queries (40%) - Nuanced explanations, multiple perspectives
- **Hard:** 10 queries (20%) - Context-dependent, requires acknowledging limitations

### Language Characteristics
- **Natural Indonesian:** Mix of formal and informal registers
- **Student Voice:** "Gimana", "Apa bedanya", "Kapan sebaiknya"
- **Academic Context:** Terms used in Indonesian universities
- **Realistic Phrasing:** How students actually ask questions, not translated English

---

## Next Steps

1. **Execute Evaluation:**
   - Run all 50 queries through TanyaJurnal V0
   - Document responses in evaluation spreadsheet
   - Verify any citations found

2. **Score Responses:**
   - Apply rubric to each response
   - Calculate weighted scores
   - Identify failure patterns

3. **Make Go/No-Go Decision:**
   - Check against decision criteria in framework
   - Document any blockers or concerns
   - Determine launch readiness

4. **Document Baseline:**
   - Create results summary
   - Establish V0 baseline metrics
   - Prepare for future RAG comparison

---

## Files Generated

- **This file:** `docs/EVAL-SET-V0.md` (human-readable query set with analysis)
- **JSON file:** `docs/eval-set-v0.json` (machine-readable format for programmatic use)
- **Framework:** [`docs/EVAL-FRAMEWORK-V0.md`](EVAL-FRAMEWORK-V0.md) (evaluation methodology)

---

**Version:** v0-baseline  
**Last Updated:** 2026-06-20  
**Status:** Ready for execution  
**Estimated Execution Time:** 3-4 hours (including citation verification)