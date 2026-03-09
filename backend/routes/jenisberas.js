import express from 'express';
import {createJenisBeras,deleteJenisBeras, getAllJenisBeras, getDetailJenisBeras} from '../controller/jenisberasControllers.js'
import { authorizeRoles, isAuthenticatedUser } from '../middlewares/auth.js';
const router = express.Router();

router.route('/admin/createjenisberas').post(isAuthenticatedUser, authorizeRoles('admin'), createJenisBeras)
router.route('/admin/jenisberas/:id').delete(isAuthenticatedUser, authorizeRoles('admin'), deleteJenisBeras)
router.route('/admin/jenisberas/:id').get(isAuthenticatedUser, authorizeRoles('admin'), getDetailJenisBeras)
router.route('/jenisberas').get(getAllJenisBeras)


export default router;