const router = require('express').Router();
const ctrl   = require('../controllers/geneoscriptController');

router.post('/compile',  ctrl.compile);
router.post('/parse',    ctrl.parse);
router.post('/validate', ctrl.validate);
router.post('/generate', ctrl.generate);

module.exports = router;
