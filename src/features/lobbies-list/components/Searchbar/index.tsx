import styles from './searchbar.module.css';

export function Searchbar() {
  return <input className={styles.Input} placeholder="Поиск" />;
}
