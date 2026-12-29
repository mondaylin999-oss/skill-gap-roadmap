const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3017;
const ROOT = __dirname;
const SEED_PATH = path.join(ROOT, "data", "seed.json");
const RUNTIME_PATH = path.join(ROOT, "data", "runtime.json");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeRuntime(state) {
  fs.writeFileSync(RUNTIME_PATH, JSON.stringify(state, null, 2));
}

function loadState() {
  if (!fs.existsSync(RUNTIME_PATH)) {
    writeRuntime(readJson(SEED_PATH));
  }
  return readJson(RUNTIME_PATH);
}

function skillMap(state) {
  return Object.fromEntries(state.skills.map((skill) => [skill.id, skill]));
}

function buildRoadmap(state) {
  const role = state.roles.find((entry) => entry.id === state.targetRoleId) || state.roles[0];
  const skills = skillMap(state);
  const gaps = Object.entries(role.required).map(([skillId, required]) => {
    const skill = skills[skillId];
    const current = skill ? skill.level : 0;
    const gap = Math.max(0, required - current);
    return {
      skillId,
      name: skill ? skill.name : skillId,
      current,
      required,
      gap,
      practice: role.practice[skillId] || "Practice this skill with a small local exercise.",
    };
  });

  const openGaps = gaps.filter((gap) => gap.gap > 0).sort((a, b) => b.gap - a.gap || a.name.localeCompare(b.name));
  const ready = gaps.filter((gap) => gap.gap === 0);
  const milestones = openGaps.map((gap, index) => {
    const id = `${role.id}-${gap.skillId}`;
    return {
      id,
      week: index + 1,
      skillId: gap.skillId,
      title: `Close the ${gap.name} gap`,
      detail: gap.practice,
      gap: gap.gap,
      done: state.completedMilestones.includes(id),
    };
  });

  const totalRequired = gaps.reduce((sum, gap) => sum + gap.required, 0);
  const totalCovered = gaps.reduce((sum, gap) => sum + Math.min(gap.current, gap.required), 0);
  const readiness = totalRequired === 0 ? 100 : Math.round((totalCovered / totalRequired) * 100);

  return {
    role,
    gaps,
    openGaps,
    ready,
    milestones,
    readiness,
    completedCount: milestones.filter((item) => item.done).length,
  };
}

function publicState(state) {
  return { ...state, roadmap: buildRoadmap(state) };
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(ROOT, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "skill-gap-roadmap", port: PORT });
});

app.get("/api/state", (_req, res) => {
  res.json(publicState(loadState()));
});

app.post("/api/target", (req, res) => {
  const state = loadState();
  const roleId = String(req.body.roleId || "");
  if (!state.roles.some((role) => role.id === roleId)) {
    res.status(400).json({ error: "Unknown role" });
    return;
  }
  state.targetRoleId = roleId;
  writeRuntime(state);
  res.json(publicState(state));
});

app.post("/api/skills/:id", (req, res) => {
  const state = loadState();
  const skill = state.skills.find((entry) => entry.id === req.params.id);
  if (!skill) {
    res.status(404).json({ error: "Skill not found" });
    return;
  }
  const level = Number(req.body.level);
  if (!Number.isInteger(level) || level < 0 || level > 5) {
    res.status(400).json({ error: "Level must be an integer from 0 to 5" });
    return;
  }
  skill.level = level;
  writeRuntime(state);
  res.json(publicState(state));
});

app.post("/api/milestones/:id/toggle", (req, res) => {
  const state = loadState();
  const id = req.params.id;
  if (state.completedMilestones.includes(id)) {
    state.completedMilestones = state.completedMilestones.filter((entry) => entry !== id);
  } else {
    state.completedMilestones.push(id);
  }
  writeRuntime(state);
  res.json(publicState(state));
});

app.post("/api/reset", (_req, res) => {
  const seed = readJson(SEED_PATH);
  writeRuntime(seed);
  res.json(publicState(seed));
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Skill Gap Roadmap running at http://127.0.0.1:${PORT}`);
});
