//   "id": "8b79cf6e-0e06-484a-b62d-51fdf7fa49ed",
//             "name": "Technician 1",
//             "phone": "9995559995",
//             "branch": "Annur",
//             "isActive": true,
//             "isDeleted": false,
//             "createdAt": "2026-02-27T22:07:37.755Z",
//             "updatedAt": "2026-02-27T22:07:37.755Z"

export interface Technician {
    id: string;
    name: string;
    phone: string;
    branch: string;
    isActive: boolean;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
}