import express from "express";
import {
  createServiceRecord,
  deleteRecord,
  getAllRecords,
  getCustomerServiceRecords,
  getRecordByRecordId,
  updateServiceRecord,
} from "../controllers/recordService.controller";
import { validateRequest } from "../middlewares/validator";
import {
  createServiceSchema,
  updateServiceSchema,
} from "../utils/validators/zod.schema";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";
import { Role } from "../utils/types/domainTypes";

const router = express.Router();

router.use(authenticate, authorize([Role.ADMIN, Role.STAFF]));

router.post("/", validateRequest(createServiceSchema), createServiceRecord);
router.patch(
  "/:recordId",
  validateRequest(updateServiceSchema),
  updateServiceRecord,
);
router.get("/", getAllRecords);
router.get("/:recordId", getRecordByRecordId);
router.patch("/deactivate/:recordId", deleteRecord);
router.get("/customer/:vehicleId", getCustomerServiceRecords);
export default router;
