import { AuthComposition, LoginForm, loginHint } from '@/features/auth';

const loginForm = <LoginForm />;

export function LoginPage() {
  return <AuthComposition subtitle="Вход" form={loginForm} hint={loginHint} />;
}
