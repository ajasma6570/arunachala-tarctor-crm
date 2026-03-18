import express from "express";
import {
  login,
  signup,
  getRefresh,
  logout,
} from "../controllers/auth.controller";
import { validateRequest } from "../middlewares/validator";
import { userBody, userLogin } from "../utils/validators/zod.schema";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";
import { Role } from "../utils/types/domainTypes";

const router = express.Router();

router.post(
  "/signup",
  authenticate,
  authorize([Role.ADMIN]),
  validateRequest(userBody),
  signup,
);

router.post("/login", validateRequest(userLogin), login);
router.post("/refresh", getRefresh);
router.post("/logout", logout);

export default router;
