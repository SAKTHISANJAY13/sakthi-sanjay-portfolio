const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const context = {};
for (const file of ["site-content.js", "assets/questions.js"])
  vm.runInNewContext(fs.readFileSync(file, "utf8"), context);
for (const key of Object.keys(context.SITE_CONTENT.answers))
  assert.ok(fs.statSync("assets/voice/answers/" + key + ".mp3").size > 1000);
for (const [input, topic, prior] of [
  ["Who is Sakthi?", "bio"],
  ["What are his skills?", "skills"],
  ["Tell me about his projects", "projects"],
  ["Proof of work", "proofwork"],
  ["How does it work?", "grading", "proofwork"],
  ["What stack does it use?", "proofstack", "grading"],
  ["DevCollab", "devcollab"],
  ["How does it sync?", "sync", "devcollab"],
  ["ORIGIN", "origin"],
  ["What model does it use?", "model", "origin"],
  ["How many problems has he solved?", "practice", "origin"],
  ["Where does he study?", "study"],
  ["How do I contact him?", "contact"],
  ["His phone number?", "unknown"],
  ["What is the weather?", "unknown"],
  ["What languages does he know?", "languages"],
  ["What are his achievements?", "awards"],
  ["Where is his résumé?", "resume"],
])
  assert.equal(context.byteTopic(input, prior), topic, input);
