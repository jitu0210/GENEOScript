const router = require('express').Router();
const ctrl   = require('../controllers/convertController');

router.post('/', ctrl.convert);

module.exports = router;
