const express = require('express');
const router = express.Router();
const { sql, getPool } = require('../config/database');

// POST login
router.post('/login', async (req, res) => {
  try {
    const { loginId, password } = req.body;

    if (!loginId || !password) {
      return res.status(400).json({ error: 'Login ID and password are required' });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('loginId', sql.VarChar(255), loginId)
      .query(`
        SELECT TOP 1
          SMR_ID,
          SMR_Login_ID,
          SMR_Password,
          SMR_IDLink_Profile,
          SMR_Supervisor,
          SMR_IsDisabled
        FROM dbo.iO_Security_MasterReference
        WHERE SMR_Login_ID = @loginId
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.recordset[0];
    if (user.SMR_IsDisabled) {
      return res.status(403).json({ error: 'User is inactive' });
    }

    if (user.SMR_Password !== password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({
      id: user.SMR_ID,
      loginId: user.SMR_Login_ID,
      profileId: user.SMR_IDLink_Profile,
      supervisor: user.SMR_Supervisor
    });
  } catch (err) {
    console.error('Error logging in:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET profiles
router.get('/profiles', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .query(`
        SELECT
          XPF_ID,
          XPF_Detail,
          XPF_SuperUser,
          XPF_Type
        FROM dbo.iO_Control_ProfileMaster
        ORDER BY XPF_Detail
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching profiles:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET users
router.get('/users', async (req, res) => {
  try {
    const pool = await getPool();
    const { filter } = req.query;

    let query = `
      SELECT
        SMR_ID,
        SMR_Login_ID,
        SMR_EmailAddress,
        SMR_Mobile,
        SMR_IDLink_Profile,
        SMR_Supervisor,
        SMR_AccessClient,
        SMR_AccessAccount,
        SMR_AccessProductCenterNew,
        SMR_IsDisabled,
        XPF_Detail AS ProfileName
      FROM dbo.iO_Security_MasterReference
      LEFT JOIN dbo.iO_Control_ProfileMaster
        ON XPF_ID = SMR_IDLink_Profile
    `;

    if (filter) {
      query += ` WHERE SMR_Login_ID LIKE @filter
        OR SMR_EmailAddress LIKE @filter
        OR XPF_Detail LIKE @filter`;
    }

    query += ' ORDER BY SMR_Login_ID';

    const request = pool.request();
    if (filter) {
      request.input('filter', sql.VarChar(255), `%${filter}%`);
    }

    const result = await request.query(query);
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET user by ID
router.get('/users/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.VarChar(40), req.params.id)
      .query(`
        SELECT
          SMR_ID,
          SMR_Login_ID,
          SMR_EmailAddress,
          SMR_Mobile,
          SMR_IDLink_Profile,
          SMR_Supervisor,
          SMR_AccessClient,
          SMR_AccessAccount,
          SMR_AccessProductCenterNew,
          SMR_IsDisabled
        FROM dbo.iO_Security_MasterReference
        WHERE SMR_ID = @id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST create user
router.post('/users', async (req, res) => {
  try {
    const pool = await getPool();
    const {
      loginId,
      password,
      email,
      mobile,
      profileId,
      supervisor,
      accessClient,
      accessAccount,
      accessProductCenterNew
    } = req.body;

    if (!loginId || !password) {
      return res.status(400).json({ error: 'Login ID and password are required' });
    }

    const result = await pool.request()
      .input('loginId', sql.VarChar(255), loginId)
      .input('password', sql.VarChar(255), password)
      .input('email', sql.VarChar(sql.MAX), email || null)
      .input('mobile', sql.VarChar(sql.MAX), mobile || null)
      .input('profileId', sql.VarChar(40), profileId || null)
      .input('supervisor', sql.Bit, supervisor ? 1 : 0)
      .input('accessClient', sql.Bit, accessClient ? 1 : 0)
      .input('accessAccount', sql.Bit, accessAccount ? 1 : 0)
      .input('accessProductCenterNew', sql.Bit, accessProductCenterNew ? 1 : 0)
      .query(`
        DECLARE @NewId VARCHAR(40) = CONVERT(VARCHAR(40), NEWID());
        INSERT INTO dbo.iO_Security_MasterReference (
          SMR_ID,
          SMR_Ownership,
          SMR_Login_ID,
          SMR_Password,
          SMR_EmailAddress,
          SMR_Mobile,
          SMR_IDLink_Profile,
          SMR_Supervisor,
          SMR_AccessClient,
          SMR_AccessAccount,
          SMR_AccessProductCenterNew,
          SMR_IsDisabled
        ) VALUES (
          @NewId,
          'SYSTEM',
          @loginId,
          @password,
          @email,
          @mobile,
          @profileId,
          @supervisor,
          @accessClient,
          @accessAccount,
          @accessProductCenterNew,
          0
        );
        SELECT @NewId AS id;
      `);

    res.status(201).json({
      message: 'User created successfully',
      id: result.recordset?.[0]?.id
    });
  } catch (err) {
    console.error('Error creating user:', err);
    res.status(500).json({ error: err.message });
  }
});

// PUT update user
router.put('/users/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const {
      loginId,
      password,
      email,
      mobile,
      profileId,
      supervisor,
      accessClient,
      accessAccount,
      accessProductCenterNew
    } = req.body;

    const result = await pool.request()
      .input('id', sql.VarChar(40), req.params.id)
      .input('loginId', sql.VarChar(255), loginId)
      .input('password', sql.VarChar(255), password || null)
      .input('email', sql.VarChar(sql.MAX), email || null)
      .input('mobile', sql.VarChar(sql.MAX), mobile || null)
      .input('profileId', sql.VarChar(40), profileId || null)
      .input('supervisor', sql.Bit, supervisor ? 1 : 0)
      .input('accessClient', sql.Bit, accessClient ? 1 : 0)
      .input('accessAccount', sql.Bit, accessAccount ? 1 : 0)
      .input('accessProductCenterNew', sql.Bit, accessProductCenterNew ? 1 : 0)
      .query(`
        UPDATE dbo.iO_Security_MasterReference SET
          SMR_Login_ID = @loginId,
          SMR_Password = COALESCE(@password, SMR_Password),
          SMR_EmailAddress = @email,
          SMR_Mobile = @mobile,
          SMR_IDLink_Profile = @profileId,
          SMR_Supervisor = @supervisor,
          SMR_AccessClient = @accessClient,
          SMR_AccessAccount = @accessAccount,
          SMR_AccessProductCenterNew = @accessProductCenterNew
        WHERE SMR_ID = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User updated successfully' });
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).json({ error: err.message });
  }
});

// PUT inactivate user
router.put('/users/:id/inactivate', async (req, res) => {
  try {
    const pool = await getPool();
    const { isDisabled } = req.body;

    const result = await pool.request()
      .input('id', sql.VarChar(40), req.params.id)
      .input('isDisabled', sql.Bit, isDisabled ? 1 : 0)
      .query(`
        UPDATE dbo.iO_Security_MasterReference
        SET SMR_IsDisabled = @isDisabled
        WHERE SMR_ID = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User status updated successfully' });
  } catch (err) {
    console.error('Error updating user status:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;