"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FormNotice, Input, PasswordInput, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { auth } from "@/lib/auth/firebase";
import { db } from "@/lib/auth/firebase";
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile, type User } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { FirebaseError } from "firebase/app";
import { EMAIL_PLACEHOLDER, EMAIL_POLICY_MESSAGE, isAllowedEmail } from "@/lib/auth/email-policy";
import { STUDENT_ID_ACCEPT, shrinkStudentIdPhoto, studentIdPickProblem, uploadStudentId } from "@/lib/auth/student-id";
import { COURSES, courseLabel, isCourse } from "@/lib/auth/courses";

type FormValues = {
  fullName: string;
  course: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const initialFormValues: FormValues = {
  fullName: "",
  course: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const ID_REQUIRED_MESSAGE = "Please add a photo of your CIT-U ID. An admin checks it to confirm you're a CIT-U student.";

function IdCardIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-full w-full" aria-hidden="true">
      <rect x="2.5" y="4" width="15" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7.5" cy="9" r="1.75" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4.75 13.25c.5-1.25 1.5-2 2.75-2s2.25.75 2.75 2M12 8.5h3M12 11.5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

type FieldKey = "fullName" | "course" | "email" | "password" | "confirmPassword" | "idPhoto" | "terms";
const FIELD_ORDER: FieldKey[] = ["fullName", "course", "email", "password", "confirmPassword", "idPhoto", "terms"];
const FIELD_IDS: Record<FieldKey, string> = {
  fullName: "full-name", course: "course", email: "cit-u-email", password: "register-password",
  confirmPassword: "confirm-password", idPhoto: "student-id-button", terms: "agree-terms",
};

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <span id={id} className="font-sans text-xs font-semibold text-danger">{message}</span>;
}

export function RegisterForm() {
  const router = useRouter();
  const [formValues, setFormValues] = useState(initialFormValues);
  const [hasAgreedToTerms, setHasAgreedToTerms] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idPhoto, setIdPhoto] = useState<File | null>(null);
  const [idUploadFailed, setIdUploadFailed] = useState(false);
  const idInputRef = useRef<HTMLInputElement>(null);
  // Set once the account exists, so a failed ID upload can be retried without signing up again.
  const createdUserRef = useRef<User | null>(null);

  const updateField = (field: keyof FormValues, value: string) => {
    setFormValues((current) => ({ ...current, [field]: value }));
    setFormMessage("");
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleIdSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    const problem = studentIdPickProblem(file);
    if (problem) {
      setFormMessage(problem);
      event.target.value = "";
      return;
    }

    setIdPhoto(file);
    setFieldErrors((current) => ({ ...current, idPhoto: undefined }));
    setFormMessage("");
  };

  // Shrinks and uploads the ID photo, then moves on to the "check your email" page.
  const sendIdAndContinue = async (user: User, photo: File) => {
    try {
      await uploadStudentId(await user.getIdToken(), await shrinkStudentIdPhoto(photo));
    } catch (error) {
      const reason = error instanceof Error && error.message ? `${error.message} ` : "";
      setIdUploadFailed(true);
      setFormMessage(`Your account was created, but your ID photo didn't upload. ${reason}Press "Upload ID & Continue" to try again.`);
      return;
    }
    router.replace(`/verify-email?email=${encodeURIComponent(user.email ?? "")}`);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormMessage("");

    // The account already exists (an earlier ID upload failed), so only retry the ID photo.
    const createdUser = createdUserRef.current;
    if (createdUser) {
      if (!idPhoto) {
        setFormMessage(ID_REQUIRED_MESSAGE);
        return;
      }
      setIsSubmitting(true);
      try {
        await sendIdAndContinue(createdUser, idPhoto);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Check every field at once so the student fixes everything in one pass.
    const normalizedEmail = formValues.email.trim().toLowerCase();
    const problems: Partial<Record<FieldKey, string>> = {};
    if (!formValues.fullName.trim()) problems.fullName = "Enter your full name.";
    if (!isCourse(formValues.course)) problems.course = "Choose your course.";
    if (!normalizedEmail) problems.email = "Enter your CIT-U email.";
    else if (!isAllowedEmail(normalizedEmail)) problems.email = EMAIL_POLICY_MESSAGE;
    if (formValues.password.length < 8) problems.password = "Use at least 8 characters.";
    if (formValues.password !== formValues.confirmPassword) problems.confirmPassword = "Your passwords do not match.";
    if (!idPhoto) problems.idPhoto = ID_REQUIRED_MESSAGE;
    if (!hasAgreedToTerms) problems.terms = "Agree to the Terms & Conditions and Privacy Policy.";
    const firstProblem = FIELD_ORDER.find((key) => problems[key]);
    if (firstProblem) {
      setFieldErrors(problems);
      const count = Object.keys(problems).length;
      setFormMessage(count === 1 ? problems[firstProblem]! : `Please fix the ${count} highlighted fields.`);
      document.getElementById(FIELD_IDS[firstProblem])?.focus();
      return;
    }
    if (!idPhoto) return;

    try {
      setIsSubmitting(true);
      const credential = await createUserWithEmailAndPassword(
        auth,
        formValues.email.trim().toLowerCase(),
        formValues.password
      );
      const { user } = credential;

      const displayName = formValues.fullName.trim();
      await updateProfile(user, { displayName });
      await setDoc(
        doc(db, "users", user.uid),
        {
          id: user.uid,
          email: normalizedEmail,
          fullName: displayName,
          course: formValues.course,
          isVerified: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await sendEmailVerification(user);

      try {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 8000);
        await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            idToken: await user.getIdToken(),
            fullName: displayName,
            course: formValues.course,
            email: normalizedEmail,
          }),
        });
        window.clearTimeout(timeoutId);
      } catch (error) {
        console.error("Server profile sync failed during registration:", error);
      }

      createdUserRef.current = user;
      await sendIdAndContinue(user, idPhoto);
    } catch (error) {
      const code = error instanceof FirebaseError ? error.code : "";
      const message =
        code === "auth/email-already-in-use"
          ? "An account already exists for this email. Try logging in."
          : code === "auth/weak-password"
            ? "Choose a stronger password with at least 8 characters."
            : code === "auth/operation-not-allowed"
              ? "Email/password registration is not enabled in Firebase Authentication."
              : code === "auth/too-many-requests"
                ? "Firebase temporarily blocked requests. Please wait and try again."
                : code === "auth/network-request-failed"
                  ? "Could not contact Firebase. Check your internet connection and try again."
                  : "Something went wrong. Please try again.";
      setFormMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className="flex w-full min-w-0 justify-center bg-cream p-4 [scrollbar-width:thin] sm:p-8 lg:overflow-y-auto lg:p-10"
      aria-labelledby="registration-heading"
    >
      <div className="my-auto flex w-full max-w-[440px] flex-col gap-4">
        <header className="flex flex-col gap-1.5">
          <h1
            id="registration-heading"
            className="max-w-full font-display text-h3 font-extrabold leading-[1.1] text-maroon-ink sm:text-h2"
          >
            Create Your QuestGo Account
          </h1>
          <p className="font-sans text-sm text-muted sm:text-md">
            Join the CIT-U student community.
          </p>
        </header>

        <form
          className="flex flex-col gap-4 rounded-card border-[1.5px] border-edge bg-card p-5 shadow-pin-sm sm:p-6"
          onSubmit={handleSubmit}
          noValidate
          aria-describedby={formMessage ? "registration-status" : undefined}
        >
          <div className="flex flex-col gap-3">
            <Input
              id="full-name"
              label="Full Name"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="Dave Alinson"
              value={formValues.fullName}
              onChange={(event) => updateField("fullName", event.target.value)}
              error={fieldErrors.fullName}
            />

            <Select
              id="course"
              label="Course"
              name="course"
              value={formValues.course}
              onChange={(event) => updateField("course", event.target.value)}
              error={fieldErrors.course}
            >
              <option value="" disabled>
                Select your course
              </option>
              {COURSES.map((course) => (
                <option key={course} value={course} className="text-dark">
                  {courseLabel(course)}
                </option>
              ))}
            </Select>

            <Input
              id="cit-u-email"
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder={EMAIL_PLACEHOLDER}
              value={formValues.email}
              onChange={(event) => updateField("email", event.target.value)}
              error={fieldErrors.email}
            />

            <PasswordInput
              id="register-password"
              label="Password"
              name="password"
              autoComplete="new-password"
              placeholder="Enter at least 8 characters"
              minLength={8}
              value={formValues.password}
              onChange={(event) => updateField("password", event.target.value)}
              error={fieldErrors.password}
            />
            <PasswordInput
              id="confirm-password"
              label="Confirm Password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Type the same password"
              minLength={8}
              value={formValues.confirmPassword}
              onChange={(event) => updateField("confirmPassword", event.target.value)}
              error={fieldErrors.confirmPassword}
            />

            <div className="flex flex-col gap-1.5">
              <span className="font-sans text-sm font-semibold text-dark">
                CIT-U ID Photo <span className="text-maroon-ink">*</span>
              </span>
              <input
                ref={idInputRef}
                id="student-id-photo"
                name="studentIdPhoto"
                type="file"
                accept={STUDENT_ID_ACCEPT}
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={handleIdSelection}
              />
              <button
                type="button"
                onClick={() => idInputRef.current?.click()}
                className={`flex min-h-[52px] items-center gap-3 rounded-control border-[1.5px] border-dashed p-2.5 text-left text-maroon-ink transition-colors hover:border-maroon hover:bg-cream active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-maroon ${idPhoto ? "border-maroon bg-cream" : fieldErrors.idPhoto ? "border-danger/60 bg-danger-bg" : "border-maroon/30 bg-cream"}`}
                aria-label="Upload a photo of your CIT-U ID (required)"
                aria-describedby={fieldErrors.idPhoto ? "student-id-help idPhoto-error" : "student-id-help"}
                id="student-id-button"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card">
                  <span className="h-5 w-5">
                    <IdCardIcon />
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-sans text-ui font-semibold">
                    {idPhoto ? idPhoto.name : "Click to upload your CIT-U ID"}
                  </span>
                  <span className="block font-sans text-xs font-normal text-muted">
                    Front side, JPG or PNG. Your name and photo must be clear.
                  </span>
                </span>
              </button>
              <p id="student-id-help" className="font-sans text-xs leading-4 text-muted">
                An admin checks your ID to confirm you&apos;re a CIT-U student. Only QuestGo admins can see it.
              </p>
              <FieldError id="idPhoto-error" message={fieldErrors.idPhoto} />
            </div>
          </div>

          <label className={`flex min-h-11 items-start gap-2 font-sans text-ui cursor-pointer ${fieldErrors.terms ? "text-maroon-ink" : "text-muted"}`}>
            <input
              type="checkbox"
              checked={hasAgreedToTerms}
              onChange={(event) => {
                setHasAgreedToTerms(event.target.checked);
                setFormMessage("");
                setFieldErrors((current) => ({ ...current, terms: undefined }));
              }}
              id="agree-terms"
              aria-invalid={Boolean(fieldErrors.terms) || undefined}
              className="mt-0.5 h-5 w-5 shrink-0 accent-maroon cursor-pointer"
            />
            <span>
              I agree to the{" "}
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-maroon-ink underline-offset-2 hover:underline"
              >
                Terms &amp; Conditions
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-maroon-ink underline-offset-2 hover:underline"
              >
                Privacy Policy
              </a>
            </span>
          </label>

          {formMessage ? (
            <FormNotice id="registration-status">{formMessage}</FormNotice>
          ) : null}

          <Button type="submit" disabled={isSubmitting} className="h-12 w-full">
            {isSubmitting
              ? idUploadFailed ? "Uploading ID…" : "Creating account…"
              : idUploadFailed ? "Upload ID & continue" : "Create account"}
          </Button>
          <p className="text-center font-sans text-sm text-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-maroon-ink hover:underline">
              Log In
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
