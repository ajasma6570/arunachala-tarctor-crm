import cron from "node-cron";
import { CallRegisterRepository } from "../repositories/callRegister.repository";

const callRegisterRepo = new CallRegisterRepository();

export const initCallRegisterCron = () => {
  cron.schedule("0 8 * * *", async () => {
    console.log("[CRON] Starting CallRegister generation job...");
    try {
      const { created, skipped } = await callRegisterRepo.generate();
      console.log(
        `[CRON] CallRegister generation complete. Created: ${created}, Skipped: ${skipped}`,
      );
    } catch (error) {
      console.error("[CRON] Error running CallRegister generation job:", error);
    }
  });
};
