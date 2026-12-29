// Everything the site says about you lives in this file.
// Change the words between the quotes; the page and the plain resume both update.
const CONTENT = {
  placeholder: false, // true shows a "these are placeholders" note

  name: "Riya Patil",
  role: "Software engineer, backend and data systems",
  about: [
    "I build the systems that move and calculate data. For two years at Morningstar I worked on portfolio analytics, including a daily job covering 50K investment portfolios that I cut from 6 hours to 3.",
    "Now I'm studying for a master's in computer science at UMass Amherst, with research projects in neural networks and side projects in networks and train timetables."
  ],
  facts: [
    ["Based in", "Amherst, MA"],
    ["Studying", "MS Computer Science, UMass Amherst, until May 2028"],
    ["Good at", "Data pipelines, backend services, cloud infrastructure and portfolio analytics"]
  ],

  // stat is the big figure on the card
  work: [
    { when: "2024 to 2026", dates: "Jul 2024 to Jul 2026", role: "Associate Software Engineer", where: "Morningstar", stat: ["6 h to 3 h", "daily run time for 50K portfolios"],
      did: [
        "Built an MCP server that connects internal portfolio data and calculation-result APIs to LLM agents, automating production-issue investigation that used to need manual querying.",
        "Removed the bottleneck in the daily calculation job for 50K investment portfolios by redesigning it as a parallel, horizontally scalable Metaflow pipeline in Python, so reports reached Morningstar Direct clients sooner.",
        "Migrated 20 portfolio calculations behind Morningstar Direct from C# to Python, moving the data layer to AWS Athena with Redis as a hot cache and validating results against the legacy engine. Earned a team Sprint Champion award.",
        "Built the normalization and aggregation layer for a streaming portfolio calculation service, with queues, compute clusters and IAM roles set up in Terraform.",
        "Automated on-call triage with an internal tool that puts CloudWatch logs, Athena results and job-run metadata in one view, cutting the time to find the root cause of failed runs.",
        "Redesigned an S3 cross-environment replication module with least-privilege IAM templates and validated it across dev, staging and production.",
        "Owned production releases: code reviews, tests written with AI-assisted workflows (GitHub Copilot), checks against the legacy system, hotfixes, and phased rollouts with QA and downstream teams across time zones."
      ] },
    { when: "Spring 2024", dates: "Feb 2024 to May 2024", role: "Full-Stack Software Engineering Intern", where: "Thomas Cook", stat: ["40+", "API endpoints secured"],
      did: [
        "Designed a role-based access control layer across 40+ API endpoints, spanning a Spring Boot (Java) backend with JWT authentication and a role-aware Angular frontend.",
        "Developed a Kotlin and Spring Boot microservice for holiday-package search, caching hotel and flight availability in Redis and publishing booking events to Kafka.",
        "Wrote JUnit and Mockito tests for every secured endpoint, catching permission-escalation bugs before release."
      ] },
    { when: "Summer 2023", dates: "May 2023 to Aug 2023", role: "Machine Learning Research Intern", where: "Indian Institute of Technology Bombay", stat: ["84% to 95%", "layout-preservation accuracy"],
      did: [
        "Helped make textbooks available in 6+ Indian languages by building a PDF parsing pipeline for UDAAN, a multilingual translation project, keeping page layout across 1,000+ documents.",
        "Raised layout accuracy by benchmarking 4 OCR models on 500 PDFs and integrating the best one into the TensorFlow-based translation pipeline."
      ] }
  ],

  // art can be: train, network, exits, sunset, sea, forest, night
  projects: [
    { name: "RailEase", dates: "Jun 2024 to Jul 2024", art: "train", what: "A route planner for Mumbai's suburban railway. The game at the top of this page uses the same method for flights.",
      did: ["Modeled the timetable as a time-dependent graph, with RAPTOR-style routing that returns both the fastest and the fewest-transfer routes.", "Containerized with Docker, shipped through a GitHub Actions pipeline and deployed on AWS."],
      tags: ["Java", "Spring Boot", "Angular", "PostgreSQL", "Docker"], link: "#start", linkText: "Play the game" },
    { name: "NetPulse", dates: "Sep 2026 to Oct 2026", art: "network", what: "A network monitoring platform that handles 4,000+ probes a minute across 10 agents.",
      did: ["Go agents on Linux hosts check TCP connect time, DNS, HTTP latency and packet loss every 30 seconds.", "A FastAPI service stores the results in TimescaleDB and raises alerts on degraded paths.", "A React and TypeScript dashboard shows latency trends, traceroute paths and alerts live over WebSocket."],
      tags: ["Go", "FastAPI", "TypeScript", "React", "PostgreSQL"], link: "" },
    { name: "Early-exit neural networks", dates: "Sep 2026 to Dec 2026", art: "exits", what: "Research on training networks that can stop early when they already know the answer.",
      did: ["Benchmarked 3 curriculum strategies across 8 experiments, from CNNs to LLMs.", "Showed that a gradual compute penalty prevents early-exit collapse and raises accuracy by up to 14 points."],
      tags: ["Python", "PyTorch", "NumPy"], link: "" },
    { name: "Transaction anomaly detection", dates: "Jan 2024 to Mar 2024", art: "sea", what: "Real-time fraud detection for streaming banking transactions.",
      did: ["Combined statistical threshold checks with an ML fraud-scoring model, using Redis for fast lookups of recent transaction history.", "Deployed on AWS EKS with auto-scaling for traffic spikes, keeping scoring under 100 ms per transaction under load."],
      tags: ["Python", "scikit-learn", "Redis", "AWS EKS"], link: "" }
  ],

  skills: [
    { group: "Languages", list: ["Python", "Java", "C#", "SQL", "TypeScript", "JavaScript", "Go", "C++", "Kotlin", "HTML/CSS", "Bash"] },
    { group: "Cloud and DevOps", list: ["AWS (S3, Athena, Lambda, EKS, CloudWatch, IAM)", "Terraform", "Docker", "Kubernetes", "Kafka", "CI/CD", "Git"] },
    { group: "AI and automation", list: ["MCP", "Agentic workflows", "Amazon Bedrock", "LangChain", "RAG", "Vector databases", "GitHub Copilot", "Claude Code", "Cursor"] },
    { group: "ML", list: ["PyTorch", "TensorFlow", "scikit-learn", "NumPy", "Pandas"] },
    { group: "Frameworks", list: ["Spring Boot", "JUnit", "Mockito", "Angular", "React", "Node.js", "FastAPI", "Flask", ".NET"] },
    { group: "Databases", list: ["PostgreSQL", "AWS Athena", "Snowflake", "Redis"] },
    { group: "Finance", list: ["Portfolio analytics", "Exposure and risk breakdowns", "Financial data pipelines"] }
  ],

  school: [
    { when: "Sep 2026 to May 2028 (expected)", what: "MS in Computer Science", where: "University of Massachusetts Amherst", more: "Systems for Data Science, Machine Learning, Neural Networks" },
    { when: "Oct 2020 to May 2024", what: "BTech in Computer Science, minor in Data Science", where: "Ramrao Adik College of Engineering, Navi Mumbai. CGPA 3.8", more: "Distributed Computing, Databases, Cloud Computing, Big Data Analytics, Machine Learning, AI, NLP" },
    { when: "Certificate", what: "Business Analytics", where: "Harvard Business School Online", more: "" }
  ],

  email: "riyapatil@umass.edu",
  links: [["LinkedIn", "https://linkedin.com/in/riya-patil-1028b6238"]]
};
