import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  GET_MEDICAL_ATTACHMENTS_BY_RECORD,
  CREATE_MEDICAL_ATTACHMENT,
  UPDATE_MEDICAL_ATTACHMENT,
  SOFT_DELETE_MEDICAL_ATTACHMENT,
} from './medicalAttachmentsquery';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilePdf, faImage, faFileAlt, faEdit, faTrashAlt, faPlus, faDownload, faEye } from '@fortawesome/free-solid-svg-icons';
import { Modal, Button, Form, Alert, Spinner, Table, Badge } from 'react-bootstrap';
 
interface Attachment {
  attachmentID: number;
  recordID: number;
  fileName: string;
  fileExtension: string;
  fileSizeKB: number;
  attachmentType: string;
  description: string;
  attachmentDate?: string;
  filePath: string;
  thumbnailPath?: string;
  createdAt: string;
  isActive: boolean;
}

interface Props {
  recordId: number;
}

const MedicalAttachments: React.FC<Props> = ({ recordId }) => {
  const { loading, error, data, refetch } = useQuery(GET_MEDICAL_ATTACHMENTS_BY_RECORD, {
    variables: { recordId },
      skip: !recordId,  // ← إضافة هذا السطر

  });
  const [createAttachment] = useMutation(CREATE_MEDICAL_ATTACHMENT);
  const [updateAttachment] = useMutation(UPDATE_MEDICAL_ATTACHMENT);
  const [deleteAttachment] = useMutation(SOFT_DELETE_MEDICAL_ATTACHMENT);

  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Attachment | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [message, setMessage] = useState<{ text: string; variant: string } | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      fileName: '',
      attachmentType: 'Other',
      description: '',
      attachmentDate: '',
      fileExtension: '',
      fileSizeKB: '',
      filePath: '',
      storedFileName: '',
    });
    setEditItem(null);
  };

  const handleCreate = async () => {
    try {
      await createAttachment({
        variables: {
          input: {
            recordID: recordId,
            fileName: formData.fileName,
            storedFileName: formData.storedFileName || formData.fileName.replace(/\s/g, '_'),
            filePath: formData.filePath,
            fileExtension: formData.fileExtension,
            fileSizeKB: formData.fileSizeKB ? parseInt(formData.fileSizeKB) : null,
            attachmentType: formData.attachmentType,
            description: formData.description,
            attachmentDate: formData.attachmentDate || null,
            thumbnailPath: formData.thumbnailPath || null,
            createdBy: 1, // TODO: get from auth context
          },
        },
      });
      setMessage({ text: 'Attachment created successfully', variant: 'success' });
      setShowModal(false);
      refetch();
      resetForm();
    } catch (err: any) {
      setMessage({ text: err.message, variant: 'danger' });
    }
  };

  const handleUpdate = async () => {
    if (!editItem) return;
    try {
      await updateAttachment({
        variables: {
          input: {
            attachmentID: editItem.attachmentID,
            fileName: formData.fileName,
            description: formData.description,
            attachmentType: formData.attachmentType,
            attachmentDate: formData.attachmentDate || null,
            updatedBy: 1,
          },
        },
      });
      setMessage({ text: 'Attachment updated', variant: 'success' });
      setShowModal(false);
      refetch();
      resetForm();
    } catch (err: any) {
      setMessage({ text: err.message, variant: 'danger' });
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this attachment?')) {
      try {
        await deleteAttachment({ variables: { input: { attachmentID: id, deletedBy: 1 } } });
        setMessage({ text: 'Deleted', variant: 'success' });
        refetch();
      } catch (err: any) {
        setMessage({ text: err.message, variant: 'danger' });
      }
    }
  };

  const openEditModal = (item: Attachment) => {
    setEditItem(item);
    setFormData({
      fileName: item.fileName,
      attachmentType: item.attachmentType,
      description: item.description || '',
      attachmentDate: item.attachmentDate?.split('T')[0] || '',
    });
    setShowModal(true);
  };

  if (loading) return <Spinner animation="border" />;
  if (error) return <Alert variant="danger">Error: {error.message}</Alert>;

  const attachments: Attachment[] = data?.medicalAttachmentsByRecord || [];

  return (
    <div className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>Medical Attachments</h4>
        <Button variant="primary" size="sm" onClick={() => { resetForm(); setShowModal(true); }}>
          <FontAwesomeIcon icon={faPlus} className="me-2" /> Add Attachment
        </Button>
      </div>

      {message && (
        <Alert variant={message.variant} dismissible onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>File Name</th>
            <th>Type</th>
            <th>Size (KB)</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {attachments.map((att) => (
            <tr key={att.attachmentID}>
              <td>
                <FontAwesomeIcon icon={att.fileExtension === 'pdf' ? faFilePdf : faFileAlt} className="me-2" />
                {att.fileName}
              </td>
              <td><Badge bg="info">{att.attachmentType}</Badge></td>
              <td>{att.fileSizeKB ?? '-'}</td>
              <td>{att.attachmentDate ? new Date(att.attachmentDate).toLocaleDateString() : '-'}</td>
              <td>
                <Button variant="outline-primary" size="sm" className="me-2" onClick={() => openEditModal(att)}>
                  <FontAwesomeIcon icon={faEdit} />
                </Button>
                <Button variant="outline-danger" size="sm" onClick={() => handleDelete(att.attachmentID)}>
                  <FontAwesomeIcon icon={faTrashAlt} />
                </Button>
                {att.filePath && (
                  <Button variant="outline-secondary" size="sm" className="ms-2" href={att.filePath} target="_blank">
                    <FontAwesomeIcon icon={faDownload} />
                  </Button>
                )}
              </td>
            </tr>
          ))}
          {attachments.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center">No attachments found.</td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* Modal for create/edit */}
      <Modal show={showModal} onHide={() => { setShowModal(false); resetForm(); }} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editItem ? 'Edit Attachment' : 'New Attachment'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>File Name *</Form.Label>
              <Form.Control type="text" name="fileName" value={formData.fileName || ''} onChange={handleInputChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Type</Form.Label>
              <Form.Select name="attachmentType" value={formData.attachmentType} onChange={handleInputChange}>
                <option value="LabResult">Lab Result</option>
                <option value="XRay">X-Ray</option>
                <option value="MRI">MRI</option>
                <option value="CTScan">CT Scan</option>
                <option value="Ultrasound">Ultrasound</option>
                <option value="ECG">ECG</option>
                <option value="Prescription">Prescription</option>
                <option value="Other">Other</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={2} name="description" value={formData.description || ''} onChange={handleInputChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Date</Form.Label>
              <Form.Control type="date" name="attachmentDate" value={formData.attachmentDate || ''} onChange={handleInputChange} />
            </Form.Group>
            {!editItem && (
              <>
                <Form.Group className="mb-3">
                  <Form.Label>File Extension (e.g., .pdf, .jpg)</Form.Label>
                  <Form.Control type="text" name="fileExtension" value={formData.fileExtension || ''} onChange={handleInputChange} />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>File Size (KB)</Form.Label>
                  <Form.Control type="number" name="fileSizeKB" value={formData.fileSizeKB || ''} onChange={handleInputChange} />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>File Path (URL or server path)</Form.Label>
                  <Form.Control type="text" name="filePath" value={formData.filePath || ''} onChange={handleInputChange} />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Stored File Name</Form.Label>
                  <Form.Control type="text" name="storedFileName" value={formData.storedFileName || ''} onChange={handleInputChange} />
                </Form.Group>
              </>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</Button>
          <Button variant="primary" onClick={editItem ? handleUpdate : handleCreate}>Save</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MedicalAttachments;