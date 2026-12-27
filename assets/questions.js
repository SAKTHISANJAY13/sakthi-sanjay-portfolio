// Resolve only published topics. Follow-ups inherit the last project when unambiguous.
function byteTopic(question, previous = "") {
  const q = question
    .toLowerCase()
    .replaceAll("é", "e")
    .replace(/[^a-z0-9+]+/g, " ")
    .trim();
  if (
    /\b(phone|address|salary|age|birthday|religion|private|password|girlfriend|married|favorite|favourite|hobbies|hobby|availability|available)\b/.test(
      q,
    )
  )
    return "unknown";
  /** @type {[RegExp,string][]} */
  const patterns = [
    [
      /\b(proof ?(of ?)?work|grading|skill verification|hiring|submission|employers?)\b/,
      "proofwork",
    ],
    [
      /\b(dev ?collab|collaboration|real time|workspace|collaborative|collab)\b/,
      "devcollab",
    ],
    [/\b(origin|spills?|oil|satellite[s]?|vessels?|slicks?)\b/, "origin"],
  ];
  const names = patterns.filter(([pattern]) => pattern.test(q));
  if (names.length > 1) return "projects";
  const last =
    {
      grading: "proofwork",
      proofstack: "proofwork",
      sync: "devcollab",
      model: "origin",
    }[previous] || previous;
  const tech =
    /\b(stack|technolog\w*|tech|tools?|built with|use[sd]?|frameworks?|languages?)\b/.test(
      q,
    );
  const more =
    /\b(how|details?|more|under the hood|architecture|model|algorithm|pipeline|sync|works|features?|challenges?|explain|tests?|queue)\b/.test(
      q,
    );
  const project =
    names[0]?.[1] ||
    ((more || tech) && !/\b(he|sakthi|his|other|projects|you|contact|many|languages|skills|experience|study|website)\b/.test(q)
      ? last
      : "");
  if (project === "proofwork")
    return tech ? "proofstack" : more ? "grading" : "proofwork";
  if (project === "devcollab") return tech || more ? "sync" : "devcollab";
  if (project === "origin") return tech || more ? "model" : "origin";
  /** @type {[RegExp,string][]} */
  const topics = [
    [/\b(github|git hub|repositories|repos?)\b/, "github"],
    [/\b(resume|cv)\b/, "resume"],
    [
      /\b(hire|contact|email|reach|connect|linkedin|message|get in touch|recruit)\b/,
      "contact",
    ],
    [/\b(grade|cgpa|gpa)\b/, "grade"],
    [
      /\b(education|school|college|university|study|studying|studies|degree|graduate\w*|graduation|b tech|csbs|cit|academic\w*)\b/,
      "study",
    ],
    [
      /\b(intern\w*|experience|employment|career|worked at|altruisty|mern)\b/,
      "intern",
    ],
    [/\b(hack\w*|devfusion|awards?|achievements?|recognition)\b/, "awards"],
    [/\b(leadership|president|lead\w*)\b/, "leadership"],
    [/\b(certs?|certifica\w*|courses?|ccna|nptel)\b/, "cert"],
    [/\b(code ?chef|stars?)\b/, "chef"],
    [
      /\b(leet ?code|competitive|problems?|solved|rating|contests?|coding profiles?)\b/,
      "practice",
    ],
    [
      /\b(ai|ml|machine learning|pytorch|segformer|deep learning|computer vision)\b/,
      "model",
    ],
    [
      /\b(projects?|portfolio|built|builds?|created|developed|showcase|work samples|what has he done|what does he make)\b/,
      "projects",
    ],
    [/\b(languages?|java|python|javascript|typescript|c)\b/, "languages"],
    [
      /\b(fundamentals|algorithms?|dsa|data structures|operating systems|networks)\b/,
      "core",
    ],
    [
      /\b(data|databases?|sql|mongodb|postgres\w*|mysql|redis|infrastructure)\b/,
      "data",
    ],
    [
      /\b(front ?end|back ?end|web|react|next|express|node|frameworks?)\b/,
      "web",
    ],
    [
      /\b(skills?|tech|coding|programming|special\w+|expertise|techn\w*|stack|tool\w*|good at|strengths?|what can he do)\b/,
      "skills",
    ],
    [
      /\b(who is|who s|tell me about|introduce|about|based|from|location|live[ds]?|background|what does|bio|name)\b.*\b(sakthi|sanjay|him|he)\b|\b(where (is|does)|his background|his name|his location|about him)\b|^(sakthi|about|bio|sakthi sanjay)$/,
      "bio",
    ],
    [/^(hi|hello|hey|help|who are you|what can you do)( byte)?$/, "hello"],
  ];
  return topics.find(([pattern]) => pattern.test(q))?.[1] || "unknown";
}
