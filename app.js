const randomChoice = (items) => items[Math.floor(Math.random() * items.length)];
const clamp = (value, min = 0, max = 100) => Math.min(Math.max(value, min), max);

const state = {
  week: 1,
  player: null,
  lastChoice: null,
  history: [],
};

const clubs = [
  "부산 코랄 FC",
  "인천 루미너스",
  "광주 블레이즈",
  "대전 하이레인",
  "울산 네오",
];

const opponents = [
  "서울 레인저스",
  "수원 스톰",
  "제주 하버",
  "대구 메테오",
  "전북 오로라",
];

const introMessages = [
  "신인 드래프트에서 주목받는 윙어가 탄생했습니다.",
  "풋볼 아카데미에서 가장 성실한 선수로 평가받는 미드필더가 데뷔합니다.",
  "피지컬 괴물 스트라이커가 구단 스카우트 리포트의 1순위로 등장했습니다.",
  "수비형 플레이메이커가 구단의 미래로 지목되며 입단했습니다.",
];

const choiceTemplates = [
  {
    title: "훈련 강도 조절",
    optionA: {
      label: "고강도 훈련으로 기술 성장",
      effects: { tech: 6, phys: 3, condition: -8, injury: 12, form: 2 },
      log: "강도 높은 드리블 루틴을 선택했다.",
    },
    optionB: {
      label: "회복 중심 루틴으로 컨디션 유지",
      effects: { tech: 2, phys: 1, condition: 8, injury: -6, form: 1 },
      log: "회복과 폼 유지에 집중했다.",
    },
  },
  {
    title: "감독 인터뷰 대응",
    optionA: {
      label: "공격적으로 출전 의지 강조",
      effects: { mental: 6, reputation: 4, form: 3, injury: 2 },
      log: "공격적인 인터뷰로 존재감을 드러냈다.",
    },
    optionB: {
      label: "차분한 태도로 팀을 존중",
      effects: { mental: 3, reputation: 2, condition: 2, form: 1 },
      log: "팀을 우선한다는 발언으로 신뢰를 얻었다.",
    },
  },
  {
    title: "에이전트 제안",
    optionA: {
      label: "조기 재계약으로 안정성 확보",
      effects: { reputation: 2, value: 1, mental: 2, form: 1 },
      log: "재계약으로 안정적인 커리어를 확보했다.",
    },
    optionB: {
      label: "시장 테스트로 빅클럽 도전",
      effects: { reputation: 4, value: 3, mental: 4, condition: -2 },
      log: "시장 테스트를 선언하며 새로운 도전을 택했다.",
    },
  },
  {
    title: "훈련 포커스",
    optionA: {
      label: "피지컬 보강을 위한 웨이트",
      effects: { phys: 6, condition: -4, injury: 6 },
      log: "웨이트 훈련으로 몸싸움이 강해졌다.",
    },
    optionB: {
      label: "멘탈 강화 세션 참여",
      effects: { mental: 6, form: 2, condition: 2 },
      log: "멘탈 코칭을 통해 빅게임 대응력을 높였다.",
    },
  },
];

const dom = {
  playerName: document.getElementById("player-name"),
  playerPosition: document.getElementById("player-position"),
  playerClub: document.getElementById("player-club"),
  playerAge: document.getElementById("player-age"),
  playerReputation: document.getElementById("player-reputation"),
  playerValue: document.getElementById("player-value"),
  statTech: document.getElementById("stat-tech"),
  statPhys: document.getElementById("stat-phys"),
  statMental: document.getElementById("stat-mental"),
  statForm: document.getElementById("stat-form"),
  statCondition: document.getElementById("stat-condition"),
  statInjury: document.getElementById("stat-injury"),
  trainingLoad: document.getElementById("training-load"),
  currentWeek: document.getElementById("current-week"),
  matchOpponent: document.getElementById("match-opponent"),
  matchRole: document.getElementById("match-role"),
  matchImpact: document.getElementById("match-impact"),
  matchScore: document.getElementById("match-score"),
  chatLog: document.getElementById("chat-log"),
  choices: document.getElementById("choices"),
  careerLog: document.getElementById("career-log"),
  newRunButton: document.getElementById("new-run"),
  nextWeekButton: document.getElementById("next-week"),
};

const positions = ["LW", "ST", "CAM", "CM", "CB"];

const createPlayer = () => {
  const position = randomChoice(positions);
  return {
    name: "가상 선수",
    position,
    club: randomChoice(clubs),
    age: 19,
    tech: 56,
    phys: 50,
    mental: 52,
    form: 55,
    condition: 70,
    injury: 10,
    reputation: 12,
    value: 2.4,
    trainingLoad: "중간",
  };
};

const updateBars = (element, value) => {
  element.style.width = `${clamp(value)}%`;
};

const addChat = (title, message) => {
  const entry = document.createElement("div");
  entry.className = "chat-entry";
  entry.innerHTML = `<strong>${title}</strong>${message}`;
  dom.chatLog.prepend(entry);
};

const addCareerLog = (message) => {
  const item = document.createElement("li");
  item.textContent = `W${state.week} · ${message}`;
  dom.careerLog.prepend(item);
};

const updateDashboard = () => {
  const { player } = state;
  dom.playerName.textContent = player.name;
  dom.playerPosition.textContent = player.position;
  dom.playerClub.textContent = player.club;
  dom.playerAge.textContent = player.age;
  dom.playerReputation.textContent = `${player.reputation}점`;
  dom.playerValue.textContent = player.value.toFixed(1);

  updateBars(dom.statTech, player.tech);
  updateBars(dom.statPhys, player.phys);
  updateBars(dom.statMental, player.mental);
  updateBars(dom.statForm, player.form);
  updateBars(dom.statCondition, player.condition);
  updateBars(dom.statInjury, player.injury);

  dom.trainingLoad.textContent = player.trainingLoad;
  dom.currentWeek.textContent = `${state.week}주차`;
};

const matchSim = () => {
  const { player } = state;
  const opponent = randomChoice(opponents);
  const impact = Math.round(
    (player.tech + player.phys + player.mental + player.form) / 4 -
      Math.random() * 12
  );
  const baseGoals = Math.max(0, Math.round(impact / 30 + Math.random() * 1.8));
  const teamGoals = Math.max(0, baseGoals + (player.form > 60 ? 1 : 0));
  const oppGoals = Math.max(0, Math.round(1 + Math.random() * 2 - player.mental / 60));
  const playerGoal = teamGoals > 0 && Math.random() > 0.4;

  dom.matchOpponent.textContent = opponent;
  dom.matchRole.textContent = `${player.position} · 핵심 옵션`;
  dom.matchImpact.textContent = `${impact}점`;
  dom.matchScore.textContent = `${teamGoals} : ${oppGoals}`;

  const matchMessage = playerGoal
    ? `${opponent}전에서 득점을 기록하며 팀의 승리에 기여했다.`
    : `${opponent}전에서 많은 활동량으로 경기 흐름을 바꿨다.`;

  addChat("경기 해설", matchMessage);
  addCareerLog(matchMessage);

  if (teamGoals > oppGoals) {
    player.reputation += 2;
    player.form += 4;
    player.value += 0.3;
  } else if (teamGoals === oppGoals) {
    player.form += 1;
  } else {
    player.form -= 3;
    player.mental += 1;
  }

  player.condition -= 8;
  player.injury += player.trainingLoad === "높음" ? 6 : 2;
};

const rollChoice = () => {
  const template = randomChoice(choiceTemplates);
  dom.choices.innerHTML = "";

  ["optionA", "optionB"].forEach((key) => {
    const option = template[key];
    const card = document.createElement("button");
    card.className = "choice-card";
    card.innerHTML = `<strong>${template.title}</strong><br />${option.label}`;
    card.addEventListener("click", () => applyChoice(option, template.title));
    dom.choices.appendChild(card);
  });
};

const applyChoice = (option, title) => {
  const { player } = state;
  const effects = option.effects;

  player.tech = clamp(player.tech + (effects.tech || 0));
  player.phys = clamp(player.phys + (effects.phys || 0));
  player.mental = clamp(player.mental + (effects.mental || 0));
  player.form = clamp(player.form + (effects.form || 0));
  player.condition = clamp(player.condition + (effects.condition || 0));
  player.injury = clamp(player.injury + (effects.injury || 0));
  player.reputation = clamp(player.reputation + (effects.reputation || 0));
  player.value = Math.max(0.8, player.value + (effects.value || 0));

  player.trainingLoad = effects.injury && effects.injury > 6 ? "높음" : "중간";

  addChat("선택 결과", `${title}: ${option.log}`);
  addCareerLog(option.log);

  dom.nextWeekButton.disabled = false;
  dom.choices.innerHTML = "";

  updateDashboard();
};

const nextWeek = () => {
  matchSim();
  state.week += 1;
  state.player.age = 19 + Math.floor(state.week / 16);

  if (state.player.injury > 70) {
    addChat("경고", "부상 위험이 임계치에 도달했습니다. 회복을 우선하세요.");
  }

  updateDashboard();
  dom.nextWeekButton.disabled = true;
  rollChoice();
};

const startRun = () => {
  state.week = 1;
  state.player = createPlayer();
  dom.chatLog.innerHTML = "";
  dom.careerLog.innerHTML = "";
  dom.matchScore.textContent = "-";
  addChat("오프닝", randomChoice(introMessages));
  updateDashboard();
  rollChoice();
  dom.nextWeekButton.disabled = true;
};

startRun();

if (dom.newRunButton) {
  dom.newRunButton.addEventListener("click", startRun);
}

if (dom.nextWeekButton) {
  dom.nextWeekButton.addEventListener("click", nextWeek);
}
