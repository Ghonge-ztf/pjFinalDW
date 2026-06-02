import { NavLink, Outlet } from 'react-router-dom';

const Layout = () => {
  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <h1 style={styles.logoText}>Academic</h1>
          <span style={styles.logoSubtext}>Manager</span>
        </div>
        <nav style={styles.nav}>
          <NavLink
            to="/"
            style={({ isActive }) => ({
              ...styles.navItem,
              ...(isActive ? styles.navItemActive : {}),
            })}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/directories"
            style={({ isActive }) => ({
              ...styles.navItem,
              ...(isActive ? styles.navItemActive : {}),
            })}
          >
            Materias
          </NavLink>
          <NavLink
            to="/files"
            style={({ isActive }) => ({
              ...styles.navItem,
              ...(isActive ? styles.navItemActive : {}),
            })}
          >
            Archivos
          </NavLink>
          <NavLink
            to="/templates"
            style={({ isActive }) => ({
              ...styles.navItem,
              ...(isActive ? styles.navItemActive : {}),
            })}
          >
            Plantillas
          </NavLink>
          <NavLink
            to="/documents"
            style={({ isActive }) => ({
              ...styles.navItem,
              ...(isActive ? styles.navItemActive : {}),
            })}
          >
            Documentos
          </NavLink>
        </nav>
      </aside>
      <main style={styles.main}>
        <Outlet />
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    minHeight: '100vh',
  },
  sidebar: {
    width: '250px',
    backgroundColor: '#FFFFFF',
    borderRight: '1px solid var(--border)',
    padding: '24px 0',
    display: 'flex',
    flexDirection: 'column',
  },
  logo: {
    padding: '0 24px 24px',
    borderBottom: '1px solid var(--border)',
    marginBottom: '24px',
  },
  logoText: {
    color: 'var(--primary)',
    fontSize: '24px',
    fontWeight: 700,
  },
  logoSubtext: {
    color: 'var(--secondary)',
    fontSize: '14px',
    fontWeight: 500,
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    padding: '0 12px',
  },
  navItem: {
    padding: '12px 16px',
    borderRadius: '8px',
    color: 'var(--text-secondary)',
    fontWeight: 500,
    transition: 'all 0.2s',
  },
  navItemActive: {
    backgroundColor: 'var(--primary)',
    color: '#FFFFFF',
  },
  main: {
    flex: 1,
    padding: '32px',
    overflowY: 'auto',
  },
};

export default Layout;