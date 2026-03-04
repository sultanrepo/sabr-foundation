const express = require('express');
const router = express.Router();
const { body, param, query: queryValidator, validationResult } = require('express-validator');
const db = require('../config/database');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

// GET /api/donations - Get donations with filters
router.get('/', asyncHandler(async (req, res) => {
  const { month, year, member_id, status } = req.query;

  let sql = `
    SELECT d.*, m.name AS member_name
    FROM donations d
    JOIN members m ON m.id = d.member_id
    WHERE 1=1
  `;
  const params = [];

  if (month) { params.push(month); sql += ` AND d.month = $${params.length}`; }
  if (year) { params.push(year); sql += ` AND d.year = $${params.length}`; }
  if (member_id) { params.push(member_id); sql += ` AND d.member_id = $${params.length}`; }
  if (status) { params.push(status); sql += ` AND d.status = $${params.length}`; }

  sql += ' ORDER BY d.year DESC, d.month DESC, m.name ASC';

  const result = await db.query(sql, params);
  res.json({ success: true, data: result.rows, count: result.rowCount });
}));

// GET /api/donations/monthly/:year/:month
router.get('/monthly/:year/:month', asyncHandler(async (req, res) => {
  const { year, month } = req.params;
  const result = await db.query(
    `SELECT d.*, m.name AS member_name
     FROM donations d
     JOIN members m ON m.id = d.member_id
     WHERE d.year = $1 AND d.month = $2
     ORDER BY d.amount DESC, m.name ASC`,
    [year, month]
  );

  const total = result.rows.reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
  const paid = result.rows.filter((r) => r.status === 'paid').length;

  res.json({
    success: true,
    data: result.rows,
    summary: {
      total_amount: total,
      total_members: result.rowCount,
      paid_count: paid,
      pending_count: result.rowCount - paid,
    },
  });
}));

// GET /api/donations/rankings/:year
router.get('/rankings/:year', asyncHandler(async (req, res) => {
  const { year } = req.params;
  const result = await db.query(
    `SELECT
       m.id,
       m.name,
       COALESCE(SUM(d.amount), 0) AS total_amount,
       COUNT(CASE WHEN d.status='paid' THEN 1 END) AS months_paid,
       RANK() OVER (ORDER BY COALESCE(SUM(d.amount),0) DESC) AS rank
     FROM members m
     LEFT JOIN donations d ON m.id = d.member_id AND d.year = $1
     GROUP BY m.id, m.name
     ORDER BY total_amount DESC`,
    [year]
  );
  res.json({ success: true, data: result.rows });
}));

// POST /api/donations - Create or update
router.post('/',
  [
    body('member_id').isInt({ min: 1 }),
    body('month').isInt({ min: 1, max: 12 }),
    body('year').isInt({ min: 2000 }),
    body('amount').isFloat({ min: 0 }),
    body('status').optional().isIn(['paid', 'pending', 'partial']),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { member_id, month, year, amount, status, notes } = req.body;
    const derivedStatus = status || (amount > 0 ? 'paid' : 'pending');
    const paid_at = derivedStatus === 'paid' ? new Date() : null;

    const result = await db.query(
      `INSERT INTO donations (member_id, month, year, amount, status, paid_at, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (member_id, month, year) DO UPDATE
       SET amount=$4, status=$5, paid_at=$6, notes=$7
       RETURNING *`,
      [member_id, month, year, amount, derivedStatus, paid_at, notes || null]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  })
);

// PUT /api/donations/:id
router.put('/:id',
  [
    param('id').isInt(),
    body('amount').optional().isFloat({ min: 0 }),
    body('status').optional().isIn(['paid', 'pending', 'partial']),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existing = await db.query('SELECT * FROM donations WHERE id=$1', [id]);
    if (!existing.rows.length) throw new AppError('Donation record not found', 404);

    const curr = existing.rows[0];
    const amount = req.body.amount ?? curr.amount;
    const status = req.body.status ?? curr.status;
    const paid_at = status === 'paid' ? (curr.paid_at || new Date()) : null;
    const notes = req.body.notes ?? curr.notes;

    const result = await db.query(
      `UPDATE donations SET amount=$1, status=$2, paid_at=$3, notes=$4 WHERE id=$5 RETURNING *`,
      [amount, status, paid_at, notes, id]
    );
    res.json({ success: true, data: result.rows[0] });
  })
);

module.exports = router;
