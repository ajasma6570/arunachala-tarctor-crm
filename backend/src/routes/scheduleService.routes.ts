import express from "express";
import {
  createServiceSchedule,
  deleteServiceSchedule,
  getAllServiceSchedules,
  getServiceScheduleById,
  updateServiceSchedule,
} from "../controllers/scheduleService.controller";
import { validateRequest } from "../middlewares/validator";
import {
  createScheduleSchema,
  updateScheduleSchema,
} from "../utils/validators/zod.schema";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";
import { Role } from "../utils/types/domainTypes";

const router = express.Router();

router.use(authenticate, authorize([Role.ADMIN, Role.STAFF]));

router.post("/", validateRequest(createScheduleSchema), createServiceSchedule);
router.get("/", getAllServiceSchedules);
router.get("/:scheduleId", getServiceScheduleById);
router.patch(
  "/:scheduleId",
  validateRequest(updateScheduleSchema),
  updateServiceSchedule,
);
router.patch("/deactivate/:scheduleId", deleteServiceSchedule);


export default router;
