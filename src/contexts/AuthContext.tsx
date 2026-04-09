import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User as SupabaseUser, Session } from '@supabase/supabase-js';
import { findSpecializationLabel } from '@/lib/specializations';

export type UserRole = 'patient' | 'doctor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  age?: number;
  gender?: string;
  medicalConditions?: string;
  specialization?: string;
  hospital?: string;
  hospitals?: string[];
  experience?: string;
  medicalLicenseUrl?: string;
  approved?: boolean;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (userData: Partial<User> & { password: string }) => Promise<{ success: boolean; message: string; userId?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  allUsers: User[];
  approveDoctor: (doctorId: string) => Promise<void>;
  refreshUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

function normalizeRole(role: unknown): UserRole {
  return role === 'doctor' || role === 'admin' ? role : 'patient';
}

function buildFallbackUser(authUser: SupabaseUser): User {
  const role = normalizeRole(authUser.user_metadata?.role);
  return {
    id: authUser.id,
    name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User',
    email: authUser.email || '',
    role,
    approved: role === 'doctor' ? false : true,
  };
}

function parseHospitals(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw as string[];
  if (typeof raw === 'string') {
    try { const parsed = JSON.parse(raw); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
  }
  return [];
}

function profileToUser(profile: any, role: UserRole, fallback: User): User {
  return {
    id: profile.user_id,
    name: profile.name || fallback.name,
    email: profile.email || fallback.email,
    role,
    phone: profile.phone || undefined,
    age: profile.age || undefined,
    gender: profile.gender || undefined,
    medicalConditions: profile.medical_conditions || undefined,
    specialization: findSpecializationLabel(profile.specialization) || undefined,
    hospital: profile.hospital || undefined,
    hospitals: parseHospitals(profile.hospitals),
    experience: profile.experience || undefined,
    medicalLicenseUrl: profile.medical_license_url || undefined,
    approved: profile.approved ?? fallback.approved,
  };
}

async function fetchUserProfile(userId: string, authUser: SupabaseUser): Promise<User> {
  const fallbackUser = buildFallbackUser(authUser);
  const [profileResult, roleResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('user_roles').select('role').eq('user_id', userId).maybeSingle(),
  ]);
  if (profileResult.error) throw profileResult.error;
  if (roleResult.error) throw roleResult.error;
  const role = normalizeRole(roleResult.data?.role ?? fallbackUser.role);
  if (!profileResult.data) return { ...fallbackUser, role };
  return profileToUser(profileResult.data, role, fallbackUser);
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    let mounted = true;
    let activeRequestId = 0;

    const syncSessionUser = async (nextSession: Session | null) => {
      const requestId = ++activeRequestId;
      if (!mounted) return;
      setSession(nextSession);
      if (!nextSession?.user) {
        setUser(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const profile = await fetchUserProfile(nextSession.user.id, nextSession.user);
        if (!mounted || requestId !== activeRequestId) return;
        setUser(profile);
      } catch {
        if (!mounted || requestId !== activeRequestId) return;
        setUser(buildFallbackUser(nextSession.user));
      } finally {
        if (mounted && requestId === activeRequestId) setLoading(false);
      }
    };

    const timeout = setTimeout(() => { if (mounted) setLoading(false); }, 5000);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      if (!nextSession?.user) {
        activeRequestId += 1;
        setSession(null);
        setUser(null);
        setLoading(false);
        return;
      }
      window.setTimeout(() => { void syncSessionUser(nextSession); }, 0);
    });

    void supabase.auth.getSession()
      .then(({ data }) => syncSessionUser(data.session))
      .catch(() => { if (mounted) { setSession(null); setUser(null); setLoading(false); } });

    return () => { mounted = false; clearTimeout(timeout); subscription.unsubscribe(); };
  }, []);

  const refreshUsers = async () => {
    const [{ data: profiles }, { data: roles }] = await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('user_roles').select('*'),
    ]);
    if (profiles && roles) {
      const users: User[] = profiles.map((p) => {
        const roleEntry = roles.find((r) => r.user_id === p.user_id);
        return {
          id: p.user_id,
          name: p.name,
          email: p.email,
          role: (roleEntry?.role as UserRole) || 'patient',
          phone: p.phone || undefined,
          age: p.age || undefined,
          gender: p.gender || undefined,
          medicalConditions: p.medical_conditions || undefined,
          specialization: findSpecializationLabel(p.specialization) || undefined,
          hospital: p.hospital || undefined,
          hospitals: parseHospitals(p.hospitals),
          experience: p.experience || undefined,
          medicalLicenseUrl: p.medical_license_url || undefined,
          approved: p.approved ?? false,
        };
      });
      setAllUsers(users);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setLoading(false); return false; }
    return true;
  };

  const signup = async (userData: Partial<User> & { password: string }): Promise<{ success: boolean; message: string; userId?: string }> => {
    const { data, error } = await supabase.auth.signUp({
      email: userData.email || '',
      password: userData.password,
      options: {
        data: { name: userData.name || '', role: userData.role || 'patient' },
      },
    });
    if (error) return { success: false, message: error.message };
    if (!data.user) return { success: false, message: 'Signup failed' };

    const profileUpdate: Record<string, unknown> = {};
    if (userData.phone) profileUpdate.phone = userData.phone;
    if (userData.age) profileUpdate.age = Number(userData.age);
    if (userData.gender) profileUpdate.gender = userData.gender;
    if (userData.medicalConditions) profileUpdate.medical_conditions = userData.medicalConditions;
    if (userData.specialization) profileUpdate.specialization = findSpecializationLabel(userData.specialization);
    if (userData.experience) profileUpdate.experience = userData.experience;
    if (userData.hospitals) profileUpdate.hospitals = JSON.stringify(userData.hospitals);
    if (userData.role === 'doctor') profileUpdate.approved = false;
    if (userData.role === 'patient') profileUpdate.approved = true;

    if (Object.keys(profileUpdate).length > 0) {
      await supabase.from('profiles').update(profileUpdate).eq('user_id', data.user.id);
    }

    // Sign out doctors immediately so they can't access app until approved
    if (userData.role === 'doctor') {
      await supabase.auth.signOut();
    }

    return {
      success: true,
      userId: data.user.id,
      message: userData.role === 'doctor'
        ? 'Registration submitted! Awaiting admin approval.'
        : 'Welcome to MediNet!',
    };
  };

  const logout = async () => {
    setUser(null);
    setSession(null);
    setLoading(false);
    await supabase.auth.signOut();
  };

  const updateProfile = async (data: Partial<User>) => {
    if (!user) return;
    const update: Record<string, unknown> = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.email !== undefined) update.email = data.email;
    if (data.phone !== undefined) update.phone = data.phone;
    if (data.age !== undefined) update.age = data.age;
    if (data.gender !== undefined) update.gender = data.gender;
    if (data.medicalConditions !== undefined) update.medical_conditions = data.medicalConditions;
    if (data.specialization !== undefined) update.specialization = findSpecializationLabel(data.specialization);
    if (data.hospital !== undefined) update.hospital = data.hospital;
    if (data.experience !== undefined) update.experience = data.experience;

    await supabase.from('profiles').update(update).eq('user_id', user.id);
    const updated = { ...user, ...data };
    setUser(updated);
  };

  const approveDoctor = async (doctorId: string) => {
    await supabase.from('profiles').update({ approved: true }).eq('user_id', doctorId);
    await refreshUsers();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, login, signup, logout, updateProfile, allUsers, approveDoctor, refreshUsers }}>
      {children}
    </AuthContext.Provider>
  );
};
