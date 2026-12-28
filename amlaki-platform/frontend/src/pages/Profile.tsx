import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { Link } from "react-router";

import { Switch } from "@/components/ui/switch";
import { useAuth, useTheme } from "@/stores/session";
import { profileQuery } from "@/services/queries";
import { changePassword, updateProfile } from "@/services/api";
import type { Profile as Person, Details } from "@/services/types";
import { Field, Issue, Skeleton, Submit, Empty } from "@/components/ui/shared";

import { emailRules, nameRules, passwordRules } from "@/lib/validation";

function Personal({ person }: { person: Person }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Pick<Details, "name" | "email" | "phone">>({
    defaultValues: {
      name: person.name,
      email: person.email,
      phone: person.phone,
    },
  });
  const cache = useQueryClient();
  const save = useMutation({
    mutationFn: (v: Partial<Details>) => updateProfile(person.id, v),
    onSuccess: (updated) => {
      cache.setQueryData(profileQuery(person.id).queryKey, updated);
      cache.invalidateQueries({ queryKey: ["demo"] });
    },
  });
  return (
    <form
      noValidate
      className="border-t pt-6 space-y-4"
      onChange={() => save.reset()}
      onSubmit={handleSubmit((v) => save.mutate(v))}
    >
      <div className="flex justify-between gap-2 items-center">
        <h2 className="text-lg">Personal details</h2>
        <span className="text-xs capitalize rounded-md bg-muted px-2 py-1">
          {person.role}
        </span>
      </div>
      <div
        className="size-14 bg-muted text-primary rounded-full grid place-items-center text-2xl font-bold"
        aria-label="Profile initial"
      >
        {person.email[0].toUpperCase()}
      </div>
      <Field
        label="Full name"
        autoComplete="name"
        {...register("name", nameRules)}
        error={errors.name?.message}
      />
      <div className="grid sm:grid-cols-2 gap-4">
        <Field
          label="Email address"
          type="email"
          autoComplete="email"
          {...register("email", emailRules)}
          error={errors.email?.message}
        />
        <Field
          label="Phone (optional)"
          type="tel"
          autoComplete="tel"
          placeholder="+962"
          {...register("phone", {
            validate: (v) =>
              !v ||
              (/^\+?[\d ()-]+$/.test(v) &&
                /^\d{7,15}$/.test(v.replace(/\D/g, ""))) ||
              "Enter a valid phone number.",
          })}
          error={errors.phone?.message}
        />
      </div>
      <Issue error={save.error} />
      {save.isSuccess && (
        <p role="status" className="text-primary">
          Profile saved.
        </p>
      )}
      <div className="sm:w-fit">
        <Submit busy={save.isPending}>Save changes</Submit>
      </div>
    </form>
  );
}
function Password({ id }: { id: string }) {
  const {
    handleSubmit,
    register,
    reset,
    getValues,
    formState: { errors },
  } = useForm<{ current: string; password: string; confirm: string }>();
  const cache = useQueryClient();
  const update = useMutation({
    mutationFn: (v: { current: string; password: string }) =>
      changePassword(id, v.current, v.password),
    onSuccess: () => {
      reset();
      cache.invalidateQueries({ queryKey: ["demo"] });
    },
  });
  return (
    <form
      noValidate
      className="border-t pt-6 space-y-4"
      onChange={() => update.reset()}
      onSubmit={handleSubmit((v) => update.mutate(v))}
    >
      <h2 className="text-lg">Change password</h2>
      <Field
        type="password"
        label="Current password"
        autoComplete="current-password"
        {...register("current", { required: "Enter your current password." })}
        error={errors.current?.message}
      />
      <div className="grid sm:grid-cols-2 gap-4">
        <Field
          type="password"
          label="New password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          {...register("password", {
            ...passwordRules,
            validate: {
              valid: passwordRules.validate,
              different: (v) =>
                v !== getValues("current") || "Choose a different password.",
            },
          })}
          error={errors.password?.message}
        />
        <Field
          type="password"
          label="Confirm new password"
          autoComplete="new-password"
          {...register("confirm", {
            required: "Confirm your new password.",
            validate: (v) =>
              v === getValues("password") || "Passwords do not match.",
          })}
          error={errors.confirm?.message}
        />
      </div>
      <Issue error={update.error} />
      {update.isSuccess && (
        <p role="status" className="text-primary">
          Password changed.
        </p>
      )}
      <div className="sm:w-fit">
        <Submit busy={update.isPending}>Change password</Submit>
      </div>
    </form>
  );
}
function Preference({
  label,
  checked,
  toggle,
  busy,
}: {
  label: string;
  checked: boolean;
  toggle: () => void;
  busy?: boolean;
}) {
  return (
    <label className="text-sm flex justify-between py-3 items-center gap-4 cursor-pointer">
      {label}
      <Switch
        checked={checked}
        onCheckedChange={toggle}
        disabled={busy}
        aria-label={label}
      />
    </label>
  );
}
export default function Profile() {
  const id = useAuth((s) => s.session!.id),
    theme = useTheme(),
    cache = useQueryClient();
  const query = useQuery(profileQuery(id));
  const pref = useMutation({
    mutationFn: (updates: boolean) => updateProfile(id, { updates }),
    onSuccess: (data) => cache.setQueryData(profileQuery(id).queryKey, data),
  });
  if (query.isPending) return <Skeleton className="panel" />;
  if (query.isError) return <Issue error={query.error} retry={query.refetch} />;
  const person = query.data;
  if (!person) return <Empty>Profile unavailable.</Empty>;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Profile & settings</h1>
      <Personal person={person} />
      <section className="border-t pt-6">
        <h2 className="text-lg mb-2">Preferences</h2>
        <Preference
          label="Dark mode"
          checked={theme.theme === "dark"}
          toggle={theme.toggle}
        />
        <Preference
          label="Email updates (demo)"
          checked={person.updates}
          toggle={() => pref.mutate(!person.updates)}
          busy={pref.isPending}
        />
        <Issue error={pref.error} />
      </section>
      <Password id={id} />
      <details className="sub border-t pt-5">
        <summary>Local demo tools</summary>
        <div className="flex gap-6 py-3">
          <Link to="/404" className="text-link">
            Preview 404
          </Link>
          <Link to="/500" className="text-link">
            Preview 500
          </Link>
        </div>
      </details>
    </div>
  );
}
