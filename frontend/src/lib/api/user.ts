import { apiRequest } from "@/lib/axios/apiRequest";
import { User } from "@/types/user";
import { Endpoints } from "../endpoints";

export const getAllUsers = () =>
    apiRequest<User[]>(Endpoints.USER.GET_ALL, "GET");

export const createUser = (data: Partial<User>) =>
    apiRequest<User>(Endpoints.USER.CREATE, "POST", data);

export const updateUser = (userId: string, data: Partial<User>) =>
    apiRequest<User>(Endpoints.USER.UPDATE(userId), "PATCH", data);

export const deleteUser = (userId: string) =>
    apiRequest<null>(Endpoints.USER.DELETE(userId), "DELETE");

export const getUserById = (userId: string) =>
    apiRequest<User>(Endpoints.USER.GET_BY_ID(userId), "GET");
