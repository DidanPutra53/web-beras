import express from 'express';
import { getUserProfile, loginUser, logoutUser, registerUser, updatePassword, allUsers, userDetail, updateUser, deleteUser } from '../controller/authControllers.js';
import { isAuthenticatedUser, authorizeRoles } from '../middlewares/auth.js';

const router = express.Router();

router.route('/login').post(loginUser)
router.route('/logout').get(isAuthenticatedUser, logoutUser)

router.route('/profile').get(isAuthenticatedUser, getUserProfile)
router.route('/password/update').put(isAuthenticatedUser, updatePassword)

//admin routes
router.route('/admin/register').post(registerUser)
router.route('/admin/users').get(isAuthenticatedUser, authorizeRoles('admin'), allUsers)
router.route('/admin/user/:id').get(isAuthenticatedUser, authorizeRoles('admin'), userDetail)
router.route('/admin/user/:id').put(isAuthenticatedUser, authorizeRoles('admin'), updateUser)
router.route('/admin/user/:id').delete(isAuthenticatedUser, authorizeRoles('admin'), deleteUser)
export default router;