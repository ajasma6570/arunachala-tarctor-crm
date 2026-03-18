import UserManagementPage from "@/app/pages/UserManagementPage/UserManagementPage";
import { serverApi } from "@/lib/axios/serverApi";
import { Endpoints } from "@/lib/endpoints";
import { Technician } from "@/types/technician";
import { User } from "@/types/user";

export const metadata = {
  title: "User Management",
};

export default async function Page() {
  const userData = await serverApi<User[]>(Endpoints.USER.GET_ALL);
  const technicianData = await serverApi<Technician[]>(
    Endpoints.TECHNICIAN.GET_ALL,
  );

  return (
    <UserManagementPage
      initialUserData={userData}
      initialTechnicianData={technicianData}
    />
  );
}
