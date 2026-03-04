require('dotenv').config();
const { pool } = require('../config/database');
const logger = require('../utils/logger');

const members = [
  { name: 'Farhan' },
  { name: 'Mubashhir Sana' },
  { name: 'Sultan Ashraf' },
  { name: 'Unknown' },
  { name: 'Seraj Ali' },
  { name: 'Misbah TCS' },
  { name: 'Irfan Ali' },
  { name: 'Nurain Bhai' },
  { name: 'Hasan Raja' },
  { name: 'Shamsher Bhai' },
  { name: 'Aftab Alam' },
  { name: 'Sultan Ahmad' },
  { name: 'Wasim Bhai' },
  { name: 'Nazre Alam' },
  { name: 'Azad Ayaan' },
  { name: 'Mahtab Alam' },
  { name: 'Md Ejaz' },
  { name: 'Faiz' },
  { name: 'Shoail Raza' },
  { name: 'Meraj New' },
  { name: 'Pappu Br' },
  { name: 'Arif Ali' },
  { name: 'Asif Ali' },
  { name: 'Aquib Raza' },
  { name: 'Niyaz Alam' },
  { name: 'Talib Bhai' },
];

// Donations: [memberName, month, year, amount]
const donationData = [
  // January 2026
  ['Farhan', 1, 2026, 500],
  ['Mubashhir Sana', 1, 2026, 500],
  ['Sultan Ashraf', 1, 2026, 200],
  ['Unknown', 1, 2026, 200],
  ['Seraj Ali', 1, 2026, 200],
  ['Misbah TCS', 1, 2026, 200],
  ['Irfan Ali', 1, 2026, 200],
  ['Nurain Bhai', 1, 2026, 200],
  ['Hasan Raja', 1, 2026, 167],
  ['Shamsher Bhai', 1, 2026, 101],
  ['Aftab Alam', 1, 2026, 100],
  ['Sultan Ahmad', 1, 2026, 100],
  ['Wasim Bhai', 1, 2026, 100],
  ['Nazre Alam', 1, 2026, 100],
  ['Azad Ayaan', 1, 2026, 100],
  ['Mahtab Alam', 1, 2026, 100],
  ['Md Ejaz', 1, 2026, 0],
  ['Faiz', 1, 2026, 0],
  ['Shoail Raza', 1, 2026, 0],
  ['Meraj New', 1, 2026, 0],
  ['Pappu Br', 1, 2026, 0],
  ['Arif Ali', 1, 2026, 0],
  ['Asif Ali', 1, 2026, 0],
  ['Aquib Raza', 1, 2026, 0],
  ['Niyaz Alam', 1, 2026, 0],
  ['Talib Bhai', 1, 2026, 0],
  // February 2026
  ['Farhan', 2, 2026, 500],
  ['Mubashhir Sana', 2, 2026, 500],
  ['Sultan Ashraf', 2, 2026, 232],
  ['Unknown', 2, 2026, 200],
  ['Seraj Ali', 2, 2026, 200],
  ['Misbah TCS', 2, 2026, 200],
  ['Hasan Raja', 2, 2026, 200],
  ['Shamsher Bhai', 2, 2026, 100],
  ['Aftab Alam', 2, 2026, 100],
  ['Sultan Ahmad', 2, 2026, 100],
  ['Irfan Ali', 2, 2026, 200],
  ['Nurain Bhai', 2, 2026, 200],
  ['Wasim Bhai', 2, 2026, 100],
  ['Azad Ayaan', 2, 2026, 100],
  ['Md Ejaz', 2, 2026, 0],
  ['Faiz', 2, 2026, 0],
  ['Shoail Raza', 2, 2026, 0],
  ['Meraj New', 2, 2026, 0],
  ['Pappu Br', 2, 2026, 0],
  ['Arif Ali', 2, 2026, 0],
  ['Asif Ali', 2, 2026, 0],
  ['Aquib Raza', 2, 2026, 0],
  ['Nazre Alam', 2, 2026, 0],
  ['Niyaz Alam', 2, 2026, 0],
  ['Mahtab Alam', 2, 2026, 0],
  ['Talib Bhai', 2, 2026, 0],
  // March 2026
  ['Farhan', 3, 2026, 1000],
  ['Sultan Ashraf', 3, 2026, 0],
  ['Mubashhir Sana', 3, 2026, 0],
  ['Unknown', 3, 2026, 0],
  ['Seraj Ali', 3, 2026, 0],
  ['Misbah TCS', 3, 2026, 0],
  ['Hasan Raja', 3, 2026, 0],
  ['Shamsher Bhai', 3, 2026, 0],
  ['Aftab Alam', 3, 2026, 0],
  ['Md Ejaz', 3, 2026, 0],
  ['Faiz', 3, 2026, 0],
  ['Sultan Ahmad', 3, 2026, 0],
  ['Shoail Raza', 3, 2026, 0],
  ['Irfan Ali', 3, 2026, 0],
  ['Meraj New', 3, 2026, 0],
  ['Nurain Bhai', 3, 2026, 0],
  ['Pappu Br', 3, 2026, 0],
  ['Wasim Bhai', 3, 2026, 0],
  ['Arif Ali', 3, 2026, 0],
  ['Asif Ali', 3, 2026, 0],
  ['Aquib Raza', 3, 2026, 0],
  ['Nazre Alam', 3, 2026, 0],
  ['Azad Ayaan', 3, 2026, 0],
  ['Niyaz Alam', 3, 2026, 0],
  ['Mahtab Alam', 3, 2026, 0],
  ['Talib Bhai', 3, 2026, 0],
];

const welfareActivities = [
  {
    description: '● Ek be-wa (widow) aurat ko ₹2000 ki mali madad di gayi.\n● Unhein liver ki shadid bimari aur typhoid tha.\n● Raqam unke ilaaj aur dawa ke liye di gayi.\n● Dua hai Allah Ta\'ala unhein kamil shifa ata farmaye. 🤲',
    activity_date: '2026-02-06',
    amount: 2000,
    status: 'DONE',
    beneficiary: 'Widow (Liver disease & Typhoid patient)',
  },
  {
    description: '● Ek be-sahara aurat ko ₹2000 ki mali madad di gayi.\n● Unke shauhar ko T.B (Tuberculosis) hai.\n● Wo apne 4 bachchon ka akele guzara kar rahi hain.\n● Raqam T.B ke ilaaj aur bachchon ki zaruri zarurat ke liye di gayi.\n● Allah Ta\'ala unke ghar mein asaniyan paida farmaye aur unke shauhar ko shifa-e-kamilah ata farmaye. 🤲',
    activity_date: '2026-02-20',
    amount: 2000,
    status: 'DONE',
    beneficiary: 'Single mother of 4 (Husband TB patient)',
  },
];

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    logger.info('Seeding database...');

    // Clear existing data
    await client.query('DELETE FROM welfare_activities');
    await client.query('DELETE FROM donations');
    await client.query('DELETE FROM members');
    await client.query('DELETE FROM financial_summary');
    await client.query('ALTER SEQUENCE members_id_seq RESTART WITH 1');

    // Insert members
    const memberIdMap = {};
    for (const m of members) {
      const res = await client.query(
        'INSERT INTO members (name) VALUES ($1) RETURNING id',
        [m.name]
      );
      memberIdMap[m.name] = res.rows[0].id;
    }
    logger.info(`Inserted ${members.length} members`);

    // Insert donations
    for (const [name, month, year, amount] of donationData) {
      const memberId = memberIdMap[name];
      const status = amount > 0 ? 'paid' : 'pending';
      const paid_at = amount > 0 ? new Date(`${year}-${String(month).padStart(2,'0')}-01`) : null;
      await client.query(
        `INSERT INTO donations (member_id, month, year, amount, status, paid_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (member_id, month, year) DO UPDATE
         SET amount=$4, status=$5, paid_at=$6`,
        [memberId, month, year, amount, status, paid_at]
      );
    }
    logger.info(`Inserted ${donationData.length} donation records`);

    // Insert welfare activities
    for (const act of welfareActivities) {
      await client.query(
        `INSERT INTO welfare_activities (description, activity_date, amount, status, beneficiary)
         VALUES ($1, $2, $3, $4, $5)`,
        [act.description, act.activity_date, act.amount, act.status, act.beneficiary]
      );
    }
    logger.info(`Inserted ${welfareActivities.length} welfare activities`);

    // Insert financial summary for 2026
    await client.query(
      `INSERT INTO financial_summary (year, total_collection, donated_amount, bank_charges)
       VALUES (2026, 7000, 4000, 120)
       ON CONFLICT (year) DO UPDATE
       SET total_collection=7000, donated_amount=4000, bank_charges=120`
    );
    logger.info('Inserted financial summary');

    await client.query('COMMIT');
    logger.info('✅ Database seeded successfully');
  } catch (err) {
    await client.query('ROLLBACK');
    logger.error('Seeding failed:', err.message);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(process.exit.bind(process, 1));
