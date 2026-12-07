"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { useAuth } from "@/hooks/useAuth";
import { useIdStatus } from "@/hooks/useIdStatus";
import { useMinimumLoading } from "@/hooks/useMinimumLoading";
import { auth, db } from "@/lib/auth/firebase";
import { endSession } from "@/lib/auth/logout";
import { getProfileName } from "@/lib/auth/profile-name";
import { updateMyProfile } from "@/lib/quests/client";
import { getProfileQuestStats } from "@/lib/db/quests";
import type { User as UserProfile } from "@/types/user";
import { ProfileSkeleton } from "@/components/skeletons/PageSkeletons";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ErrorCard } from "@/components/ui/ErrorCard";
import { useToast } from "@/components/providers/FeedbackProvider";
import { ProfileHero } from "@/components/profile/ProfileHero";
import { ProfileStats } from "@/components/profile/ProfileStats";
import { ProfileMenu } from "@/components/profile/ProfileMenu";
import { EditProfileDialog } from "@/components/profile/EditProfileDialog";

export default function ProfilePage() {
  const router = useRouter();
  const toast = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();
  const { status: idStatus, approved: idApproved } = useIdStatus();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState({ completed: 0, posted: 0, earnings: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    const authenticatedUser = user;
    let active = true;

    async function loadProfile() {
      try {
        setIsLoading(true);
        setLoadError("");
        const [profileSnapshot, questStats] = await Promise.all([
          getDoc(doc(db, "users", authenticatedUser.uid)),
          getProfileQuestStats(authenticatedUser.uid),
        ]);
        if (!active) return;
        const saved = profileSnapshot.exists() ? (profileSnapshot.data() as Partial<UserProfile>) : {};
        setProfile({
          id: authenticatedUser.uid,
          email: saved.email ?? authenticatedUser.email ?? "",
          fullName: getProfileName(authenticatedUser.displayName, saved.fullName),
          isVerified: authenticatedUser.emailVerified,
          profilePhotoUrl: saved.profilePhotoUrl ?? authenticatedUser.photoURL,
          course: saved.course,
          averageRating: saved.averageRating,
          ratingCount: saved.ratingCount,
          runnerAverageRating: saved.runnerAverageRating,
          runnerRatingCount: saved.runnerRatingCount,
          requesterAverageRating: saved.requesterAverageRating,
          requesterRatingCount: saved.requesterRatingCount,
        });
        setStats(questStats);
      } catch (error) {
        console.error("Profile data loading failed:", error);
        if (active) setLoadError("Could not load your profile data. Please try again.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadProfile();
    return () => { active = false; };
  }, [isAuthLoading, router, user]);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setSignOutError("");
    try {
      await endSession(() => auth.signOut());
      // A full navigation also discards cached authenticated route content.
      window.location.replace("/");
    } catch {
      setSignOutError("Could not finish signing out. Please try again.");
      setIsSigningOut(false);
    }
  }

  // One server call updates both the Auth name and the Firestore profile. Errors go back to the dialog.
  async function handleSave(fullName: string, course: string) {
    if (!user) return;
    const saved = await updateMyProfile(fullName, course);
    await user.reload();
    setProfile((current) => current ? { ...current, fullName: saved.fullName, course: saved.course } : current);
    setEditOpen(false);
    toast("Profile saved.");
  }

  const showSkeleton = useMinimumLoading(isAuthLoading || isLoading) && !loadError;
  if (showSkeleton) return <ProfileSkeleton />;
  if (!user || !profile) return <ErrorCard message={loadError || "Profile data is unavailable."} />;

  return (
    <div className="min-h-full bg-transparent">
      <div className="page-container py-6 sm:py-10 lg:py-12">
        <ScrollReveal>
          <ProfileHero
            name={profile.fullName}
            course={profile.course || "CIT-U Student"}
            rating={profile.averageRating ?? undefined}
            ratingCount={profile.ratingCount ?? undefined}
            asRunner={{ average: profile.runnerAverageRating, count: profile.runnerRatingCount }}
            asRequester={{ average: profile.requesterAverageRating, count: profile.requesterRatingCount }}
            photo={profile.profilePhotoUrl || user.photoURL}
            verified={idApproved}
            onEdit={() => setEditOpen(true)}
          />
        </ScrollReveal>

        <ProfileStats {...stats} />

        <ScrollReveal delayMs={120}>
          <ProfileMenu idStatus={idStatus} signingOut={isSigningOut} signOutError={signOutError} onSignOut={handleSignOut} />
        </ScrollReveal>

        <p className="mt-6 text-center text-xs font-medium text-muted">QuestGo v1.0 · CIT-U Campus</p>
      </div>

      {editOpen && (
        <EditProfileDialog name={profile.fullName} course={profile.course || ""} onSave={handleSave} onClose={() => setEditOpen(false)} />
      )}
    </div>
  );
}
