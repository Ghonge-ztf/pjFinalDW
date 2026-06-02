import { useEffect, useState } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { templateService, directoryService } from '../services/api';
import type { Template, Directory, TemplateField } from '../types';

const Templates = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [directories, setDirectories] = useState<Directory[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showFieldsModal, setShowFieldsModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [templateName, setTemplateName] = useState('');
  const [selectedDirId, setSelectedDirId] = useState(1);
  const [fields, setFields] = useState<TemplateField[]>([]);
  const [newField, setNewField] = useState<TemplateField>({ key: '', label: '', type: 'text' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setTemplateName(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const addField = () => {
    if (!newField.key || !newField.label) return;
    setFields([...fields, newField]);
    setNewField({ key: '', label: '', type: 'text' });
    setShowFieldsModal(false);
  };

  const removeField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const handleCreate = async () => {
    if (!selectedFile || !templateName) return;
    try {
      await templateService.create(selectedFile, fields, selectedDirId);
      setShowModal(false);
      setSelectedFile(null);
      setTemplateName('');
      setFields([]);
      fetchData();
    } catch (error) {
      console.error('Error creating template:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar esta plantilla?')) return;
    try {
      await templateService.delete(id);
      fetchData();
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Plantillas</h1>
        <Button onClick={() => setShowModal(true)}>Nueva Plantilla</Button>
      </div>

      <div style={styles.grid}>
        {templates.map((template) => (
          <Card key={template.id} style={styles.templateCard}>
            <div style={styles.templateIcon}>📋</div>
            <h3 style={styles.templateName}>{template.name}</h3>
            <p style={styles.templateFields}>
              {template.fields?.length || 0} campos configurables
            </p>
            <div style={styles.templateActions}>
              <Button variant="outline" size="small" onClick={() => handleDelete(template.id)}>
                Eliminar
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {templates.length === 0 && (
        <Card>
          <p style={styles.empty}>No hay plantillas creadas</p>
        </Card>
      )}

      {showModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2 style={styles.modalTitle}>Nueva Plantilla</h2>

            <div style={styles.fileInput}>
              <input type="file" accept=".docx,.odt" onChange={handleFileSelect} />
            </div>

            {selectedFile && (
              <>
                <Input
                  label="Nombre de la Plantilla"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                />

                <div style={styles.fieldsSection}>
                  <div style={styles.fieldsHeader}>
                    <span>Campos Editables</span>
                    <Button size="small" onClick={() => setShowFieldsModal(true)}>
                      + Agregar Campo
                    </Button>
                  </div>
                  {fields.length === 0 ? (
                    <p style={styles.noFields}>No hay campos configurados</p>
                  ) : (
                    <div style={styles.fieldsList}>
                      {fields.map((field, index) => (
                        <div key={index} style={styles.fieldItem}>
                          <span>{field.label} ({field.key})</span>
                          <button onClick={() => removeField(index)} style={styles.removeBtn}>
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={styles.modalActions}>
                  <Button variant="outline" onClick={() => setShowModal(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleCreate}>Crear Plantilla</Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {showFieldsModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2 style={styles.modalTitle}>Agregar Campo</h2>
            <Input
              label="Clave (ej: titulo, descripcion)"
              value={newField.key}
              onChange={(e) => setNewField({ ...newField, key: e.target.value.toLowerCase().replace(/\s/g, '_') })}
            />
            <Input
              label="Etiqueta (ej: Título de la tarea)"
              value={newField.label}
              onChange={(e) => setNewField({ ...newField, label: e.target.value })}
            />
            <div style={styles.modalActions}>
              <Button variant="outline" onClick={() => setShowFieldsModal(false)}>
                Cancelar
              </Button>
              <Button onClick={addField}>Agregar</Button>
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
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '20px',
  },
  templateCard: {
    textAlign: 'center',
    padding: '24px',
  },
  templateIcon: {
    fontSize: '48px',
    marginBottom: '12px',
  },
  templateName: {
    fontSize: '18px',
    fontWeight: 600,
    marginBottom: '8px',
  },
  templateFields: {
    color: 'var(--text-secondary)',
    fontSize: '14px',
    marginBottom: '16px',
  },
  templateActions: {
    display: 'flex',
    justifyContent: 'center',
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
    width: '450px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: 600,
  },
  fileInput: {
    padding: '20px',
    border: '2px dashed var(--border)',
    borderRadius: '8px',
    textAlign: 'center',
  },
  fieldsSection: {
    marginTop: '8px',
  },
  fieldsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  noFields: {
    color: 'var(--text-secondary)',
    fontSize: '14px',
    textAlign: 'center',
    padding: '16px',
  },
  fieldsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  fieldItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    backgroundColor: 'var(--background)',
    borderRadius: '6px',
  },
  removeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '18px',
    color: 'var(--error)',
    cursor: 'pointer',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '8px',
  },
};

export default Templates;