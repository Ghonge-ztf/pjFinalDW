import { useEffect, useState } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { directoryService } from '../services/api';
import type { Directory } from '../types';

const Directories = () => {
  const [directories, setDirectories] = useState<Directory[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [parentId, setParentId] = useState<number | null>(null);

  const fetchDirectories = async () => {
    try {
      const data = await directoryService.getAll();
      setDirectories(data);
    } catch (error) {
      console.error('Error fetching directories:', error);
    }
  };

  useEffect(() => {
    fetchDirectories();
  }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      await directoryService.create({ name: newName, parent_id: parentId });
      setNewName('');
      setParentId(null);
      setShowModal(false);
      fetchDirectories();
    } catch (error) {
      console.error('Error creating directory:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar esta materia?')) return;
    try {
      await directoryService.delete(id);
      fetchDirectories();
    } catch (error) {
      console.error('Error deleting directory:', error);
    }
  };

  const renderDirectory = (dir: Directory, level = 0) => (
    <div key={dir.id} style={{ ...styles.item, paddingLeft: `${level * 24 + 16}px` }}>
      <div style={styles.itemContent}>
        <span style={styles.folderIcon}>📁</span>
        <span style={styles.itemName}>{dir.name}</span>
        <span style={styles.itemPath}>{dir.path}</span>
      </div>
      <div style={styles.itemActions}>
        <Button
          variant="outline"
          size="small"
          onClick={() => handleDelete(dir.id)}
        >
          Eliminar
        </Button>
      </div>
    </div>
  );

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Materias</h1>
        <Button onClick={() => setShowModal(true)}>Nueva Materia</Button>
      </div>

      <Card>
        {directories.length === 0 ? (
          <p style={styles.empty}>No hay materias creadas</p>
        ) : (
          <div style={styles.list}>
            {directories.map((dir) => (
              <>
                {renderDirectory(dir)}
                {dir.children?.map((child) => renderDirectory(child, 1))}
              </>
            ))}
          </div>
        )}
      </Card>

      {showModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2 style={styles.modalTitle}>Nueva Materia</h2>
            <Input
              label="Nombre"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej: Matemáticas"
            />
            <div style={styles.modalActions}>
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreate}>Crear</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 700,
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
  },
  item: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderBottom: '1px solid var(--border)',
  },
  itemContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  folderIcon: {
    fontSize: '20px',
  },
  itemName: {
    fontWeight: 500,
  },
  itemPath: {
    color: 'var(--text-secondary)',
    fontSize: '13px',
  },
  itemActions: {
    display: 'flex',
    gap: '8px',
  },
  empty: {
    textAlign: 'center',
    color: 'var(--text-secondary)',
    padding: '40px',
  },
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    width: '400px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: 600,
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '8px',
  },
};

export default Directories;