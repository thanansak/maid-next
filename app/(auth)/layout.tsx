import { AuthLogo } from "@/components/auth/auth-logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid h-svh overflow-hidden lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <AuthLogo />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">{children}</div>
        </div>
      </div>
      <div className="bg-muted hidden lg:flex items-center justify-center">
        <img
          src="/images/login-bg.png"
          alt="Login background"
          className="h-1/2 w-auto object-contain dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
}

