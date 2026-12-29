const hero = document.getElementById("hero");
const rolePicker = document.getElementById("rolePicker");
const gapList = document.getElementById("gapList");
const roadmapList = document.getElementById("roadmapList");
const skillSelect = document.getElementById("skillSelect");
const skillLevel = document.getElementById("skillLevel");
const skillForm = document.getElementById("skillForm");
const formStatus = document.getElementById("formStatus");
const resetBtn = document.getElementById("resetBtn");

let state = null;

async function api(path, options) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

function renderHero() {
  const { learner, roadmap } = state;
  hero.innerHTML = `
    <div>
      <div class="muted">${learner.name}</div>
      <strong>${roadmap.role.name}</strong>
      <p class="muted">${roadmap.role.summary}</p>
    </div>
    <div>
      <div class="muted">Role readiness</div>
      <strong>${roadmap.readiness}%</strong>
    </div>
    <div>
      <div class="muted">Open gaps</div>
      <strong>${roadmap.openGaps.length}</strong>
    </div>
  `;
}

function renderRoles() {
  rolePicker.innerHTML = state.roles.map((role) => `
    <button type="button" class="role ${role.id === state.targetRoleId ? "active" : ""}" data-role="${role.id}">
      <strong>${role.name}</strong>
      <div class="muted">${role.summary}</div>
    </button>
  `).join("");
}

function renderGaps() {
  gapList.innerHTML = state.roadmap.gaps.map((gap) => {
    const width = Math.round((Math.min(gap.current, gap.required) / gap.required) * 100);
    return `
      <article class="gap">
        <strong>${gap.name}</strong>
        <div class="${gap.gap ? "gap-tag" : "ready-tag"}">
          ${gap.gap ? `Gap of ${gap.gap} · now ${gap.current}, need ${gap.required}` : `Ready · level ${gap.current}`}
        </div>
        <div class="bar"><span style="width:${width}%"></span></div>
      </article>
    `;
  }).join("");
}

function renderRoadmap() {
  if (!state.roadmap.milestones.length) {
    roadmapList.innerHTML = `<p class="ready-tag">All required skills for this role are already at target. Keep a short practice log anyway.</p>`;
    return;
  }
  roadmapList.innerHTML = state.roadmap.milestones.map((week) => `
    <article class="week">
      <div class="muted">Week ${week.week}${week.done ? " · complete" : ""}</div>
      <strong>${week.title}</strong>
      <p>${week.detail}</p>
      <button type="button" data-milestone="${week.id}">${week.done ? "Mark week open" : "Mark week complete"}</button>
    </article>
  `).join("");
}

function renderSkills() {
  const current = skillSelect.value;
  skillSelect.innerHTML = state.skills.map((skill) => `<option value="${skill.id}">${skill.name} (now ${skill.level})</option>`).join("");
  if (current) skillSelect.value = current;
  const selected = state.skills.find((skill) => skill.id === skillSelect.value) || state.skills[0];
  skillLevel.value = selected.level;
}

function render() {
  renderHero();
  renderRoles();
  renderGaps();
  renderRoadmap();
  renderSkills();
}

async function refresh() {
  state = await api("/api/state");
  render();
}

rolePicker.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-role]");
  if (!button) return;
  state = await api("/api/target", { method: "POST", body: JSON.stringify({ roleId: button.dataset.role }) });
  formStatus.textContent = `Target role set to ${state.roadmap.role.name}.`;
  render();
});

roadmapList.addEventListener("click", async (event) => {
  const id = event.target.getAttribute("data-milestone");
  if (!id) return;
  state = await api(`/api/milestones/${id}/toggle`, { method: "POST", body: "{}" });
  render();
});

skillSelect.addEventListener("change", () => {
  const selected = state.skills.find((skill) => skill.id === skillSelect.value);
  if (selected) skillLevel.value = selected.level;
});

skillForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    state = await api(`/api/skills/${skillSelect.value}`, {
      method: "POST",
      body: JSON.stringify({ level: Number(skillLevel.value) }),
    });
    formStatus.textContent = "Skill level saved. Gaps and roadmap updated.";
    render();
  } catch (error) {
    formStatus.textContent = error.message;
  }
});

resetBtn.addEventListener("click", async () => {
  state = await api("/api/reset", { method: "POST", body: "{}" });
  formStatus.textContent = "Demo data restored.";
  render();
});

refresh().catch((error) => {
  hero.innerHTML = `<strong>Could not load demo data</strong><p>${error.message}</p>`;
});
