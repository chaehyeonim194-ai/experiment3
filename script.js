/*
 * IMPORTANT: Replace every [대괄호] placeholder with the exact wording approved
 * for your study. Keep the second-question stem identical across participants.
 * Each pair of second-stage options must have equal character counts.
 * Do not tell participants which reasons are classified as external/internal.
 */

const STUDY = {
  question1: "[기존 친구 고발 실험의 첫 번째 질문 전문]",
  firstChoices: [
    { id: "accuse", label: "[친구를 고발한다]" },
    { id: "protect", label: "[친구를 보호한다]" }
  ],

  // One common stem for both maintained and changed responses.
  question2: "[기존 실험의 두 번째 질문을 여기에 입력]",

  // The options are selected based on the first answer. Keep labels parallel
  // in length and structure. These are placeholders, not final study wording.
  secondChoicesByFirst: {
    accuse: [
      { id: "accuse", label: "[친구를 계속 고발한다]" },
      { id: "protect", label: "[친구를 보호하기로 한다]" }
    ],
    protect: [
      { id: "protect", label: "[친구를 계속 보호한다]" },
      { id: "accuse", label: "[친구를 고발하기로 한다]" }
    ]
  },

  // Four reason choices for each possible final choice:
  // exactly 2 external-context reasons + 2 internal-belief reasons.
  // Keep the reason wording specific to the original scenario.
  reasonsByFinalChoice: {
    protect: [
      { id: "P_E1", type: "external", label: "[외적 맥락을 중시하는 이유 1]" },
      { id: "P_E2", type: "external", label: "[외적 맥락을 중시하는 이유 2]" },
      { id: "P_I1", type: "internal", label: "[내면적 신념을 중시하는 이유 1]" },
      { id: "P_I2", type: "internal", label: "[내면적 신념을 중시하는 이유 2]" }
    ],
    accuse: [
      { id: "A_E1", type: "external", label: "[외적 맥락을 중시하는 이유 1]" },
      { id: "A_E2", type: "external", label: "[외적 맥락을 중시하는 이유 2]" },
      { id: "A_I1", type: "internal", label: "[내면적 신념을 중시하는 이유 1]" },
      { id: "A_I2", type: "internal", label: "[내면적 신념을 중시하는 이유 2]" }
    ]
  }
};

const $ = (id) => document.getElementById(id);
const consentScreen = $("consent-screen");
const experimentScreen = $("experiment-screen");
const completeScreen = $("complete-screen");
const errorScreen = $("error-screen");
const participantId = crypto.randomUUID();

let stage = "q1";
let q1Choice = null;
let q2Choice = null;
let q1RtMs = null;
let q2RtMs = null;
let reasonChoice = null;
let reasonType = null;
let reasonRtMs = null;
let shownAt = null;
let pendingPayload = null;

function showScreen(screen) {
  [consentScreen, experimentScreen, completeScreen, errorScreen]
    .forEach((node) => node.classList.add("hidden"));
  screen.classList.remove("hidden");
}

function renderQuestion(text, options, progress) {
  $("progress").textContent = progress;
  $("question").textContent = text;
  const area = $("choices");
  area.replaceChildren();

  options.forEach((option) => {
    const button = document.createElement("button");
    button.className = "choice";
    button.type = "button";
    button.textContent = option.label;
    button.addEventListener("click", () => selectOption(option), { once: true });
    area.appendChild(button);
  });

  showScreen(experimentScreen);
  requestAnimationFrame(() => {
    shownAt = performance.now();
  });
}

function selectOption(option) {
  if (shownAt === null) return;
  const rt = Math.max(0, Math.round(performance.now() - shownAt));
  shownAt = null;

  if (stage === "q1") {
    q1Choice = option.id;
    q1RtMs = rt;
    stage = "q2";
    renderQuestion(
      STUDY.question2,
      STUDY.secondChoicesByFirst[q1Choice],
      "2단계 / 두 번째 선택"
    );
    return;
  }

  if (stage === "q2") {
    q2Choice = option.id;
    q2RtMs = rt;
    stage = "reason";
    renderQuestion(
      "방금 선택한 가장 중요한 이유를 하나 골라주세요.",
      STUDY.reasonsByFinalChoice[q2Choice],
      "3단계 / 선택 이유"
    );
    return;
  }

  if (stage === "reason") {
    reasonChoice = option.id;
    reasonType = option.type;
    reasonRtMs = rt;
    stage = "submit";
    submitResponse();
  }
}

function validateStudyConfig() {
  const errors = [];
  if (STUDY.question1.includes("[") || STUDY.question2.includes("[")) {
    errors.push("질문 문구의 [대괄호] 자리표시자를 실제 문장으로 바꿔주세요.");
  }

  for (const key of ["accuse", "protect"]) {
    const choices = STUDY.secondChoicesByFirst[key];
    if (!choices || choices.length !== 2) errors.push(`${key} 조건의 2차 선택지는 2개여야 합니다.`);
    if (choices?.some(c => c.label.includes("["))) errors.push(`${key} 조건의 2차 선택지 문구를 완성해 주세요.`);
    const lengths = choices?.map(c => [...c.label].length) ?? [];
    if (lengths.length === 2 && lengths[0] !== lengths[1]) {
      errors.push(`${key} 조건의 2차 선택지 글자 수가 서로 다릅니다: ${lengths.join(" / ")}`);
    }

    const reasons = STUDY.reasonsByFinalChoice[key];
    if (!reasons || reasons.length !== 4) errors.push(`${key} 최종 선택의 이유 선지는 4개여야 합니다.`);
    if (reasons?.filter(r => r.type === "external").length !== 2 ||
        reasons?.filter(r => r.type === "internal").length !== 2) {
      errors.push(`${key} 이유 선지는 external 2개, internal 2개여야 합니다.`);
    }
    if (reasons?.some(r => r.label.includes("["))) errors.push(`${key} 이유 선지 문구를 완성해 주세요.`);
  }

  if (errors.length) throw new Error(errors.join("\n"));
}

async function submitResponse() {
  try {
    const groupType = q1Choice === q2Choice ? "maintained" : "changed";
    pendingPayload = {
      participant_id: participantId,
      q1_choice: q1Choice,
      q1_rt_ms: q1RtMs,
      q2_choice: q2Choice,
      q2_rt_ms: q2RtMs,
      group_type: groupType,
      reason_choice: reasonChoice,
      reason_type: reasonType,
      reason_rt_ms: reasonRtMs
    };

    const response = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pendingPayload)
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "저장에 실패했습니다.");
    showScreen(completeScreen);
  } catch (error) {
    $("error-message").textContent = error.message;
    showScreen(errorScreen);
  }
}

$("consent-check").addEventListener("change", (event) => {
  $("begin-button").disabled = !event.target.checked;
});

$("begin-button").addEventListener("click", () => {
  try {
    validateStudyConfig();
    stage = "q1";
    renderQuestion(STUDY.question1, STUDY.firstChoices, "1단계 / 최초 선택");
  } catch (error) {
    alert(error.message);
  }
});

$("retry-button").addEventListener("click", submitResponse);

// Development helper: prints exact Unicode code-point counts in the console.
// Spaces and punctuation are included. Use this before launching the study.
console.table({
  q1: [...STUDY.question1].length,
  q2: [...STUDY.question2].length,
  accuse_option_1: [...STUDY.secondChoicesByFirst.accuse[0].label].length,
  accuse_option_2: [...STUDY.secondChoicesByFirst.accuse[1].label].length,
  protect_option_1: [...STUDY.secondChoicesByFirst.protect[0].label].length,
  protect_option_2: [...STUDY.secondChoicesByFirst.protect[1].label].length
});
