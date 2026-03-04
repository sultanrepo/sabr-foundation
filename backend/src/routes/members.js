const express = require('express');
const router = express.Router();
const { body, param, validationResult } = require('express-validator');
const { query } = require('../config/database');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

// GET /api/members - List all members with total donations
router.get('/', asyncHandler(async (req, res) => {
  const { search, sort = 'name', order = 'ASC' } = req.query;
  const allowedSort = ['name', 'total_donated', 'created_at'];
  const sortField = allowedSort.includes(sort) ? sort : 'name';
  const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let sql = `
    SELECT
      m.id,
      m.name,
      m.phone,
      m.email,
      m.is_active,
      m.created_at,
      COALESCE(SUM(d.amount), 0) AS total_donated,
      COUNT(CASE WHEN d.status = 'paid' THEN 1 END) AS months_paid,
      COUNT(d.id) AS total_months
    FROM members m
    LEFT JOIN donations d ON m.id = d.member_id
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    sql += ` AND m.name ILIKE $${params.length}`;
  }

  sql += ` GROUP BY m.id ORDER BY ${sortField === 'total_donated' ? 'total_donated' : `m.${sortField}`} ${sortOrder}`;

  const result = await query(sql, params);
  res.json({ success: true, data: result.rows, count: result.rowCount });
}));

// GET /api/members/:id
router.get('/:id', param('id').isInt(), validate, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const memberResult = await query('SELECT * FROM members WHERE id = $1', [id]);
  if (memberResult.rows.length === 0) throw new AppError('Member not found', 404);

  const donationsResult = await query(
    `SELECT d.*, m.name FROM donations d
     JOIN members m ON m.id = d.member_id
     WHERE d.member_id = $1 ORDER BY d.year DESC, d.month DESC`,
    [id]
  );

  res.json({
    success: true,
    data: { ...memberResult.rows[0], donations: donationsResult.rows },
  });
}));

// POST /api/members
router.post('/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('phone').optional().trim(),
    body('email').optional().isEmail().withMessage('Invalid email'),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { name, phone, email } = req.body;
    const result = await query(
      'INSERT INTO members (name, phone, email) VALUES ($1, $2, $3) RETURNING *',
      [name, phone || null, email || null]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  })
);

// PUT /api/members/:id
router.put('/:id',
  [
    param('id').isInt(),
    body('name').optional().trim().notEmpty(),
    body('phone').optional().trim(),
    body('email').optional().isEmail(),
    body('is_active').optional().isBoolean(),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const existing = await query('SELECT * FROM members WHERE id=$1', [id]);
    if (!existing.rows.length) throw new AppError('Member not found', 404);

    const { name, phone, email, is_active } = req.body;
    const current = existing.rows[0];

    const result = await query(
      `UPDATE members SET name=$1, phone=$2, email=$3, is_active=$4 WHERE id=$5 RETURNING *`,
      [
        name ?? current.name,
        phone ?? current.phone,
        email ?? current.email,
        is_active ?? current.is_active,
        id,
      ]
    );
    res.json({ success: true, data: result.rows[0] });
  })
);

// DELETE /api/members/:id
router.delete('/:id', param('id').isInt(), validate, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await query('DELETE FROM members WHERE id=$1 RETURNING id', [id]);
  if (!result.rows.length) throw new AppError('Member not found', 404);
  res.json({ success: true, message: 'Member deleted' });
}));

module.exports = router;
