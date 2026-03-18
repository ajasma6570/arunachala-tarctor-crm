import express from "express";
import {
  createTechnician,
  deleteTechnician,
  getAllTechnicians,
  getTechnicianById,
  updateTechnician,
} from "../controllers/technician.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";
import { Role } from "../utils/types/domainTypes";
import { validateRequest } from "../middlewares/validator";
import {
  technicianSchema,
  updateTechnicianSchema,
} from "../utils/validators/zod.schema";

const router = express.Router();

router.use(authenticate, authorize([Role.ADMIN, Role.STAFF]));

router.get("/", getAllTechnicians);
router.get("/:technicianId", getTechnicianById);
router.post("/", validateRequest(technicianSchema), createTechnician);
router.patch(
  "/:technicianId",
  validateRequest(updateTechnicianSchema),
  updateTechnician,
);
router.delete("/:technicianId", deleteTechnician);

export default router;
