import { Router } from "express";
import { asyncHandler } from "../../middlewares/error.middleware.js";
import { acceptInviteById, refuseInviteById } from "./board.controller.js";

const router = Router();

router.patch("/:id/accept", asyncHandler(acceptInviteById));
router.patch("/:id/refuse", asyncHandler(refuseInviteById));

export default router;
