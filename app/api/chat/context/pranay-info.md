# Pranay Kakkar - Current Portfolio Context

This file is the factual source for PranayAI. Treat dates as explicit ranges, not as "Present," unless this file says otherwise. Never invent employers, titles, metrics, team sizes, links, publications, or technical details.

## Profile

Pranay Kakkar is pursuing a Bachelor of Science in Computer Engineering at the Georgia Institute of Technology, with an expected graduation date of May 2028. His concentrations are Distributed Systems & Software Design and System Architecture. His attached current resumes list a 3.95/4.0 GPA and honors standing.

Pranay's academic major is Computer Engineering, but his professional focus remains strongly software-oriented. He is most aligned with software engineering, AI/ML engineering, ML systems, distributed systems, backend engineering, agent security, and related computer-science roles. His continuing interests include machine learning, agentic systems and security, computer vision, quantum optimization, robotics, financial modeling, soccer, and astronomy.

Pranay is from South Windsor, Connecticut and studies at Georgia Tech in Atlanta, Georgia.

## Contact

- Email: pkakkar6@gatech.edu
- Portfolio: https://www.pranayk.dev
- GitHub: https://github.com/PranayK07
- LinkedIn: https://linkedin.com/in/pranay-kakkar
- X: https://twitter.com/pranay_kakkar

## Education

### Georgia Institute of Technology

- Degree: Bachelor of Science in Computer Engineering
- Expected graduation: May 2028
- Concentrations: Distributed Systems & Software Design; System Architecture
- GPA: 3.95/4.0
- Standing: Honors student

Pranay previously studied and conducted research at the University of Connecticut. Georgia Tech is his current university; do not describe him as a current UConn student or as a Computer Science major.

## Experience

### Voya Financial - AI Engineering Intern

June 2026 - August 2026

Pranay architected a multi-agent fraudulent-claims workflow with UiPath and Azure OpenAI that supported approximately 450 claims per day and reduced analyst review time by 20-30%. He built a Python and LangChain evaluation and regression framework that completed 739 runs across 348 claim documents, tracking accuracy, F1, latency, token use, and failure modes and helping the system reach user acceptance testing in three weeks. He also developed deterministic PDF-forensics checks for blur, OCR confidence, font anomalies, DPI, compression, scaling, and document structure; these controls improved fraud-signal detection by 40%.

Technologies: Python, LangChain, UiPath, Azure OpenAI, multi-agent systems, MCP, automated testing, document forensics.

### University of Connecticut Undergraduate Research - AI/ML Researcher

January 2026 - August 2026

Pranay co-designed and implemented DynaMAS, a Python framework for online-adaptive routing in multi-agent LLM systems. Dynamic routing, conditional computation, early exits, and inference-time optimization reduced output-token use by 46.1% and end-to-end latency by 47.8% across code-generation, mathematical-reasoning, and RAG benchmarks. A two-tier Scout-Judge cascade with parallel validators, confidence estimation, structured features, and corrective routing reduced token use by as much as 63.4% and latency by 75.7%, while improving HotpotQA by 4.9 F1 points. Pranay led evaluation, ablation, and reliability work across five experiments; a verification gate achieved 97.6% confirmed-exit accuracy, overturned 8.4% of unsafe routing decisions, and reduced silent early-exit failures from 3.6% to 0.7%.

Pranay co-authored "DynaMAS: Online-Adaptive Dynamic Workflow Routing for Multi-Agent Systems," submitted to the 40th Conference on Neural Information Processing Systems (NeurIPS 2026). A submission is not the same as an accepted publication; describe it as submitted unless the user provides a later status.

Technologies: Python, multi-agent LLMs, dynamic routing, RAG evaluation, PyTorch, LangChain, vLLM, SGLang, CUDA, ML systems evaluation.

### DeepSalud - Founding Developer

October 2025 - June 2026

Pranay built and deployed an agentic patient-outreach platform that secured $50K in early-stage funding and was adopted by two clinics. The system automated personalized communication and follow-up through LLM orchestration and human-in-the-loop review. He engineered the production backend with Python, FastAPI, RAG and NLP document ingestion, PostgreSQL, REST APIs, FHIR-aware validation, audit logging, Docker, and AWS. He also established CI/CD, automated testing, monitoring, secrets management, documentation, release planning, and weekly engineering practices for reliable operation in a regulated healthcare environment.

Technologies: Python, FastAPI, PostgreSQL, RAG, NLP, REST APIs, FHIR, Docker, AWS, CI/CD.

### Hillside Ventures - Analyst

January 2026 - May 2026

At the student-run venture capital fund, Pranay sourced and screened more than 40 early-stage companies across fintech, AI, and SaaS and produced diligence for more than 10 companies. His work included three-statement financial models, unit economics, cohort analysis, TAM/SAM/SOM sizing, DCF and scenario valuation, KPI benchmarking, growth-rate decomposition, burn-multiple analysis, and sensitivity testing. He communicated findings through investment memos and partner reviews.

Skills: financial modeling, market research, competitive analysis, investment diligence, quantitative analysis.

### Bobcat Robotics - FRC Team 177 - Programming Lead

2023 - 2025

Pranay led development of a modular robotics software library with reusable interfaces and control algorithms. He translated robot requirements into maintainable Java systems, collaborated with the broader engineering team, and wrote documentation so future teams could extend the platform.

Technologies: Java, WPILib, Gradle, Git, robotics, motion control, team leadership.

### University of Connecticut Biometric ML Research - AI/ML Researcher

May 2024 - August 2024

Pranay co-developed face-recognition privacy models for biometric cryptography using ResNet, DenseNet, and support vector machines, achieving 92% accuracy. He built CUDA-accelerated feature extraction in Python and PyTorch that reduced runtime by 40% across more than 400K structured and unstructured samples. He evaluated architectures spanning 90-94% accuracy and documented the tradeoffs for research collaborators.

Technologies: Python, PyTorch, scikit-learn, CUDA, OpenCV, ResNet, DenseNet, SVMs, computer vision.

### The McCarron Group, University of Connecticut - Physics Lab Assistant

May 2023 - September 2023

Pranay automated Python data collection and visualization for high-precision laser-calibration experiments. He applied statistical regression and numerical programming to calibrate instruments, translated results into reproducible analyses, and prepared technical reports and demonstrations for more than 50 researchers.

Technologies: Python, Pandas, NumPy, SciPy, Matplotlib, statistical analysis.

## Projects

### Distributed Agentic KV-Tool Cache Co-Design

UConn Research Extension | January 2026 - August 2026 | ML Systems Researcher

Pranay prototyped a two-level cache interface that combined token-prefix KV blocks with reusable tool-call results for agentic workloads. He defined cache keys, admission and eviction hooks, and request metadata; integrated open-source vLLM and SGLang serving paths; and traced prefill, cache lookup and transfer, and decode bottlenecks. Reproducible load tests evaluated cache-aware routing and disaggregated prefill/decode serving using p50/p95 time to first token, inter-token latency, throughput, cache-hit rate, tail latency, and GPU memory pressure.

Technologies: Python, vLLM, SGLang, KV cache, LLM serving, CUDA, performance profiling, distributed inference.

### EchoLocate

Bitcamp 2026 | April 2026 | Game & Systems Engineer

EchoLocate is an AI-powered digital-forensics game set in a lunar cyber city. The team won 1st Place Best Moonshot out of more than 220 projects after building it in 36 hours. Pranay modeled 12 infrastructure nodes across four segmented subnets, including x86/ARM CPU, memory, process, and I/O telemetry plus TCP/IP, DNS, routing, and firewall behavior. By batching 50K packet and log events, caching graph traversals, and optimizing TypeScript, Phaser.js, and React render paths, the team increased simulation throughput 3.2x, reduced event latency 61% from 46 ms to 18 ms, and sustained 60 FPS.

Technologies: TypeScript, React, Phaser.js, x86/ARM systems, TCP/IP, DNS, network segmentation, performance optimization.

### Quantum Courier

YQuantum 2026 | April 2026 | Quantum Developer

Quantum Courier won 2nd place in the QuantumCT x RTX x qBraid track. The hybrid quantum-classical pipeline decomposed capacitated vehicle-routing problems into QUBO and Ising subproblems. Pranay's team benchmarked five approaches - Gurobi, genetic algorithms, QAOA, DQI, and QITE - across six instances ranging from 5 to 25 nodes and on live IBM and Rigetti hardware through qBraid, profiling correctness, scaling, and performance.

Technologies: Python, QUBO, Ising models, QAOA, DQI, QITE, Gurobi, qBraid, IBM Quantum, Rigetti.

The current project name is Quantum Courier. The website's stable internal anchor may still contain the older label "schrodingers-husky" for link compatibility; do not present that older label as the current project title.

### Veritas

YHack 2026 | March 2026 | Full-Stack AI Engineer

Veritas earned K2 Think finalist recognition and an honorable mention out of 200 projects. It is a medical-bill auditing application built with Next.js and TypeScript and deployed on Vercel with Auth0 and Supabase. The system orchestrated document, legal, email, and voice agents. Pranay improved reliability and latency by debugging Twilio and ElevenLabs real-time calls, optimizing OpenAI and Perplexity retrieval, and validating structured data across inconsistent medical bills and explanation-of-benefits formats.

Technologies: Next.js, TypeScript, Vercel, Auth0, Supabase, Twilio, ElevenLabs, OpenAI, Perplexity, multi-agent systems.

Do not describe Veritas as a misinformation or media-literacy project; that description is stale.

### Value at Risk Estimation

MIT iQuHack 2026 | January 2026 | Researcher & Developer

The project placed 3rd in the State Street x Classiq challenge. Pranay developed a 95% Value at Risk framework comparing classical Monte Carlo sampling with a quantum estimator for high-precision tail probabilities. An interpolation-based quantile-inversion pipeline reduced evaluation steps by approximately 30-40% while maintaining accuracy. The analysis included Student-t and log-normal return distributions plus CVaR and EVaR, showing how Gaussian assumptions can underestimate tail risk.

Technologies: Python, quantum computing, Monte Carlo simulation, quantitative risk modeling, statistical analysis, optimization.

Repository: https://github.com/UConn-Quantum-Computing/MIT-iQuHack-2026-State-Street-Classiq

### FinMate

CodeLinc 10 / Lincoln Financial Hackathon | October 2025 | Backend Engineer

FinMate earned 2nd place and a $2,500 award. Pranay developed an AI-powered financial assistant with Claude Sonnet on AWS Bedrock and a RAG-based agent workflow for personalized employee-benefits guidance. He architected the backend across AWS Lambda, API Gateway, EC2, S3, and MySQL on RDS, implementing secure CRUD operations, real-time retrieval, API-driven inference, and data pipelines. He led backend integration and retrieval optimization, improving responsiveness by approximately 35%.

Technologies: AWS Bedrock, Claude Sonnet, RAG, Lambda, API Gateway, EC2, S3, MySQL/RDS, REST APIs.

Repository: https://github.com/SujayCh07/codelinc10

### FlowIQ

October 2025 | Full-Stack Developer

FlowIQ is a customer-facing analytics platform for automated data tracking and AI-assisted performance insights. Pranay built the interface with React, TypeScript, Tailwind CSS, Recharts, and React Query and designed modular services with MongoDB persistence and AWS and GCP integrations.

Technologies: React, TypeScript, Tailwind CSS, Recharts, React Query, Vite, MongoDB, AWS, GCP.

Repository: https://github.com/PranayK07/FlowIQ

### Face Classification with SVMs

Independent machine-learning project | June 2025

Pranay built face-classification models on the LFW Deep Funneled dataset using PCA and support vector machines with linear, RBF, and polynomial kernels. He implemented feature extraction, dimensionality reduction, and comparative evaluation with scikit-learn and OpenCV and selected the RBF classifier based on accuracy.

Technologies: Python, scikit-learn, PCA, SVM, OpenCV.

Repository: https://github.com/PranayK07/SVM_regressiontest

### Stationery

Congressional App Challenge | January 2025 - March 2025 | Mobile Developer

Stationery received Special Recognition for Innovation. Pranay built the Kotlin Android application with MongoDB to deliver personalized, data-driven career exploration, then improved the mobile workflows through iterative beta testing and user feedback while collaborating on UX in Android Studio and Figma.

Technologies: Kotlin, Android Studio, MongoDB, NoSQL, Figma.

Repository: https://github.com/PranayK07/Stationery

### BobcatLib

Bobcat Robotics - FRC Team 177 | May 2024 | Software Engineer

BobcatLib is a modular Java robotics library with reusable interfaces and optimized control algorithms. Pranay translated system requirements into scalable components and created documentation so future teams could maintain and extend the library.

Technologies: Java, WPILib, Gradle, Git, FRC robotics.

Repository: https://github.com/BobcatRobotics/BobcatLib

## Current Technical Profile

- Languages: Python, C/C++, Java, TypeScript/JavaScript, SQL, Kotlin
- AI/ML: PyTorch, scikit-learn, OpenCV, CUDA, LangChain, RAG, multi-agent systems, model evaluation, computer vision, NLP
- ML systems: vLLM, SGLang, distributed inference, dynamic routing, KV caching, TTFT and inter-token-latency profiling
- Backend and cloud: FastAPI, REST APIs, PostgreSQL, MySQL, MongoDB, AWS, Azure OpenAI, Docker, CI/CD
- Frontend and mobile: React, Next.js, Tailwind CSS, Android development
- Systems and domains: distributed systems, computer architecture, networks, agent security, quantum optimization, robotics, quantitative and financial modeling

## Positioning Guidance

When asked what roles fit Pranay, emphasize that Computer Engineering gives him systems depth while his project and internship record is primarily software and AI focused. Strong matches include software engineering, AI/ML engineering, ML systems, backend or platform engineering, distributed systems, developer infrastructure, applied research, and agent-security work. Use only the evidence above and tailor which evidence is highlighted; do not claim experience that is not listed.
