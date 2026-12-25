import { sql } from "../lib/db.js";

const allowedChoices = new Set(["accuse", "protect"]);
const allowedReasonTypes = new Set(["external", "internal"]);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "POST 요청만 허용됩니다." });
  }

  try {
    const {
      participant_id, q1_choice, q1_rt_ms, q2_choice, q2_rt_ms,
      group_type, reason_choice, reason_type, reason_rt_ms
    } = req.body ?? {};

    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const validRt = (n) => Number.isInteger(n) && n >= 0 && n <= 600000;

    if (!uuidPattern.test(participant_id ?? "")) {
      return res.status(400).json({ error: "참가자 식별값이 올바르지 않습니다." });
    }
    if (!allowedChoices.has(q1_choice) || !allowedChoices.has(q2_choice)) {
      return res.status(400).json({ error: "선택값이 올바르지 않습니다." });
    }
    if (!validRt(q1_rt_ms) || !validRt(q2_rt_ms) || !validRt(reason_rt_ms)) {
      return res.status(400).json({ error: "반응시간 값이 올바르지 않습니다." });
    }
    if (!allowedReasonTypes.has(reason_type) || typeof reason_choice !== "string" ||
        reason_choice.length > 20) {
      return res.status(400).json({ error: "선택 이유 값이 올바르지 않습니다." });
    }

    const expectedGroup = q1_choice === q2_choice ? "maintained" : "changed";
    if (group_type !== expectedGroup) {
      return res.status(400).json({ error: "집단 분류값이 선택 기록과 일치하지 않습니다." });
    }

    await sql`
      INSERT INTO experiment_responses (
        participant_id, q1_choice, q1_rt_ms, q2_choice, q2_rt_ms,
        group_type, reason_choice, reason_type, reason_rt_ms
      ) VALUES (
        ${participant_id}, ${q1_choice}, ${q1_rt_ms}, ${q2_choice}, ${q2_rt_ms},
        ${group_type}, ${reason_choice}, ${reason_type}, ${reason_rt_ms}
      )
    `;

    return res.status(201).json({ ok: true });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "이미 제출된 응답입니다." });
    }
    console.error("Submission error:", error);
    return res.status(500).json({ error: "응답 저장 중 오류가 발생했습니다." });
  }
}
