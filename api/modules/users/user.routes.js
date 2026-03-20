import { Router } from "express";
import { getProfile, updateProfile, getInvitations } from "./user.controller.js";
import { asyncHandler } from "../../middlewares/error.middleware.js";
// import upload from "../../utils/upload.js" -> for later avatar uploads

const router = Router();

// Toutes ces routes passeront d'abord par `authenticate` déclaré dans `app.js`
router.get("/me", asyncHandler(getProfile));
router.get("/me/invitations", asyncHandler(getInvitations));
router.patch("/me", asyncHandler(updateProfile));
// Si upload d'image: router.patch("/me", upload.single('avatar'), asyncHandler(updateProfile));

export default router;
