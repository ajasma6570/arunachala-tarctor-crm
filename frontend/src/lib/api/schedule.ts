import { apiRequest } from "@/lib/axios/apiRequest";
import { Schedule } from "@/types/schedule";
import { Endpoints } from "../endpoints";


export const getAllSchedule = (page: number, limit: number, search: string, date: string, type: string) =>
    apiRequest<Schedule[]>(Endpoints.SCHEDULE.GET_ALL(page, limit, search, date, type), "GET");


export const getScheduleById = (id: string) =>
    apiRequest<Schedule>(Endpoints.SCHEDULE.GET_BY_ID(id), "GET");



export const createSchedule = (data: Partial<Schedule>) =>
    apiRequest<Schedule>(Endpoints.SCHEDULE.CREATE, "POST", data);


export const updateSchedule = (id: string, data: Partial<Schedule>) =>
    apiRequest<Schedule>(Endpoints.SCHEDULE.UPDATE(id), "PATCH", data);


export const deleteSchedule = (id: string) =>
    apiRequest<Schedule>(Endpoints.SCHEDULE.DELETE(id), "PATCH");


