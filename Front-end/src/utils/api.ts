import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const axiosInstance = axios.create({ baseURL: API_URL });

// Interceptor pour ajouter le token automatiquement si présent
axiosInstance.interceptors.request.use((config) => {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (token && config && config.headers && !config.headers["Authorization"]) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
  } catch (e) {
    // ignore
  }
  return config;
});

// Interceptor pour gerer les erreurs
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si le token expire ou est invalide, le supprimer
    if (error.response?.status === 401) {
      try {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      } catch (e) {
        // ignore
      }
    }
    return Promise.reject(error);
  }
);

// -------------------- Interfaces --------------------
export interface IUser {
  _id?: string;
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  role?: "admin" | "member";
  token?: string;
}

export interface ITransaction {
  id: string;
  user: IUser;
  amount: number;
  type: "payment" | "withdrawal";
  date: string;
}

export interface IGroup {
  id: string;
  name: string;
  description?: string;
  cotisationAmount: number;
  frequency: "daily" | "weekly" | "monthly";
  createdAt: string;
  members: IUser[];
  status: string;
  progress: number;
  nextDate: string;
  transactions: ITransaction[];
}

export interface INewMember {
  name: string;
  phone: string;
}

// -------------------- Users --------------------
export const registerUser = async (userData: IUser): Promise<IUser> => {
  try {
    const response = await axiosInstance.post(`/auth/register`, userData);
    return response.data as IUser;
  } catch (error: any) {
    console.error("Erreur registerUser:", error.response?.data || error.message);
    throw error;
  }
};

export const loginUser = async (userData: IUser): Promise<IUser> => {
  try {
    const response = await axiosInstance.post(`/auth/login`, userData);
    return response.data as IUser;
  } catch (error: any) {
    console.error("Erreur loginUser:", error.response?.data || error.message);
    throw error;
  }
};

export const getProfile = async (): Promise<IUser> => {
  try {
    const response = await axiosInstance.get(`/auth/profile`);
    return response.data as IUser;
  } catch (error: any) {
    console.error("Erreur getProfile:", error.response?.data || error.message);
    throw error;
  }
};

// -------------------- Tontines --------------------
export const getTontines = async (): Promise<IGroup[]> => {
  try {
    const response = await axiosInstance.get(`/tontines`);
    // Gerer la nouvelle structure de réponse avec .data
    const data = (response.data as any)?.data || response.data;
    console.log("getTontines response:", response.data);
    return data as IGroup[];
  } catch (error: any) {
    console.error("Erreur getTontines:", error.response?.data || error.message);
    throw error;
  }
};

export const createTontine = async (groupData: IGroup): Promise<IGroup> => {
  try {
    const response = await axiosInstance.post(`/tontines`, groupData);
    // Gerer la nouvelle structure de réponse avec .data
    const data = (response.data as any)?.data || response.data;
    console.log("createTontine response:", response.data);
    return data as IGroup;
  } catch (error: any) {
    console.error("Erreur createTontine:", error.response?.data || error.message);
    throw error;
  }
};

export const getTontineMembers = async (groupId: string): Promise<IUser[]> => {
  try {
    const response = await axiosInstance.get(`/tontines/${groupId}/members`);
    return response.data as IUser[];
  } catch (error: any) {
    console.error("Erreur getTontineMembers:", error.response?.data || error.message);
    throw error;
  }
};

export const addTontineMember = async (groupId: string, member: INewMember): Promise<IUser> => {
  try {
    const response = await axiosInstance.post(`/tontines/${groupId}/members`, member);
    // Gerer la nouvelle structure de réponse avec .data
    const data = (response.data as any)?.data?.newMember || (response.data as any)?.newMember || response.data;
    console.log("addTontineMember response:", response.data);
    return data as IUser;
  } catch (error: any) {
    console.error("Erreur addTontineMember:", error.response?.data || error.message);
    throw error;
  }
};

export const getNextBeneficiary = async (groupId: string): Promise<IUser> => {
  try {
    const response = await axiosInstance.get(`/tontines/${groupId}/next-beneficiary`);
    // Gerer la nouvelle structure de réponse avec .data
    const data = (response.data as any)?.data || response.data;
    console.log("getNextBeneficiary response:", response.data);
    return data as IUser;
  } catch (error: any) {
    console.error("Erreur getNextBeneficiary:", error.response?.data || error.message);
    throw error;
  }
};
//--------------------------------------------- Tontines Details --------------------
export const getTontineDetail = async (groupId: string) => {
  const response = await axiosInstance.get(`/tontines/${groupId}`);
  // Gerer la nouvelle structure de réponse avec .data
  const data = (response.data as any)?.data || response.data;
  console.log("getTontineDetail response:", response.data);
  return data;
};

export const removeTontineMember = async (groupId: string, memberId: string) => {
  const response = await axiosInstance.delete(`/tontines/${groupId}/members/${memberId}`);
  // Gerer la nouvelle structure de réponse avec .data
  const data = (response.data as any)?.data?.tontine || (response.data as any)?.tontine || response.data;
  console.log("removeTontineMember response:", response.data);
  return data;
};

export const updateTontineMember = async (groupId: string, memberId: string, memberData: { name: string, email: string }) => {
  await axiosInstance.put(`/tontines/${groupId}/members/${memberId}`, memberData);
};

// ---------------- Groups (endpoints using /groups) ----------------
export const inviteMember = async (groupId: string, memberData: { email: string; name?: string; phone?: string; message?: string }) => {
  const response = await axiosInstance.post(`/groups/${groupId}/members/invite`, memberData);
  return response.data;
};

export const removeMember = async (groupId: string, memberId: string) => {
  const response = await axiosInstance.delete(`/groups/${groupId}/members/${memberId}`);
  return response.data;
};

export const updateMemberStatus = async (groupId: string, memberId: string, status: string) => {
  const response = await axiosInstance.patch(`/groups/${groupId}/members/${memberId}/status`, { status });
  return response.data;
};

export const getGroupMembers = async (groupId: string) => {
  const response = await axiosInstance.get(`/groups/${groupId}/members`);
  return response.data;
};

export const getGroupInvitations = async (groupId: string) => {
  const response = await axiosInstance.get(`/groups/${groupId}/invitations`);
  return response.data;
};

export const cancelInvitation = async (groupId: string, invitationId: string) => {
  const response = await axiosInstance.delete(`/groups/${groupId}/invitations/${invitationId}`);
  return response.data;
};

export const resendInvitation = async (groupId: string, invitationId: string) => {
  const response = await axiosInstance.post(`/groups/${groupId}/invitations/${invitationId}/resend`);
  return response.data;
};

export const getCotisations = async (groupId: string) => {
  const response = await axiosInstance.get(`/groups/${groupId}/cotisations`);
  return response.data;
};

export const addCotisation = async (groupId: string, amount: number) => {
  const response = await axiosInstance.post(`/groups/${groupId}/cotisations`, { amount });
  return response.data;
};

export const getNextBeneficiaryGroup = async (groupId: string) => {
  const response = await axiosInstance.get(`/groups/${groupId}/next-beneficiary`);
  return response.data;
};

export default axiosInstance;