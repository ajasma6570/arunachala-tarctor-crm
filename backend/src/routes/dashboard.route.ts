import { Router } from "express";
import { getDashboardSummary } from "../controllers/dashboard.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";
import { Role } from "../utils/types/domainTypes";

const router = Router();

router.get(
  "/summary",
  authenticate,
  authorize([Role.ADMIN, Role.STAFF]),
  getDashboardSummary,
);

export default router;
