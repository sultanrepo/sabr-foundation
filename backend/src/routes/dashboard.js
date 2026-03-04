const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// GET /api/dashboard/summary?year=2026
router.get('/summary', asyncHandler(async (req, res) => {
  const year = req.query.year || new Date().getFullYear();

  const [collectionsRes, welfareRes, membersRes, financialRes] = await Promise.all([
    db.query(
      `SELECT month, SUM(amount) AS collected
       FROM donations WHERE year=$1
       GROUP BY month ORDER BY month`,
      [year]
    ),
    db.query(
      `SELECT COUNT(*) AS count, COALESCE(SUM(amount),0) AS total
       FROM welfare_activities WHERE EXTRACT(YEAR FROM activity_date)=$1`,
      [year]
    ),
    db.query(
      `SELECT
         COUNT(*) AS total,
         COUNT(CASE WHEN is_active THEN 1 END) AS active
       FROM members`
    ),
    db.query(
      `SELECT * FROM financial_summary WHERE year=$1`,
      [year]
    ),
  ]);

  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const found = collectionsRes.rows.find((r) => parseInt(r.month) === i + 1);
    return { month: i + 1, collected: found ? parseFloat(found.collected) : 0 };
  });

  const totalCollected = monthlyData.reduce((s, m) => s + m.collected, 0);

  res.json({
    success: true,
    data: {
      year: parseInt(year),
      monthly_collections: monthlyData,
      total_collected: totalCollected,
      welfare: {
        count: parseInt(welfareRes.rows[0].count),
        total_amount: parseFloat(welfareRes.rows[0].total),
      },
      members: {
        total: parseInt(membersRes.rows[0].total),
        active: parseInt(membersRes.rows[0].active),
      },
      financial: financialRes.rows[0] || {
        total_collection: 0,
        donated_amount: 0,
        bank_charges: 0,
        remaining_amount: 0,
      },
    },
  });
}));

// GET /api/dashboard/donor-activity?year=2026
router.get('/donor-activity', asyncHandler(async (req, res) => {
  const year = req.query.year || new Date().getFullYear();

  const result = await db.query(
    `SELECT
       m.id, m.name,
       ARRAY_AGG(
         json_build_object('month', d.month, 'amount', d.amount, 'status', d.status)
         ORDER BY d.month
       ) AS monthly_donations,
       COALESCE(SUM(d.amount), 0) AS total,
       COUNT(CASE WHEN d.status='paid' THEN 1 END) AS paid_months
     FROM members m
     LEFT JOIN donations d ON m.id = d.member_id AND d.year = $1
     GROUP BY m.id, m.name
     ORDER BY total DESC`,
    [year]
  );
  res.json({ success: true, data: result.rows });
}));

// GET /api/dashboard/financial?year=2026
router.get('/financial', asyncHandler(async (req, res) => {
  const year = req.query.year || new Date().getFullYear();

  const [summary, welfare] = await Promise.all([
    db.query('SELECT * FROM financial_summary WHERE year=$1', [year]),
    db.query(
      `SELECT COALESCE(SUM(amount),0) AS total
       FROM welfare_activities WHERE EXTRACT(YEAR FROM activity_date)=$1 AND status='DONE'`,
      [year]
    ),
  ]);

  const fin = summary.rows[0];
  res.json({
    success: true,
    data: {
      ...fin,
      actual_welfare_spent: parseFloat(welfare.rows[0].total),
    },
  });
}));

// PUT /api/dashboard/financial/:year
router.put('/financial/:year', asyncHandler(async (req, res) => {
  const { year } = req.params;
  const { total_collection, donated_amount, bank_charges } = req.body;

  const result = await db.query(
    `INSERT INTO financial_summary (year, total_collection, donated_amount, bank_charges)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (year) DO UPDATE
     SET total_collection=$2, donated_amount=$3, bank_charges=$4
     RETURNING *`,
    [year, total_collection, donated_amount, bank_charges]
  );
  res.json({ success: true, data: result.rows[0] });
}));

module.exports = router;
