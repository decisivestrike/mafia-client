import { AuthComposition, RegisterForm, registerHint } from '@/features/auth';

const registerForm = <RegisterForm />;

export function RegisterPage() {
  return (
    <AuthComposition
      subtitle="Регистрация"
      form={registerForm}
      hint={registerHint}
    />
  );
}
