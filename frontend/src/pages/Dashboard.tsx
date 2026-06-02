import { useEffect, useState } from 'react';
import Card from '../components/Card';
import { directoryService, fileService, templateService, documentService } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    directories: 0,
    files: 0,
    templates: 0,
    documents: 0,
    completedDocuments: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [dirs, files, templates, documents] = await Promise.all([
          directoryService.getAll(),
          fileService.getAll(),
          templateService.getAll(),
          documentService.createFromTemplate(0, 1, '', {}).catch(() => null),
        ]);

        const docs = Array.isArray(documents) ? documents : [];

        setStats({
          directories: dirs.length,
          files: files.length,
          templates: templates.length,
          documents: docs.length,
          completedDocuments: docs.filter((d: any) => d.status === 'completed').length,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { title: 'Materias', value: stats.directories, icon: '📁', color: 'var(--primary)' },
    { title: 'Archivos', value: stats.files, icon: '📄', color: 'var(--secondary)' },
    { title: 'Plantillas', value: stats.templates, icon: '📋', color: 'var(--primary)' },
    { title: 'Documentos', value: stats.documents, icon: '📝', color: 'var(--secondary)' },
  ];

  return (
    <div>
      <h1 style={styles.title}>Dashboard</h1>
      <div style={styles.grid}>
        {statCards.map((stat, index) => (
          <Card key={index} style={styles.statCard}>
            <div style={styles.statContent}>
              <span style={styles.statIcon}>{stat.icon}</span>
              <div>
                <p style={styles.statValue}>{stat.value}</p>
                <p style={styles.statTitle}>{stat.title}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div style={styles.section}>
        <Card title="Acciones Rápidas">
          <div style={styles.actions}>
            <a href="/directories" style={styles.actionLink}>
              <span style={styles.actionIcon}>📁</span>
              <span>Gestionar Materias</span>
            </a>
            <a href="/templates" style={styles.actionLink}>
              <span style={styles.actionIcon}>📋</span>
              <span>Crear Plantilla</span>
            </a>
            <a href="/documents" style={styles.actionLink}>
              <span style={styles.actionIcon}>📝</span>
              <span>Nuevo Documento</span>
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  title: {
    fontSize: '28px',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '24px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  },
  statCard: {
    padding: '20px',
  },
  statContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  statIcon: {
    fontSize: '36px',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 700,
    color: 'var(--text-primary)',
  },
  statTitle: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
  },
  section: {
    marginBottom: '24px',
  },
  actions: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
  },
  actionLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    backgroundColor: 'var(--background)',
    borderRadius: '8px',
    transition: 'background-color 0.2s',
  },
  actionIcon: {
    fontSize: '24px',
  },
};

export default Dashboard;