import express from 'express';
import { createBeras, getsemuaBeras, getBerasDetails, updateBeras, deleteBeras } from '../controller/berasControllers.js';
import { isAuthenticatedUser, authorizeRoles } from '../middlewares/auth.js';
const router = express.Router();

router.route("/allberas").get(getsemuaBeras)
router.route("/beras/:id").get(isAuthenticatedUser, getBerasDetails)

router.route("/admin/createberas").post(isAuthenticatedUser, authorizeRoles('admin'), createBeras);
router.route("/admin/beras/:id").put(isAuthenticatedUser, authorizeRoles('admin'), updateBeras);
router.route("/admin/beras/:id").delete(isAuthenticatedUser, authorizeRoles('admin'), deleteBeras);

export default router;