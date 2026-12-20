import Link from 'next/link';
import styles from './home.module.css';
import { Button } from '@/presentation/ui/Button';

const linkToLogin = <Link href="/login" />;
const linkToRegister = <Link href="/register" />;

export function HomePage() {
  return (
    <div className={styles.Page}>
      <main className={styles.Main}>
        <h1 className={styles.Title}>Мафия</h1>
        <div className={styles.Actions}>
          <Button render={linkToLogin} nativeButton={false}>
            Вход
          </Button>
          <Button render={linkToRegister} nativeButton={false}>
            Регистрация
          </Button>
        </div>
      </main>
    </div>
  );
}
