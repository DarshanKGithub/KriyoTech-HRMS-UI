import { AuthShell } from '@/components/auth/AuthShell';
import { LoginForm } from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <AuthShell>
      <div className="space-y-5">
        <LoginForm />
      </div>
    </AuthShell>
  );
}
