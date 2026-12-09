import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { Banner } from "@astryxdesign/core/Banner";
import { Link } from "@astryxdesign/core/Link";
import { VStack } from "@astryxdesign/core/Stack";
import { signIn, DEMO_PASSWORD } from "../../lib/api/auth";
import { isDemoMode } from "../../lib/db";
import { useAdminAuth } from "../AdminAuth";

export default function Login() {
  const { session } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setLoading] = useState(false);

  if (session) return <Navigate to={location.state?.from?.pathname || "/admin"} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      navigate(location.state?.from?.pathname || "/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-body p-4">
      <Card width={400} maxWidth="100%" padding={8} elevation="med">
        <form onSubmit={submit}>
          <VStack gap={5}>
            <VStack gap={1}>
              <Heading level={1}>Casa Crumb admin</Heading>
              <Text color="secondary">Sign in to manage your store.</Text>
            </VStack>
            {isDemoMode && (
              <Banner
                status="info"
                title="Demo mode"
                description={`Use any email with the password “${DEMO_PASSWORD}”.`}
                collapsible={false}
              />
            )}
            {error && <Banner status="error" title={error} collapsible={false} />}
            <TextInput
              label="Email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={setEmail}
              isRequired
              width="100%"
            />
            <TextInput
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={setPassword}
              isRequired
              width="100%"
            />
            <Button
              type="submit"
              label="Sign in"
              variant="primary"
              size="lg"
              width="100%"
              isLoading={isLoading}
            />
            <Link href="/" color="secondary" type="supporting">
              ← Back to the store
            </Link>
          </VStack>
        </form>
      </Card>
    </main>
  );
}
