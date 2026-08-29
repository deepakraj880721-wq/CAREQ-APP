const express = require('express');
const router = express.Router();
const { getDepartments, getDepartmentQueue } = require('../controllers/departmentController');

router.get('/', getDepartments);
router.get('/:id/queue', getDepartmentQueue);

module.exports = router;
