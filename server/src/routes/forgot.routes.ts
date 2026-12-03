import { Router } from "express";
import { verifyPhone, resetPassword } from "../controllers/forgot.controller";

const router = Router();

router.post("/verify", verifyPhone);
router.post("/reset", resetPassword);

export default router;