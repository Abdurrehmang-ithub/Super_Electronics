"use client";

import React, { useState, useEffect } from "react";
import {
  KeyRound,
  UserPlus,
  Users,
  ShieldCheck,
  Shield,
  User,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
} from "lucide-react";
import {
  UserAccount,
  UserRole,
  getStoredUsers,
  getCurrentLocalUser,
  setCurrentLocalUser,
  createUserAccount,
  updateUserPassword,
  toggleUserActive,
  deleteUserAccount,
  getRoleLabel,
} from "@/lib/users-storage";

export function UsersAndPasswordsTab() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);

  // Change My Password state
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  // Create New User state
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newUserPwd, setNewUserPwd] = useState("");
  const [newRole, setNewRole] = useState<UserRole>("employee");

  // Reset password for any user
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [resetPwdValue, setResetPwdValue] = useState("");

  // Feedback banner
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadUsers = () => {
    setUsers(getStoredUsers());
    setCurrentUser(getCurrentLocalUser());
  };

  useEffect(() => {
    loadUsers();
    window.addEventListener("super_electronic_users_changed", loadUsers);
    window.addEventListener("super_electronic_user_changed", loadUsers);
    return () => {
      window.removeEventListener("super_electronic_users_changed", loadUsers);
      window.removeEventListener("super_electronic_user_changed", loadUsers);
    };
  }, []);

  const showNotice = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4500);
  };

  const handleChangeMyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (currentPwd !== currentUser.password) {
      showNotice("error", "Mojooda (Current) password galat hai.");
      return;
    }
    if (newPwd.length < 4) {
      showNotice("error", "Naya password kam az kam 4 characters ka hona chahiye.");
      return;
    }
    if (newPwd !== confirmPwd) {
      showNotice("error", "Naya password aur Confirm password match nahi kar rahe.");
      return;
    }
    const res = updateUserPassword(currentUser.id, newPwd);
    if (res.success) {
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
      showNotice("success", `${currentUser.fullName} ka password kamyabi se change ho gaya!`);
    } else {
      showNotice("error", res.error || "Password update failed.");
    }
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createUserAccount({
      fullName: newName,
      email: newEmail,
      password: newUserPwd,
      role: newRole,
    });
    if (res.success && res.user) {
      setNewName("");
      setNewEmail("");
      setNewUserPwd("");
      setNewRole("employee");
      showNotice(
        "success",
        `Nayi ID '${res.user.fullName}' (${getRoleLabel(res.user.role)}) ban gayi hai!`
      );
    } else {
      showNotice("error", res.error || "ID create karne mein masla aaya.");
    }
  };

  const handleResetUserPassword = (userId: string) => {
    const res = updateUserPassword(userId, resetPwdValue);
    if (res.success) {
      setResetUserId(null);
      setResetPwdValue("");
      showNotice("success", "Selected ID ka password update ho gaya!");
    } else {
      showNotice("error", res.error || "Password reset failed.");
    }
  };

  const handleDeleteUser = (user: UserAccount) => {
    if (confirm(`Kya aap '${user.fullName}' (${user.email}) ko delete karna chahte hain?`)) {
      const res = deleteUserAccount(user.id);
      if (res.success) {
        showNotice("success", `ID '${user.fullName}' delete kar di gayi.`);
      } else {
        showNotice("error", res.error || "Delete failed.");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Top Grid: Change Password & Create New ID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Change My Password */}
        <form
          onSubmit={handleChangeMyPassword}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">Change Password</h3>
                <p className="text-[11px] text-gray-500">
                  Active ID:{" "}
                  <strong className="text-blue-700">
                    {currentUser?.fullName} ({currentUser ? getRoleLabel(currentUser.role) : ""})
                  </strong>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              className="text-xs text-gray-500 hover:text-gray-800 flex items-center gap-1"
            >
              {showPwd ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPwd ? "Hide" : "Show"}
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-gray-700 block mb-1">
                Current Password (Purana Password)
              </label>
              <input
                type={showPwd ? "text" : "password"}
                required
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                placeholder="Enter current password"
                className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  New Password (Naya Password)
                </label>
                <input
                  type={showPwd ? "text" : "password"}
                  required
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  placeholder="Min 4 characters"
                  className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showPwd ? "text" : "password"}
                  required
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors shadow-sm"
          >
            Update My Password
          </button>
        </form>

        {/* Card 2: Create New ID (Super Admin / Admin / Employee) */}
        <form
          onSubmit={handleCreateUser}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs space-y-4"
        >
          <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Create New ID (Super Admin / Admin / Employee)
              </h3>
              <p className="text-[11px] text-gray-500">
                Har staff member ke liye alag login ID aur role banayein
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Ali Cashier"
                  className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                />
              </div>
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Role (Ohda)</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                >
                  <option value="super_admin">Super Admin (Full Control)</option>
                  <option value="admin">Admin (Manager)</option>
                  <option value="employee">Employee (Cashier / Tech)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Email / Login ID
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="e.g. ali@superelectronic.pk"
                  className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                />
              </div>
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Password</label>
                <input
                  type="text"
                  required
                  value={newUserPwd}
                  onChange={(e) => setNewUserPwd(e.target.value)}
                  placeholder="Min 4 characters"
                  className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-gray-900 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors shadow-sm"
          >
            + Create User ID
          </button>
        </form>
      </div>

      {/* Staff Accounts List */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">
              All Staff IDs &amp; Roles ({users.length})
            </h3>
          </div>
          <span className="text-[11px] text-gray-400">
            Click &quot;Switch ID&quot; to test any role immediately
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-gray-500 uppercase text-[10px] font-bold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Name &amp; Login ID</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => {
                const isCurrent = currentUser?.id === u.id;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-bold text-gray-900 flex items-center gap-2">
                        {u.fullName}
                        {isCurrent && (
                          <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                            Active Now
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-gray-500 font-mono">{u.email}</div>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          u.role === "super_admin"
                            ? "bg-purple-100 text-purple-800 border border-purple-200"
                            : u.role === "admin"
                            ? "bg-blue-100 text-blue-800 border border-blue-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {u.role === "super_admin" ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : u.role === "admin" ? (
                          <Shield className="w-3 h-3" />
                        ) : (
                          <User className="w-3 h-3" />
                        )}
                        {getRoleLabel(u.role)}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u.id)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-colors ${
                          u.isActive
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            : "bg-rose-100 text-rose-700 hover:bg-rose-200"
                        }`}
                      >
                        {u.isActive ? "Active" : "Disabled"}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {resetUserId === u.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={resetPwdValue}
                              onChange={(e) => setResetPwdValue(e.target.value)}
                              placeholder="New password"
                              className="w-28 bg-white border border-gray-300 rounded-lg px-2 py-1 text-xs font-mono"
                            />
                            <button
                              type="button"
                              onClick={() => handleResetUserPassword(u.id)}
                              className="bg-blue-600 text-white px-2.5 py-1 rounded-lg font-bold"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setResetUserId(null);
                                setResetPwdValue("");
                              }}
                              className="text-gray-500 px-1.5 py-1"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setResetUserId(u.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
                            >
                              <KeyRound className="w-3 h-3" />
                              Reset Pwd
                            </button>

                            {!isCurrent && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCurrentLocalUser(u);
                                  showNotice("success", `Switched active ID to ${u.fullName}`);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold"
                              >
                                <RefreshCw className="w-3 h-3" />
                                Switch ID
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              title="Delete ID"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
