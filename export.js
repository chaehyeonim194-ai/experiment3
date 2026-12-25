import { sql } from "../lib/db.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).send("Method not allowed");

  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!process.env.ADMIN_TOKEN || token !== process.env.ADMIN_TOKEN) {
    return res.status(401).send("Unauthorized");
  }

  try {
    const rows = await sql`
      SELECT participant_id, q1_choice, q1_rt_ms, q2_choice, q2_rt_ms,
             group_type, reason_choice, reason_type, reason_rt_ms, created_at
      FROM experiment_responses
      ORDER BY created_at ASC
    `;
    const columns = [
      "participant_id", "q1_choice", "q1_rt_ms", "q2_choice", "q2_rt_ms",
      "group_type", "reason_choice", "reason_type", "reason_rt_ms", "created_at"
    ];
    const escapeCsv = (value) => {
      const s = value instanceof Date ? value.toISOString() : String(value ?? "");
      return `"${s.replace(/"/g, '""')}"`;
    };
    const csv = [
      columns.join(","),
      ...rows.map(row => columns.map(col => escapeCsv(row[col])).join(","))
    ].join("\r\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="experiment_responses.csv"');
    return res.status(200).send("\uFEFF" + csv);
  } catch (error) {
    console.error("Export error:", error);
    return res.status(500).send("Export failed");
  }
}
