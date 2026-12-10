// Update this file to change portfolio facts, links, skills, and project stories.
window.SITE_CONTENT = {
  profile: {
    name: "Sakthi Sanjay M",
    shortName: "Sakthi",
    location: "Chennai, India",
    summary:
      "I’m Sakthi — a CSBS student and software developer drawn to the moment an ambitious idea becomes a system people can actually use.",
    about: [
      "I’m pursuing a B.Tech in Computer Science and Business Systems at Chennai Institute of Technology. I like building products that make complicated work feel clear — whether that means synchronising a team’s workspace or reading patterns in satellite data.",
      "My work moves between product engineering and applied machine learning. The common thread is care for the whole system: the interface, the data, and the decisions underneath.",
    ],
    links: {
      linkedin: "https://www.linkedin.com/in/sakthisanjaym",
      github: "https://github.com/SAKTHISANJAY13",
      leetcode: "https://leetcode.com/u/sakthisanjay1309/",
      codechef: "https://www.codechef.com/users/sakthisanjay13",
      resume: "/assets/sakthi-sanjay-resume.pdf",
    },
  },
  projects: [
    {
      name: "DevCollab",
      demo: "https://devcollab-gold.vercel.app",
      category: "FULL-STACK PRODUCT",
      date: "2025 — 2026",
      lede: "A shared workspace for teams that want their tasks, live updates and engineering copilot in one place.",
      question:
        "How might a team keep task state and technical context in sync while working together?",
      design:
        "Next.js and TypeScript on the product layer; MongoDB for application data; Socket.IO with Redis Pub/Sub for live updates. Role based workspaces and an AI assistant round out the workflow.",
      tags: ["Next.js", "TypeScript", "Socket.IO", "Redis", "MongoDB"],
      repo: "https://github.com/SAKTHISANJAY13/DevCollab",
    },
    {
      name: "ORIGIN",
      category: "GEOAI / COMPUTER VISION",
      date: "RESEARCH PROJECT",
      lede: "An oil spill detection and source attribution pipeline designed to turn satellite imagery into explainable leads.",
      question:
        "Can a detected slick be connected to a plausible release area, time window and vessel?",
      design:
        "Segment oil slick candidates in Sentinel imagery, discriminate SAR look-alikes, then compare environmental drift simulations with observed detections and AIS vessel tracks.",
      tags: ["PyTorch", "SegFormer-B0", "Sentinel-1 SAR", "GDAL", "AIS"],
      note: "Built from the project description in my resume · repository details not publicly verified",
    },
    {
      name: "ResumeRanker",
      category: "DATA SYSTEMS / RETRIEVAL",
      date: "CHALLENGE PROJECT",
      lede: "A CPU-only first stage for narrowing a large candidate pool before more expensive ranking.",
      question:
        "How do you keep the first pass fast and memory bounded while favouring recall?",
      design:
        "A streaming gzip/JSONL loader feeds filtering, text building and modular title, keyword and experience scorers. A fixed-size min-heap keeps the current top candidates; the exporter writes the final ranking.",
      tags: ["Python", "Streaming", "Regex", "heapq", "pytest"],
      repo: "https://github.com/SAKTHISANJAY13/ResumeRanker",
    },
  ],
  education: [
    {
      label: "EDUCATION",
      title: "B.Tech, Computer Science and Business Systems",
      detail: "Chennai Institute of Technology · 2024–2028",
      note: "CGPA 8.48",
    },
    {
      label: "EXPERIENCE",
      title: "MERN Stack Intern",
      detail: "Altruisty Innovation Pvt Ltd · Nov–Dec 2025",
    },
    {
      label: "RECOGNITION",
      title: "DevFusion: The Developers Hackathon 2.0",
      detail: "Finalist · 1,200+ registrations",
      note: "Hacksagon · Finalist",
    },
    {
      label: "LEADERSHIP",
      title: "Vice President, CSBS Department",
      detail: "Chennai Institute of Technology",
    },
  ],
  skills: [
    {
      label: "LANGUAGES",
      value: "C · C++ · Java · Python · JavaScript · TypeScript",
    },
    {
      label: "PRODUCT ENGINEERING",
      value:
        "React · Next.js · Node.js · Express · REST · Socket.IO · Tailwind CSS",
    },
    {
      label: "DATA & INFRASTRUCTURE",
      value: "MongoDB · PostgreSQL · MySQL · Redis · Git · GitHub",
    },
    {
      label: "ML & GEOINT",
      value: "PyTorch · SegFormer · GDAL · Rasterio · Sentinel imagery · AIS",
    },
    {
      label: "COMPUTER SCIENCE",
      value:
        "Data structures · Algorithms · Operating systems · Networks · DBMS",
    },
  ],
  signals: [
    {
      title: "750+ solved",
      detail: "LeetCode · peak contest rating 1901",
      note: "Top 4.6% listed on resume",
      urlKey: "leetcode",
      link: "View LeetCode",
    },
    {
      title: "2★ on CodeChef",
      detail: "Division 3 · peak rating 1462",
      urlKey: "codechef",
      link: "View CodeChef",
    },
    {
      title: "Keep learning",
      detail: "Claude 101 · CCNA: Introduction to Networks",
      note: "NPTEL Data Analytics Using Python · Cisco Modern AI",
      urlKey: "github",
      link: "More on GitHub",
    },
  ],
};

// The diagrams are explanatory models of the projects, with selectable stages.
window.SITE_CONTENT.projects.forEach((project, index) =>
  Object.assign(
    project,
    [
      {
        id: "devcollab",
        field: "Product engineering",
        diagram: "Workspace synchronization",
        stages: [
          [
            "Workspace",
            "Role-based access defines who can work inside each team space.",
          ],
          [
            "Event bus",
            "Socket.IO delivers workspace events. Redis Pub/Sub distributes updates across connections.",
          ],
          [
            "Team view",
            "Connected teammates see shared task changes in their workspace.",
          ],
        ],
      },
      {
        id: "origin",
        field: "Geospatial ML",
        diagram: "Source attribution",
        stages: [
          [
            "Observe",
            "Sentinel-1/2 imagery provides the observations used to identify potential slicks.",
          ],
          [
            "Segment",
            "SegFormer-B0 identifies candidate slick regions for further discrimination.",
          ],
          [
            "Attribute",
            "Drift simulations and AIS vessel tracks help narrow the plausible source.",
          ],
        ],
      },
      {
        id: "resumeranker",
        field: "Data systems",
        diagram: "Candidate retrieval",
        stages: [
          [
            "Stream",
            "Read compressed JSONL records sequentially, filtering candidates as they arrive.",
          ],
          [
            "Score",
            "Combine title, skill and experience signals through modular scorers.",
          ],
          [
            "Retain",
            "A bounded min-heap retains the top candidates while the stream continues.",
          ],
        ],
      },
    ][index],
  ),
);

window.SITE_CONTENT.featured = {
  name: "ProofWork",
  repo: "https://github.com/SAKTHISANJAY13/Proofofwork",
  summary: "A skill verification platform where coding submissions become evidence employers can trace back to the work.",
  tags: ["React", "Node.js", "Express", "MongoDB", "Redis"],
  stages: [
    {label:"Submission", title:"Versioned challenge", detail:"A student submits C++ against a specific challenge version. The submission enters a recoverable grading queue.", input:"Student submission", output:"Grading queue", symbol:"{ }"},
    {label:"Evidence", title:"Traceable skill evidence", detail:"A worker grades the submission against hidden tests in a local sandbox. The result links the demonstrated skill to its source.", input:"Graded result", output:"Skill profile", symbol:"≡"},
    {label:"Discovery", title:"Employer discovery", detail:"Approved employers search demonstrated skills, inspect evidence and compare shortlisted candidates.", input:"Verified skill", output:"Candidate shortlist", symbol:"⌕"}
  ]
};
