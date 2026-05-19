const router = require('express').Router();
const ctrl   = require('../controllers/importController');

router.post('/json',    ctrl.fromJSON);
router.post('/mermaid', ctrl.fromMermaid);

module.exports = router;
