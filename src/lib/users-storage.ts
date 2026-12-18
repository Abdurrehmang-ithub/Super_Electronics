export type UserRole = "super_admin" | "admin" | "employee";

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

const USERS_STORAGE_KEY = "super_electronic_users_v1";
const CURRENT_USER_KEY = "super_electronic_current_user_v1";

export const DEFAULT_USERS: UserAccount[] = [
  {
    id: "usr-super-1",
    fullName: "Umair (Super Admin)",
    email: "superadmin@superelectronic.pk",
    password: "super123",
    role: "super_admin",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "usr-admin-1",
    fullName: "Shop Admin",
    email: "admin@superelectronic.pk",
    password: "admin123",
    role: "admin",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "usr-emp-1",
    fullName: "Counter Employee",
    email: "employee@superelectronic.pk",
    password: "emp123",
    role: "employee",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "admin":
      return "Admin";
    case "employee":
      return "Employee";
  }
}

export function getStoredUsers(): UserAccount[] {
  if (typeof window === "undefined") return DEFAULT_USERS;
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_USERS;
  } catch {
    return DEFAULT_USERS;
  }
}

function saveUsers(users: UserAccount[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  window.dispatchEvent(new CustomEvent("super_electronic_users_changed"));
}

export function getCurrentLocalUser(): UserAccount {
  if (typeof window === "undefined") return DEFAULT_USERS[0];
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (raw) {
      return JSON.parse(raw) as UserAccount;
    }
    const users = getStoredUsers();
    return users[0] || DEFAULT_USERS[0];
  } catch {
    return DEFAULT_USERS[0];
  }
}

export function setCurrentLocalUser(user: UserAccount) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new CustomEvent("super_electronic_user_changed", { detail: { user } }));
}

export function authenticateLocalUser(
  email: string,
  password: string
): { success: boolean; user?: UserAccount; error?: string } {
  const users = getStoredUsers();
  const found = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!found) {
    return { success: false, error: "Is email par koi ID mojood nahi hai." };
  }
  if (!found.isActive) {
    return { success: false, error: "Yeh ID disable ki gayi hai. Admin se rabta karein." };
  }
  if (found.password !== password) {
    return { success: false, error: "Password galat hai. Dobara check karein." };
  }
  setCurrentLocalUser(found);
  return { success: true, user: found };
}

export function createUserAccount(input: {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
}): { success: boolean; user?: UserAccount; error?: string } {
  const users = getStoredUsers();
  const cleanEmail = input.email.trim().toLowerCase();

  if (!input.fullName.trim()) {
    return { success: false, error: "Full name likhna lazmi hai." };
  }
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { success: false, error: "Valid email / login ID likhein." };
  }
  if (!input.password || input.password.length < 4) {
    return { success: false, error: "Password kam az kam 4 characters ka hona chahiye." };
  }
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { success: false, error: "Yeh email / ID pehle se mojood hai." };
  }

  const newUser: UserAccount = {
    id: `usr-${Date.now()}`,
    fullName: input.fullName.trim(),
    email: cleanEmail,
    password: input.password,
    role: input.role,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  saveUsers([...users, newUser]);
  return { success: true, user: newUser };
}

export function updateUserPassword(
  userId: string,
  newPassword: string
): { success: boolean; error?: string } {
  if (!newPassword || newPassword.length < 4) {
    return { success: false, error: "Naya password kam az kam 4 characters ka hona chahiye." };
  }
  const users = getStoredUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { success: false, error: "User ID nahi mili." };
  }
  users[idx] = { ...users[idx], password: newPassword };
  saveUsers(users);

  const current = getCurrentLocalUser();
  if (current.id === userId) {
    setCurrentLocalUser(users[idx]);
  }
  return { success: true };
}

export function toggleUserActive(userId: string): void {
  const users = getStoredUsers();
  const updated = users.map((u) =>
    u.id === userId ? { ...u, isActive: !u.isActive } : u
  );
  saveUsers(updated);
}

export function deleteUserAccount(userId: string): { success: boolean; error?: string } {
  const users = getStoredUsers();
  if (users.length <= 1) {
    return { success: false, error: "Kam az kam ek account mojood rehna lazmi hai." };
  }
  const filtered = users.filter((u) => u.id !== userId);
  saveUsers(filtered);
  return { success: true };
}
