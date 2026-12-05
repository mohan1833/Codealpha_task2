import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

export function normalizeRole(rawRole) {
    if (!rawRole) return "RESIDENT";
    const str = String(rawRole).toUpperCase().trim();
    if (str.includes("SUPER") || str === "ROLE_SUPER_ADMIN" || str === "SUPER_ADMIN") return "SUPER_ADMIN";
    if (str.includes("COMMUNITY") || str === "ROLE_COMMUNITY_ADMIN" || str === "COMMUNITY_ADMIN") return "COMMUNITY_ADMIN";
    if (str.includes("RESIDENT") || str === "ROLE_RESIDENT" || str === "RESIDENT") return "RESIDENT";
    return "RESIDENT";
}

export function getUserRole(userObj) {
    if (!userObj) return null;
    const rawRole = userObj.role || userObj.userRole || userObj.roles || userObj.authority;
    return normalizeRole(rawRole);
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem("wm_user");
        if (!saved) return null;
        try {
            const parsed = JSON.parse(saved);
            if (parsed && parsed.role) {
                parsed.role = normalizeRole(parsed.role);
            }
            return parsed;
        } catch {
            return null;
        }
    });

    useEffect(() => {
        if (user) {
            localStorage.setItem("wm_user", JSON.stringify(user));
        } else {
            localStorage.removeItem("wm_user");
        }
    }, [user]);

    const login = (userData) => {
        if (userData && userData.role) {
            userData.role = normalizeRole(userData.role);
        }
        setUser(userData);
    };

    const updateUser = (updatedData) => {
        setUser((prev) => {
            const merged = { ...prev, ...updatedData };
            if (merged.role) {
                merged.role = normalizeRole(merged.role);
            }
            return merged;
        });
    };

    const logout = () => {
        localStorage.removeItem("wm_user");
        setUser(null);
    };

    const isLoggedIn = () => {
        return !!user?.token;
    };

    const getToken = () => {
        return user?.token;
    };

    const currentRole = getUserRole(user);

    return (
        <AuthContext.Provider
            value={{
                user,
                userRole: currentRole,
                getUserRole: () => currentRole,
                login,
                updateUser,
                logout,
                isLoggedIn,
                getToken
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}