import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CheckCircle2, MailCheck } from "lucide-react";
import { Field, Issue, Skeleton, Submit } from "@/components/ui/shared";
import { Button } from "@/components/ui/button";
import {
  getDemo,
  login,
  signup,
  requestReset,
  finishReset,
} from "@/services/api";
import { emailRules, nameRules, passwordRules } from "@/lib/validation";
import { useAuth } from "@/stores/session";

interface Inputs {
  name: string;
  email: string;
  password: string;
  confirm: string;
  remember: boolean;
}
const content = {
  login: ["Welcome back", "Log in to your AMLAKI account.", "Log in"],
  signup: [
    "Create your account",
    "Set up your property owner workspace.",
    "Sign up",
  ],
  forgot: [
    "Forgot password?",
    "Enter your account email to request a reset link.",
    "Request reset link",
  ],
  reset: [
    "Set a new password",
    "Choose a new password for this account.",
    "Reset password",
  ],
};
export default function Auth({
  mode,
}: {
  mode: "login" | "signup" | "forgot";
}) {
  const [step, setStep] = useState<"forgot" | "link" | "reset" | "done">(
    "forgot",
  );
  const stage = mode === "forgot" ? step : mode;
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
    setValue,
  } = useForm<Inputs>();
  const navigate = useNavigate(),
    location = useLocation();
  const auth = useAuth();
  const [role, setRole] = useState<"owner" | "tenant" | "admin">("owner");
  const sample = useQuery({
    queryKey: ["demo", role],
    queryFn: () => getDemo(role),
    enabled: mode === "login",
    staleTime: 0,
  });
  const submit = useMutation({
    mutationFn: async (values: Inputs) => {
      if (stage === "forgot") {
        await requestReset(values.email);
        setStep("link");
      } else if (stage === "reset") {
        await finishReset(values.password);
        auth.signOut();
        reset();
        setStep("done");
      } else {
        const session =
          stage === "signup" ? await signup(values) : await login(values);
        auth.signIn(session, !!values.remember);
        navigate(
          location.state?.from?.startsWith("/app/")
            ? location.state.from
            : "/app/" + session.role,
          { replace: true },
        );
      }
    },
  });
  if (stage === "done" || stage === "link")
    return (
      <div className="space-y-5" role="status">
        {stage === "done" ? (
          <CheckCircle2 className="text-primary size-8" />
        ) : (
          <MailCheck className="text-primary size-8" />
        )}
        <h1 className="text-3xl">
          {stage === "done" ? "Password updated" : "Reset link ready"}
        </h1>
        {stage === "done" ? (
          <>
            <p>Log in with your new password.</p>
            <Button asChild className="w-full">
              <Link to="/login">Back to login</Link>
            </Button>
          </>
        ) : (
          <>
            <p className="sub break-words">
              Demo link for {getValues("email")}. No email was sent. This link
              expires in 15 minutes.
            </p>
            <Button
              className="w-full"
              onClick={() => {
                reset();
                setStep("reset");
              }}
            >
              Open reset link
            </Button>
            <button onClick={() => setStep("forgot")} className="text-link">
              Use another email
            </button>
          </>
        )}
      </div>
    );
  const [title, subtitle, cta] = content[stage];
  return (
    <>
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-2 sub">{subtitle}</p>
      <form
        className="space-y-4 mt-6"
        noValidate
        onSubmit={handleSubmit((v) => submit.mutate(v))}
      >
        {stage === "signup" && (
          <Field
            label="Full name"
            autoComplete="name"
            placeholder="First and last name"
            {...register("name", nameRules)}
            error={errors.name?.message}
          />
        )}
        {stage !== "reset" && (
          <Field
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email", emailRules)}
            error={errors.email?.message}
          />
        )}
        {stage !== "forgot" && (
          <Field
            label={stage === "reset" ? "New password" : "Password"}
            type="password"
            placeholder={
              stage === "login"
                ? "Enter your password"
                : "At least 8 characters"
            }
            autoComplete={
              stage === "login" ? "current-password" : "new-password"
            }
            {...register("password", passwordRules)}
            error={errors.password?.message}
          />
        )}
        {(stage === "signup" || stage === "reset") && (
          <Field
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            {...register("confirm", {
              required: "Confirm your password.",
              validate: (v) =>
                v === getValues("password") || "Passwords do not match.",
            })}
            error={errors.confirm?.message}
          />
        )}
        {stage === "login" && (
          <div className="flex flex-wrap gap-2 justify-between items-center text-sm">
            <label className="flex items-center gap-2 cursor-pointer min-h-10">
              <input
                type="checkbox"
                className="size-4"
                {...register("remember")}
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-link">
              Forgot password?
            </Link>
          </div>
        )}
        <Issue error={submit.error} />
        <Submit busy={submit.isPending}>{cta}</Submit>
      </form>
      <div className="mt-6 text-sm text-center">
        {stage === "login" ? (
          <>
            New to AMLAKI?{" "}
            <Link className="text-link" to="/signup">
              Sign up
            </Link>
          </>
        ) : (
          <>
            {stage === "signup" ? "Already registered? " : ""}
            <Link className="text-link" to="/login">
              Back to login
            </Link>
          </>
        )}
      </div>
      {stage === "reset" && (
        <button
          className="text-link mt-4"
          onClick={() => {
            submit.reset();
            setStep("forgot");
          }}
        >
          Request another link
        </button>
      )}
      {stage === "login" && (
        <div className="mt-6 pt-5 border-t">
          <p className="text-sm font-semibold mb-3">Explore a demo workspace</p>
          <div className="grid grid-cols-3 gap-1 bg-muted rounded-lg p-1">
            {(["owner", "tenant", "admin"] as const).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={role === r}
                onClick={() => {
                  setRole(r);
                  setValue("email", "");
                  setValue("password", "");
                }}
                className="capitalize text-sm min-h-11 rounded-md aria-pressed:bg-background aria-pressed:shadow-sm"
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      )}
      {stage === "login" &&
        (sample.isPending ? (
          <Skeleton />
        ) : sample.isError ? (
          <Issue error={sample.error} retry={sample.refetch} />
        ) : sample.data ? (
          <Button
            className="mt-5 w-full"
            variant="outline"
            onClick={() => {
              if (sample.data) {
                setValue("email", sample.data.email, { shouldValidate: true });
                setValue("password", sample.data.password, {
                  shouldValidate: true,
                });
              }
            }}
          >
            Use demo credentials
          </Button>
        ) : (
          <p className="sub mt-4">
            Demo credentials changed. Use your local account.
          </p>
        ))}
      <p className="sub text-xs mt-5 text-center">
        Local demo · Use sample details only.
      </p>
    </>
  );
}
