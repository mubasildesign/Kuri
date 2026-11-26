import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAuth } from "../hooks/AuthProvider";

type Mode = "signin" | "signup";

export function LoginView() {
  const { signIn, signUp, previewAvailable, enterPreview } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "signin") {
        await signIn(email, password);
      } else {
        if (password.length < 6) {
          throw new Error("Password must be at least 6 characters.");
        }
        await signUp(email, password, name);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not continue.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-background px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center justify-items-center text-center">
          <img
            src="/kuri-logo.png"
            alt="Kuri"
            className="mx-auto block h-12 w-auto bg-transparent object-contain"
          />
          <CardTitle className="text-2xl">
            {mode === "signin" ? "Sign in to Kuri" : "Create your account"}
          </CardTitle>
          <CardDescription>
            Research, qualify, and convert Tamil Nadu businesses that need a
            stronger digital presence.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {previewAvailable && (
            <Alert>
              <AlertTitle>Local preview</AlertTitle>
              <AlertDescription>
                Firebase keys are not in this folder yet. You can walk the
                full workspace with sample leads, then sign in once .env is
                ready.
              </AlertDescription>
            </Alert>
          )}

          <ToggleGroup
            type="single"
            value={mode}
            onValueChange={(value) => {
              if (value === "signin" || value === "signup") {
                setMode(value);
                setError(null);
              }
            }}
            variant="outline"
            className="w-full"
            spacing={0}
          >
            <ToggleGroupItem value="signin" className="flex-1">
              Sign in
            </ToggleGroupItem>
            <ToggleGroupItem value="signup" className="flex-1">
              Create account
            </ToggleGroupItem>
          </ToggleGroup>

          <form onSubmit={onSubmit}>
            <FieldGroup>
              {mode === "signup" && (
                <Field>
                  <FieldLabel htmlFor="name">Your name</FieldLabel>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Mubasil"
                    autoComplete="name"
                  />
                </Field>
              )}
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === "signup"
                        ? "At least 6 characters"
                        : "Your password"
                    }
                    autoComplete={
                      mode === "signup" ? "new-password" : "current-password"
                    }
                    required
                    minLength={mode === "signup" ? 6 : undefined}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeOff data-icon="inline-start" />
                    ) : (
                      <Eye data-icon="inline-start" />
                    )}
                    {showPassword ? "Hide" : "Show"}
                  </Button>
                </div>
              </Field>
              {error && (
                <Alert variant="destructive">
                  <AlertTitle>Could not continue</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <Button type="submit" disabled={busy} className="w-full">
                {busy ? <Spinner data-icon="inline-start" /> : null}
                {busy
                  ? "Please wait"
                  : mode === "signin"
                    ? "Sign in"
                    : "Create account"}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-3">
          {previewAvailable && (
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={enterPreview}
            >
              Continue with sample leads
            </Button>
          )}
          <p className="text-center text-xs text-muted-foreground">
            Accounts use Firebase. Each login keeps its own lead pipeline.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
