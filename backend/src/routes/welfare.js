const express = require('express');
const router = express.Router();
const { body, param, validationResult } = require('express-validator');
const db = require('../config/database');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

// GET /api/welfare
router.get('/', asyncHandler(async (req, res) => {
  const { status, year } = req.query;
  let sql = 'SELECT * FROM welfare_activities WHERE 1=1';
  const params = [];

  if (status) { params.push(status); sql += ` AND status=$${params.length}`; }
  if (year) { params.push(year); sql += ` AND EXTRACT(YEAR FROM activity_date)=$${params.length}`; }

  sql += ' ORDER BY activity_date DESC';
  const result = await db.query(sql, params);

  const totalAmount = result.rows.reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
  res.json({ success: true, data: result.rows, count: result.rowCount, total_amount: totalAmount });
}));

// POST /api/welfare
router.post('/',
  [
    body('description').trim().notEmpty(),
    body('activity_date').isDate(),
    body('amount').isFloat({ min: 0 }),
    body('status').optional().isIn(['DONE', 'PENDING', 'CANCELLED']),
    body('beneficiary').optional().trim(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { description, activity_date, amount, status = 'DONE', beneficiary } = req.body;
    const result = await db.query(
      `INSERT INTO welfare_activities (description, activity_date, amount, status, beneficiary)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [description, activity_date, amount, status, beneficiary || null]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  })
);

// PUT /api/welfare/:id
router.put('/:id',
  [param('id').isInt()],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existing = await db.query('SELECT * FROM welfare_activities WHERE id=$1', [id]);
    if (!existing.rows.length) throw new AppError('Welfare activity not found', 404);

    const curr = existing.rows[0];
    const { description, activity_date, amount, status, beneficiary } = req.body;

    const result = await db.query(
      `UPDATE welfare_activities
       SET description=$1, activity_date=$2, amount=$3, status=$4, beneficiary=$5
       WHERE id=$6 RETURNING *`,
      [
        description ?? curr.description,
        activity_date ?? curr.activity_date,
        amount ?? curr.amount,
        status ?? curr.status,
        beneficiary ?? curr.beneficiary,
        id,
      ]
    );
    res.json({ success: true, data: result.rows[0] });
  })
);

// DELETE /api/welfare/:id
router.delete('/:id', param('id').isInt(), validate, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query('DELETE FROM welfare_activities WHERE id=$1 RETURNING id', [id]);
  if (!result.rows.length) throw new AppError('Welfare activity not found', 404);
  res.json({ success: true, message: 'Welfare activity deleted' });
}));

module.exports = router;
