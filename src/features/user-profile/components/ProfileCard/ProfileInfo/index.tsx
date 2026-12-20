'use client';

import { useQuery } from '@tanstack/react-query';
import styles from './profile-info.module.css';
import { profileInfoOptions } from '@/domain/entities/user/api/get-profile-info';
import { Spinner } from '@/presentation/ui/Spinner';

export default function ProfileInfo() {
  const { data: user, error, isPending, isError } = useQuery(profileInfoOptions);

  if (isPending) {
    return <Spinner />;
  }

  if (isError) {
    return <div>{error.message}</div>;
  }

  return (
    <div className={styles.Info}>
      <div className={styles.Label}>Оперативный псевдоним</div>
      <h2 className={styles.Name}>{user.name}</h2>
    </div>
  );
}
