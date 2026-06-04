import { auth } from "@/auth";
import { ProductivityApp } from "@/components/productivity-app";
import { SignInScreen } from "@/components/sign-in-screen";

type HomeProps = {
  searchParams: Promise<{
    error?: string | string[];
  }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const [session, params] = await Promise.all([auth(), searchParams]);
  const error = Array.isArray(params.error) ? params.error[0] : params.error;

  if (!session?.user) {
    return <SignInScreen error={error} />;
  }

  return (
    <ProductivityApp
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image
      }}
    />
  );
}
