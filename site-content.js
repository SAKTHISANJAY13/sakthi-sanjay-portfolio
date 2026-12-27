// Portfolio content and project workflows.
var SITE_CONTENT = {
  answers: {
    bio: "Sakthi Sanjay is a full-stack developer in Chennai. He builds collaborative tools and works with satellite imagery.",
    study:
      "He’s studying Computer Science and Business Systems at Chennai Institute of Technology. His class graduates in 2028.",
    skills:
      "He builds web apps with React and Node, works with databases like MongoDB, and uses PyTorch for machine learning.",
    languages: "He codes in C, C++, Java, Python, JavaScript and TypeScript.",
    web: "On the front end, he uses React and Next.js. On the back end, he uses Node and Express.",
    data: "He works with MongoDB, PostgreSQL, MySQL and Redis.",
    projects:
      "ProofWork verifies coding skills. DevCollab keeps teams in sync. And Origin looks for oil spills from space.",
    proofwork:
      "ProofWork lets employers check a skill claim by tracing it back to code a candidate submitted.",
    grading:
      "A separate worker runs the code against hidden tests. That way, grading can recover without holding up the web request.",
    proofstack: "ProofWork uses React, Node, Express, MongoDB and Redis.",
    devcollab:
      "DevCollab brings team tasks, live updates and an AI assistant into one workspace with role-based access.",
    sync: "DevCollab uses Next.js and MongoDB. Socket.IO and Redis keep task changes in sync across teammates.",
    origin:
      "Origin uses satellite images to spot possible oil spills. It compares drift simulations with vessel tracks to look for likely sources.",
    model:
      "Origin uses SegFormer to find possible slicks in Sentinel imagery. Vessel tracking data helps narrow down the source.",
    practice:
      "He’s solved over eight hundred problems on LeetCode, with a peak contest rating of 1901.",
    chef: "On CodeChef, he’s earned two stars and reached a peak rating of 1462.",
    intern:
      "He worked as a full-stack intern at Altruisty Innovation in November and December of 2025.",
    awards: "He’s been a finalist at both DevFusion and Hacksagon.",
    contact:
      "You can message Sakthi directly on LinkedIn. I’ve got the link right here.",
    unknown:
      "I don’t have that detail. Try asking about Sakthi’s projects, skills or experience.",
    hello:
      "Hey, I’m Byte! Ask me about Sakthi, his projects or the tools he uses.",
    github:
      "You can explore Sakthi’s public repositories on GitHub. Here’s his profile.",
    resume:
      "Here’s Sakthi’s résumé. You can download it to read about his work and education.",
    leadership:
      "Sakthi’s a vice president in his department at Chennai Institute of Technology.",
    cert: "His certifications cover networking, data analytics with Python, and artificial intelligence.",
    core: "His computer science toolkit includes data structures, algorithms, operating systems, networking and databases.",
    grade: "His portfolio lists a cumulative grade point average of 8.48.",
  },
  guide: {
    top: "Hey, I’m Byte! Welcome to Sakthi’s portfolio. Let me show you around.",
    work: "I’d start with ProofWork. You can follow a solution from code to a skill profile.",
    about:
      "Curious how Sakthi picks his projects? Here’s what gets him thinking.",
    toolkit: "Looking for a particular tool? Try searching the stack.",
    practice:
      "Over eight hundred problems solved! Take a look at his coding profiles.",
    background: "Here’s a little of his story, from college to hackathons.",
    contact: "Got an idea? Say hi to Sakthi on LinkedIn.",
  },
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
      name: "ProofWork",
      repo: "https://github.com/SAKTHISANJAY13/Proofofwork",
      summary:
        "A skill verification platform where coding submissions become evidence employers can trace back to the work.",
      tags: ["React", "Node.js", "Express", "MongoDB", "Redis"],
      stages: [
        {
          label: "Submission",
          title: "Versioned challenge",
          detail:
            "A student submits C++ against a specific challenge version. The submission enters a recoverable grading queue.",
          input: "Student submission",
          output: "Grading queue",
          symbol: "{ }",
        },
        {
          label: "Evidence",
          title: "Traceable skill evidence",
          detail:
            "A worker grades the submission against hidden tests in a local sandbox. The result links the demonstrated skill to its source.",
          input: "Graded result",
          output: "Skill profile",
          symbol: "≡",
        },
        {
          label: "Discovery",
          title: "Employer discovery",
          detail:
            "Approved employers search demonstrated skills, inspect evidence and compare shortlisted candidates.",
          input: "Verified skill",
          output: "Candidate shortlist",
          symbol: "⌕",
        },
      ],
      id: "proofwork",
      field: "Skill verification",
      lede: "A skill verification platform where coding submissions become evidence employers can trace back to the work.",
      question:
        "How can an employer trace a skill claim back to work a candidate actually submitted?",
      design:
        "A React frontend and Express API share submission and evidence records with a separate worker. Keeping grading off the request path lets queued submissions recover independently.",
    },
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
      count: 800,
      platform: "LeetCode",
      peak: 1901,
      suffix: "+",
      milestone: "Problems solved",
      answer: "practice",
      note: "Top 4.6% listed on resume",
      urlKey: "leetcode",
      link: "View LeetCode",
    },
    {
      count: 2,
      platform: "CodeChef",
      peak: 1462,
      suffix: "★",
      milestone: "Division 3",
      answer: "chef",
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
