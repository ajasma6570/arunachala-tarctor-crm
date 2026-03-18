export const Endpoints = {
    AUTH: {
        LOGIN: "api/auth/login",
        LOGOUT: "api/auth/logout",
    },
    USER: {
        GET_ALL: "/api/user",
        GET_BY_ID: (id: string) => `/api/user/${id}`,
        CREATE: "/api/user",
        UPDATE: (id: string) => `/api/user/${id}`,
        DELETE: (id: string) => `/api/user/${id}`,
    },
    TECHNICIAN: {
        GET_ALL: "/api/technician",
        GET_BY_ID: (id: string) => `/api/technician/${id}`,
        CREATE: "/api/technician",
        UPDATE: (id: string) => `/api/technician/${id}`,
        DELETE: (id: string) => `/api/technician/${id}`,
    },
    CUSTOMER: {
        GET_ALL: (page: number, limit: number, search: string) => `/api/customer?page=${page}&limit=${limit}&search=${search}`,
        GET_BY_ID: (id: string) => `/api/customer/${id}`,
        FIND_BY_CHASSIS: (chassisNumber: string) => `/api/customer/chassis/${chassisNumber}`,
        CREATE: "/api/customer",
        UPDATE: (id: string) => `/api/customer/${id}`,
        DELETE: (id: string) => `/api/customer/${id}`,
    },
    SCHEDULE: {
        GET_ALL: (page: number, limit: number, search: string, date: string, type: string) => `/api/schedule?page=${page}&limit=${limit}&search=${search}&date=${date}&type=${type}`,
        GET_BY_ID: (id: string) => `/api/schedule/${id}`,
        CREATE: "/api/schedule",
        UPDATE: (id: string) => `/api/schedule/${id}`,
        DELETE: (id: string) => `/api/schedule/deactivate/${id}`,
    },
    SERVICE_RECORD: {
        CREATE: "/api/record",
        GET_ALL: (page: number, limit: number, search: string, startDate?: string, endDate?: string) =>
            `/api/record?page=${page}&limit=${limit}&search=${search}${startDate ? `&startDate=${startDate}` : ''}${endDate ? `&endDate=${endDate}` : ''}`,
        UPDATE: (id: string) => `/api/record/${id}`,
        DELETE: (id: string) => `/api/record/deactivate/${id}`,
        GET_BY_VEHICLE_ID: (vehicleId: string) => `/api/record/customer/${vehicleId}`,
    },
    CALL_REGISTER: {
        GET_ALL: (
            filter: string,
            status: string,
            page: number,
            limit: number,
            search: string,
            startDate?: string,
            endDate?: string
        ) => {
            let url = `/api/call-register?filter=${filter}&status=${status}&page=${page}&limit=${limit}&search=${search}`;
            if (startDate) url += `&startDate=${startDate}`;
            if (endDate) url += `&endDate=${endDate}`;
            return url;
        },
        UPDATE_STATUS: (callRegisterId: string) => `/api/call-register/${callRegisterId}`,
        EXPORT: (filter: string, status: string, search: string, startDate?: string,
            endDate?: string) => {
            let url = `/api/call-register/export?filter=${filter}&status=${status}&search=${search}`
            if (startDate) url += `&startDate=${startDate}`;
            if (endDate) url += `&endDate=${endDate}`;
            return url;
        }
    },
    DASHBOARD: {
        GET_ALL_SUMMARY: "/api/dashboard/summary",
    }
};