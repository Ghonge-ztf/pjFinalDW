import { useEffect, useState } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { documentService, templateService, directoryService } from '../services/api';
import type { Document, Template, Directory, DocumentData } from '../types';

const Documents = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [directories, setDirectories] = useState<Directory[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [selectedDirId, setSelectedDirId] = useState(1);
  const [docName, setDocName] = useState('');
  const [formData, setFormData] = useState<DocumentData>({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const docs = await documentService.createFromTemplate(0, 1, '', {}).catch(() => []);
      setDocuments(Array.isArray(docs) ? docs : []);
      const [templatesData, dirsData] = await Promise.all([
        templateService.getAll(),
        directoryService.getAll(),
      ]);
      setTemplates(templatesData);
      setDirectories(dirsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleCreate = async () => {
    if (!selectedTemplateId || !docName) return;
    try {
      await documentService.createFromTemplate(selectedTemplateId, selectedDirId, docName, formData);
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error creating document:', error);
    }
  };

  const handleComplete = async (id: number) => {
    try {
      await documentService.complete(id);
      fetchData();
    } catch (error) {
      console.error('Error completing document:', error);
    }
  };

  const handleExportPdf = async (id: number) => {
    try {
      const blob = await documentService.exportPdf(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `document_${id}.pdf`;
      a.click();
    } catch (error) {
      console.error('Error exporting PDF:', error);
    }
  };

  const openDetail = (doc: Document) => {
    setSelectedDoc(doc);
    setShowDetailModal(true);
  };

  const resetForm = () => {
    setSelectedTemplateId(null);
    setSelectedDirId(1);
    setDocName('');
    setFormData({});
  };

  const handleTemplateChange = (templateId: number) => {
    setSelectedTemplateId(templateId);
    const template = templates.find((t) => t.id === templateId);
    if (template?.fields) {
      const initialData: DocumentData = {};
      template.fields.forEach((f) => {
        initialData[f.key] = '';
      });
      setFormData(initialData);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'var(--success)';
      case 'in_progress':
        return 'var(--warning)';
      default:
        return 'var(--text-secondary)';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completado';
      case 'in_progress':
        return 'En Progreso';
      default:
        return 'Borrador';
    }
  };

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Documentos</h1>
        <Button onClick={() => setShowModal(true)}>Nuevo Documento</Button>
      </div>

      <Card>
        {documents.length === 0 ? (
          <p style={styles.empty}>No hay documentos creados</p>
        ) : (
          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <span>Nombre</span>
              <span>Plantilla</span>
              <span>Estado</span>
              <span>Acciones</span>
            </div>
            {documents.map((doc) => (
              <div key={doc.id} style={styles.tableRow}>
                <span style={styles.docName}>{doc.name}</span>
                <span>{doc.template?.name || '-'}</span>
                <span
                  style={{
                    ...styles.status,
                    backgroundColor: getStatusColor(doc.status) + '20',
                    color: getStatusColor(doc.status),
                  }}
                >
                  {getStatusLabel(doc.status)}
                </span>
                <div style={styles.actions}>
                  {doc.status !== 'completed' && (
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() => handleComplete(doc.id)}
                    >
                      Completar
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="small"
                    onClick={() => handleExportPdf(doc.id)}
                  >
                    Exportar PDF
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {showModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2 style={styles.modalTitle}>Nuevo Documento</h2>

            <div style={styles.formGroup}>
              <label style={styles.label}>Plantilla</label>
              <select
                style={styles.select}
                value={selectedTemplateId || ''}
                onChange={(e) => handleTemplateChange(Number(e.target.value))}
              >
                <option value="">Seleccionar plantilla...</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedTemplate && (
              <>
                <Input
                  label="Nombre del Documento"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="Ej: Tarea 1 - Matemáticas"
                />

                <div style={styles.fieldsSection}>
                  <label style={styles.label}>Datos de la Plantilla</label>
                  {selectedTemplate.fields?.map((field) => (
                    <Input
                      key={field.key}
                      label={field.label}
                      value={formData[field.key] || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, [field.key]: e.target.value })
                      }
                    />
                  ))}
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Materia</label>
                  <select
                    style={styles.select}
                    value={selectedDirId}
                    onChange={(e) => setSelectedDirId(Number(e.target.value))}
                  >
                    {directories.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div style={styles.modalActions}>
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreate} disabled={!selectedTemplateId || !docName}>
                Crear
              </Button>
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
  empty: {
    textAlign: 'center',
    color: 'var(--text-secondary)',
    padding: '40px',
  },
  table: {
    display: 'flex',
    flexDirection: 'column',
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr',
    gap: '16px',
    padding: '12px 16px',
    backgroundColor: 'var(--background)',
    borderRadius: '8px',
    fontWeight: 600,
    fontSize: '13px',
    color: 'var(--text-secondary)',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr',
    gap: '16px',
    padding: '16px',
    borderBottom: '1px solid var(--border)',
    alignItems: 'center',
  },
  docName: {
    fontWeight: 500,
  },
  status: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
    width: 'fit-content',
  },
  actions: {
    display: 'flex',
    gap: '8px',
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
    width: '500px',
    maxHeight: '80vh',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: 600,
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '14px',
    fontWeight: 500,
    color: 'var(--text-primary)',
  },
  select: {
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1px solid var(--border)',
    fontSize: '14px',
    backgroundColor: 'white',
  },
  fieldsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '8px',
  },
};

export default Documents;