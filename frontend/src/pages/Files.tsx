import { useEffect, useState } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import { fileService, directoryService } from '../services/api';
import type { File, Directory } from '../types';

const Files = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [directories, setDirectories] = useState<Directory[]>([]);
  const [selectedDirId, setSelectedDirId] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [selectedDirId]);

  const fetchData = async () => {
    try {
      const [dirsData, filesData] = await Promise.all([
        directoryService.getAll(),
        fileService.getAll(),
      ]);
      setDirectories(dirsData);
      setFiles(filesData);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const fetchFiles = async () => {
    try {
      const data = await fileService.getAll(selectedDirId || undefined);
      setFiles(data);
    } catch (error) {
      console.error('Error fetching files:', error);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedDirId) {
      alert('Selecciona una materia primero');
      return;
    }

    try {
      await fileService.upload(file as any, selectedDirId);
      fetchFiles();
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  const handleDownload = async (id: number, name: string) => {
    try {
      const blob = await fileService.download(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este archivo?')) return;
    try {
      await fileService.delete(id);
      fetchFiles();
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  };

  const getFileIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'docx':
      case 'doc':
        return '📝';
      case 'pdf':
        return '📄';
      case 'odt':
        return '📃';
      default:
        return '📎';
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Archivos</h1>
      </div>

      <Card>
        <div style={styles.toolbar}>
          <div style={styles.filter}>
            <label style={styles.label}>Filtrar por materia:</label>
            <select
              style={styles.select}
              value={selectedDirId || ''}
              onChange={(e) => setSelectedDirId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Todas las materias</option>
              {directories.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div style={styles.upload}>
            <input
              type="file"
              id="file-upload"
              style={styles.fileInput}
              onChange={handleUpload}
              disabled={!selectedDirId}
            />
            <label htmlFor="file-upload" style={styles.uploadLabel}>
              <Button as="span" disabled={!selectedDirId}>
                Subir Archivo
              </Button>
            </label>
          </div>
        </div>
      </Card>

      <div style={styles.grid}>
        {files.map((file) => (
          <Card key={file.id} style={styles.fileCard}>
            <div style={styles.fileIcon}>{getFileIcon(file.type)}</div>
            <h3 style={styles.fileName} title={file.name}>
              {file.name}
            </h3>
            <p style={styles.fileMeta}>
              {file.directory?.name || 'Sin materia'} • {formatSize(file.size)}
            </p>
            <div style={styles.fileActions}>
              <Button
                variant="outline"
                size="small"
                onClick={() => handleDownload(file.id, file.name)}
              >
                Descargar
              </Button>
              <Button
                variant="outline"
                size="small"
                onClick={() => handleDelete(file.id)}
              >
                Eliminar
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {files.length === 0 && (
        <Card>
          <p style={styles.empty}>No hay archivos{selectedDirId ? ' en esta materia' : ''}</p>
        </Card>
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
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
  },
  filter: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  label: {
    fontSize: '14px',
    fontWeight: 500,
  },
  select: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid var(--border)',
    fontSize: '14px',
    backgroundColor: 'white',
  },
  upload: {
    display: 'flex',
    alignItems: 'center',
  },
  fileInput: {
    display: 'none',
  },
  uploadLabel: {
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '20px',
    marginTop: '20px',
  },
  fileCard: {
    textAlign: 'center',
    padding: '20px',
  },
  fileIcon: {
    fontSize: '48px',
    marginBottom: '12px',
  },
  fileName: {
    fontSize: '14px',
    fontWeight: 600,
    marginBottom: '8px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  fileMeta: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    marginBottom: '16px',
  },
  fileActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  empty: {
    textAlign: 'center',
    color: 'var(--text-secondary)',
    padding: '40px',
  },
};

export default Files;