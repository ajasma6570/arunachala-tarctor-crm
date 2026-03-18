"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UsersTab from "@/app/pages/UserManagementPage/UsersTab";
import { Button } from "@/components/ui/button";
import { useUserStore } from "@/store/useUserStore";
import TechniciansTab from "@/app/pages/UserManagementPage/TechniciansTab";
import { useTechnicianStore } from "@/store/useTechnicianStore";
import { ApiResponse } from "@/types/common";
import { User } from "@/types/user";
import { Technician } from "@/types/technician";

interface UserManagementPageProps {
  initialUserData: ApiResponse<User[]>;
  initialTechnicianData: ApiResponse<Technician[]>;
}

export default function UserManagementPage({
  initialUserData,
  initialTechnicianData,
}: UserManagementPageProps) {
  const [activeTab, setActiveTab] = useState<"users" | "technicians">("users");
  const { openModal } = useUserStore();
  const { openModal: openTechnicianModal } = useTechnicianStore();

  return (
    <div className="w-full animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">User Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage users and technicians
        </p>
      </div>

      <Tabs
        defaultValue={activeTab}
        className="w-full"
        onValueChange={(value) =>
          setActiveTab(value as "users" | "technicians")
        }
      >
        <TabsList
          variant="line"
          className="flex items-center justify-between w-full"
        >
          <div>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="technicians">Technicians</TabsTrigger>
          </div>

          {activeTab === "users" ? (
            <Button onClick={() => openModal()}>Create User</Button>
          ) : (
            <Button onClick={() => openTechnicianModal()}>
              Create Technician
            </Button>
          )}
        </TabsList>
        <TabsContent value="users" className="animate-fade-in">
          <UsersTab initialUserData={initialUserData} />
        </TabsContent>
        <TabsContent value="technicians" className="animate-fade-in">
          <TechniciansTab initialTechnicianData={initialTechnicianData} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
