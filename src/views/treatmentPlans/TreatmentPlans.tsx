import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  GET_TREATMENT_PLANS,
  CREATE_TREATMENT_PLAN,
  UPDATE_TREATMENT_PLAN,
  SOFT_DELETE_TREATMENT_PLAN,
  TOGGLE_TREATMENT_PLAN_ACTIVE,
} from './treatmentPlansquery';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faEdit,
  faTrashAlt,
  faToggleOn,
  faToggleOff,
  faSyncAlt,
  faEye,
} from '@fortawesome/free-solid-svg-icons';
import { Modal, Button, Form, Alert, Spinner, Badge } from 'react-bootstrap';
  
interface TreatmentPlan {
  planID: number;
  patientID: number;
  doctorID: number;
  planType: string;
  planTitle: string;
  description?: string;
  startDate: string;
  targetDate?: string;
  initialWeight?: number;
  targetWeight?: number;
  initialBMI?: number;
  initialWaist?: number;
  status: string;
  completionDate?: string;
  completionNotes?: string;
  isActive: boolean;
}

const TreatmentPlans: React.FC = () => {
  const { loading, error, data, refetch } = useQuery(GET_TREATMENT_PLANS);
  const [createPlan] = useMutation(CREATE_TREATMENT_PLAN);
  const [updatePlan] = useMutation(UPDATE_TREATMENT_PLAN);
  const [deletePlan] = useMutation(SOFT_DELETE_TREATMENT_PLAN);
  const [toggleActive] = useMutation(TOGGLE_TREATMENT_PLAN_ACTIVE);

  // State for modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<TreatmentPlan | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [message, setMessage] = useState<{ text: string; variant: string } | null>(null);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  // Create plan
const handleCreate = async () => {
  try {
    const startDateISO = new Date(formData.startDate).toISOString();
    const targetDateISO = formData.targetDate ? new Date(formData.targetDate).toISOString() : null;
    const completionDateISO = formData.completionDate ? new Date(formData.completionDate).toISOString() : null;

    await createPlan({
      variables: {
        input: {
          patientID: parseInt(formData.patientID),
          doctorID: parseInt(formData.doctorID),
          planType: formData.planType,
          planTitle: formData.planTitle,
          description: formData.description,
          startDate: startDateISO,
          targetDate: targetDateISO,
          initialWeight: formData.initialWeight ? parseFloat(formData.initialWeight) : null,
          targetWeight: formData.targetWeight ? parseFloat(formData.targetWeight) : null,
          initialBMI: formData.initialBMI ? parseFloat(formData.initialBMI) : null,
          initialWaist: formData.initialWaist ? parseFloat(formData.initialWaist) : null,
          status: formData.status || 'Active',
          completionDate: completionDateISO,
          completionNotes: formData.completionNotes,
          createdBy: 1,
        },
      },
    });
    setMessage({ text: 'تم إنشاء الخطة بنجاح', variant: 'success' });
    setShowCreateModal(false);
    refetch();
    setFormData({});
  } catch (err: any) {
    setMessage({ text: err.message, variant: 'danger' });
  }
};
const handleUpdate = async () => {
  if (!selectedPlan) return;
  try {
    const startDateISO = new Date(formData.startDate).toISOString();
    const targetDateISO = formData.targetDate ? new Date(formData.targetDate).toISOString() : null;
    const completionDateISO = formData.completionDate ? new Date(formData.completionDate).toISOString() : null;

    await updatePlan({
      variables: {
        input: {
          planID: selectedPlan.planID,
          planType: formData.planType,
          planTitle: formData.planTitle,
          description: formData.description,
          startDate: startDateISO,
          targetDate: targetDateISO,
          initialWeight: formData.initialWeight ? parseFloat(formData.initialWeight) : null,
          targetWeight: formData.targetWeight ? parseFloat(formData.targetWeight) : null,
          initialBMI: formData.initialBMI ? parseFloat(formData.initialBMI) : null,
          initialWaist: formData.initialWaist ? parseFloat(formData.initialWaist) : null,
          status: formData.status,
          completionDate: completionDateISO,
          completionNotes: formData.completionNotes,
          updatedBy: 1,
        },
      },
    });
    setMessage({ text: 'تم تحديث الخطة بنجاح', variant: 'success' });
    setShowEditModal(false);
    refetch();
  } catch (err: any) {
    setMessage({ text: err.message, variant: 'danger' });
  }
};
  // Soft delete
  const handleDelete = async (id: number) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الخطة؟')) {
      try {
        await deletePlan({ variables: { input: { planID: id, deletedBy: 1 } } });
        setMessage({ text: 'تم حذف الخطة بنجاح', variant: 'success' });
        refetch();
      } catch (err: any) {
        setMessage({ text: err.message, variant: 'danger' });
      }
    }
  };

  // Toggle active status
  const handleToggle = async (id: number) => {
    try {
      await toggleActive({ variables: { input: { planID: id, updatedBy: 1 } } });
      setMessage({ text: 'تم تغيير حالة الخطة', variant: 'success' });
      refetch();
    } catch (err: any) {
      setMessage({ text: err.message, variant: 'danger' });
    }
  };

  // Open edit modal with pre-filled data
  const openEditModal = (plan: TreatmentPlan) => {
    setSelectedPlan(plan);
    setFormData({
      planType: plan.planType,
      planTitle: plan.planTitle,
      description: plan.description || '',
      startDate: plan.startDate.split('T')[0],
      targetDate: plan.targetDate?.split('T')[0] || '',
      initialWeight: plan.initialWeight || '',
      targetWeight: plan.targetWeight || '',
      initialBMI: plan.initialBMI || '',
      initialWaist: plan.initialWaist || '',
      status: plan.status,
      completionDate: plan.completionDate?.split('T')[0] || '',
      completionNotes: plan.completionNotes || '',
    });
    setShowEditModal(true);
  };

  if (loading) return (
    <div className="text-center mt-5">
      <Spinner animation="border" variant="primary" />
      <p>جاري التحميل...</p>
    </div>
  );
  if (error) return <Alert variant="danger">خطأ: {error.message}</Alert>;

  const plans: TreatmentPlan[] = data?.treatmentPlans || [];

  return (
    <div className="container-fluid px-4 py-5">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2">📋 خطط المتابعة العلاجية</h1>
        <Button variant="primary" onClick={() => setShowCreateModal(true)}>
          <FontAwesomeIcon icon={faPlus} className="me-2" /> خطة جديدة
        </Button>
      </div>

      {/* Message Alert */}
      {message && (
        <Alert variant={message.variant} dismissible onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      {/* Cards Grid */}
      <div className="row">
        {plans.map((plan) => (
          <div className="col-md-6 col-lg-4 mb-4" key={plan.planID}>
            <div className="card h-100 shadow-sm border-0 rounded-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start">
                  <h5 className="card-title fw-bold">{plan.planTitle}</h5>
                  <Badge bg={plan.isActive ? 'success' : 'secondary'}>
                    {plan.isActive ? 'نشط' : 'غير نشط'}
                  </Badge>
                </div>
                <h6 className="card-subtitle mb-2 text-muted">{plan.planType}</h6>
                <p className="card-text small">
                  <strong>المريض:</strong> {plan.patientID}<br />
                  <strong>الطبيب:</strong> {plan.doctorID}<br />
                  <strong>تاريخ البدء:</strong> {new Date(plan.startDate).toLocaleDateString()}<br />
                  {plan.targetDate && <><strong>تاريخ الهدف:</strong> {new Date(plan.targetDate).toLocaleDateString()}<br /></>}
                  <strong>الحالة:</strong> <Badge bg="info">{plan.status}</Badge>
                </p>
                <div className="d-flex justify-content-end gap-2 mt-2">
                  <Button variant="outline-primary" size="sm" onClick={() => openEditModal(plan)}>
                    <FontAwesomeIcon icon={faEdit} /> تعديل
                  </Button>
                  <Button variant="outline-danger" size="sm" onClick={() => handleDelete(plan.planID)}>
                    <FontAwesomeIcon icon={faTrashAlt} /> حذف
                  </Button>
                  <Button variant="outline-secondary" size="sm" onClick={() => handleToggle(plan.planID)}>
                    <FontAwesomeIcon icon={plan.isActive ? faToggleOn : faToggleOff} />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>إنشاء خطة جديدة</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>رقم المريض *</Form.Label>
              <Form.Control type="number" name="patientID" onChange={handleInputChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>رقم الطبيب *</Form.Label>
              <Form.Control type="number" name="doctorID" onChange={handleInputChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>نوع الخطة *</Form.Label>
              <Form.Select name="planType" onChange={handleInputChange}>
                <option value="">اختر...</option>
                <option value="WeightLoss">تخسيس</option>
                <option value="Diabetes">سكري</option>
                <option value="Hypertension">ضغط دم</option>
                <option value="General">عام</option>
                <option value="Other">آخر</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>عنوان الخطة *</Form.Label>
              <Form.Control type="text" name="planTitle" onChange={handleInputChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>الوصف</Form.Label>
              <Form.Control as="textarea" rows={2} name="description" onChange={handleInputChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>تاريخ البدء *</Form.Label>
              <Form.Control type="date" name="startDate" onChange={handleInputChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>تاريخ الهدف</Form.Label>
              <Form.Control type="date" name="targetDate" onChange={handleInputChange} />
            </Form.Group>
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>الوزن الابتدائي (كجم)</Form.Label>
                  <Form.Control type="number" step="0.1" name="initialWeight" onChange={handleInputChange} />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>الوزن المستهدف (كجم)</Form.Label>
                  <Form.Control type="number" step="0.1" name="targetWeight" onChange={handleInputChange} />
                </Form.Group>
              </div>
            </div>
            <Form.Group className="mb-3">
              <Form.Label>حالة الخطة</Form.Label>
              <Form.Select name="status" onChange={handleInputChange}>
                <option value="Active">نشط</option>
                <option value="Suspended">معلق</option>
                <option value="Completed">مكتمل</option>
                <option value="Cancelled">ملغي</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>إلغاء</Button>
          <Button variant="primary" onClick={handleCreate}>حفظ</Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Modal (مشابه) */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>تعديل الخطة</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>نوع الخطة</Form.Label>
              <Form.Select name="planType" value={formData.planType || ''} onChange={handleInputChange}>
                <option value="WeightLoss">تخسيس</option>
                <option value="Diabetes">سكري</option>
                <option value="Hypertension">ضغط دم</option>
                <option value="General">عام</option>
                <option value="Other">آخر</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>عنوان الخطة</Form.Label>
              <Form.Control type="text" name="planTitle" value={formData.planTitle || ''} onChange={handleInputChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>الوصف</Form.Label>
              <Form.Control as="textarea" rows={2} name="description" value={formData.description || ''} onChange={handleInputChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>تاريخ البدء</Form.Label>
              <Form.Control type="date" name="startDate" value={formData.startDate || ''} onChange={handleInputChange} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>تاريخ الهدف</Form.Label>
              <Form.Control type="date" name="targetDate" value={formData.targetDate || ''} onChange={handleInputChange} />
            </Form.Group>
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>الوزن الابتدائي</Form.Label>
                  <Form.Control type="number" step="0.1" name="initialWeight" value={formData.initialWeight || ''} onChange={handleInputChange} />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>الوزن المستهدف</Form.Label>
                  <Form.Control type="number" step="0.1" name="targetWeight" value={formData.targetWeight || ''} onChange={handleInputChange} />
                </Form.Group>
              </div>
            </div>
            <Form.Group className="mb-3">
              <Form.Label>الحالة</Form.Label>
              <Form.Select name="status" value={formData.status || ''} onChange={handleInputChange}>
                <option value="Active">نشط</option>
                <option value="Suspended">معلق</option>
                <option value="Completed">مكتمل</option>
                <option value="Cancelled">ملغي</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>إلغاء</Button>
          <Button variant="primary" onClick={handleUpdate}>تحديث</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default TreatmentPlans;