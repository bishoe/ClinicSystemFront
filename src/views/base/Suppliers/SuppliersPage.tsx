import React, { useState, useCallback, useRef } from 'react';
import {
  CCard, CCardBody, CCardHeader,
  CTable, CTableHead, CTableBody, CTableRow, CTableHeaderCell, CTableDataCell,
  CBadge, CButton, CFormInput, CFormSelect, CFormCheck,
  CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter,
  CSpinner, CAlert, CPagination, CPaginationItem,
  CRow, CCol, CInputGroup, CInputGroupText,
  CForm, CFormLabel, CFormTextarea,
  CToast, CToastBody, CToastHeader, CToaster,
  CAccordion, CAccordionItem, CAccordionHeader, CAccordionBody,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import {
  cilPlus, cilPencil, cilTrash, cilSearch, cilReload,
  cilWarning, cilCheckCircle, cilX, cilTruck,
} from '@coreui/icons';
import {  CreateSupplierInput, SupplierListDto, UpdateSupplierInput } from '../Inventory/Inventory.types';
import { useSupplier, useSupplierMutations, useSuppliers } from './useSuppliers';
import PermissionGuard from '../Login/auth/PermissionGuard';
import { Permissions } from '../Login/auth/permissions';

 

// ════════════════════════════════════════════════════════════════
//  SuppliersPage
// ════════════════════════════════════════════════════════════════
const SuppliersPage: React.FC = () => {
  // ── Filter State ─────────────────────────────────────────────
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>(true);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 15;

  // ── Modal State ───────────────────────────────────────────────
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierListDto | null>(null);
  const [detailId, setDetailId] = useState(0);

  // ── Form State ────────────────────────────────────────────────
  const emptyCreate: CreateSupplierInput = {
    supplierName: '', contactPerson: null,
    contactEmail: null, contactPhone: null, address: null,
  };
  const [createForm, setCreateForm] = useState<CreateSupplierInput>(emptyCreate);
  const [editForm, setEditForm] = useState<UpdateSupplierInput | null>(null);

  // ── Toast ─────────────────────────────────────────────────────
  const toaster = useRef<HTMLDivElement>(null);
  const [toasts, setToasts] = useState<Array<{ id: number; msg: string; color: string }>>([]);
  const addToast = (msg: string, color = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, color }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  // ── Data Hooks ────────────────────────────────────────────────
  const { suppliers, totalCount, totalPages, loading, error, refetch } = useSuppliers({
    search: search || null,
    isActive: activeFilter ?? null,
    page,
    pageSize: PAGE_SIZE,
  });

  const { supplier: detailSupplier, loading: detailLoading } = useSupplier(detailId);
  const { createSupplier, updateSupplier, deleteSupplier, creating, updating, deleting } =
    useSupplierMutations();

  // ── Handlers: Create ─────────────────────────────────────────
  const handleCreate = useCallback(async () => {
    try {
      const result = await createSupplier(createForm);
      if (result?.success) {
        addToast(result.message);
        setShowCreateModal(false);
        setCreateForm(emptyCreate);
      }
    } catch (e: any) {
      addToast(e.message ?? 'حدث خطأ', 'danger');
    }
  }, [createForm, createSupplier]);

  // ── Handlers: Edit ───────────────────────────────────────────
  const openEdit = (s: SupplierListDto) => {
    setSelectedSupplier(s);
    setEditForm({
      supplierID: s.supplierID,
      supplierName: s.supplierName,
      contactPerson: s.contactPerson ?? null,
      contactEmail: s.contactEmail ?? null,
      contactPhone: s.contactPhone ?? null,
      address: s.address ?? null,
      isActive: s.isActive,
    });
    setShowEditModal(true);
  };

  const handleUpdate = useCallback(async () => {
    if (!editForm) return;
    try {
      const result = await updateSupplier(editForm);
      if (result?.success) {
        addToast(result.message);
        setShowEditModal(false);
      }
    } catch (e: any) {
      addToast(e.message ?? 'حدث خطأ', 'danger');
    }
  }, [editForm, updateSupplier]);

  // ── Handlers: Delete ─────────────────────────────────────────
  const openDelete = (s: SupplierListDto) => {
    setSelectedSupplier(s);
    setShowDeleteModal(true);
  };

  const handleDelete = useCallback(async () => {
    if (!selectedSupplier) return;
    try {
      const result = await deleteSupplier(selectedSupplier.supplierID);
      if (result?.success) {
        addToast(result.message);
        setShowDeleteModal(false);
      }
    } catch (e: any) {
      addToast(e.message ?? 'حدث خطأ', 'danger');
    }
  }, [selectedSupplier, deleteSupplier]);

  // ── Handlers: Detail ─────────────────────────────────────────
  const openDetail = (s: SupplierListDto) => {
    setDetailId(s.supplierID);
    setShowDetailModal(true);
  };

  // ════════════════════════════════════════════════════════════════
  //  Render
  // ════════════════════════════════════════════════════════════════
  return (
    <div className="suppliers-page">
      {/* ── Toast Container ───────────────────────────────── */}
      <CToaster ref={toaster} placement="top-end">
        {toasts.map(t => (
          <CToast key={t.id} autohide visible color={t.color} className="text-white">
            <CToastHeader closeButton>
              <CIcon icon={t.color === 'success' ? cilCheckCircle : cilWarning} className="me-2" />
              <strong className="me-auto">
                {t.color === 'success' ? 'تم بنجاح' : 'تنبيه'}
              </strong>
            </CToastHeader>
            <CToastBody>{t.msg}</CToastBody>
          </CToast>
        ))}
      </CToaster>

      {/* ── Page Header ───────────────────────────────────── */}
      <div className="inv-page-header d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="inv-title mb-1">
            <i className="fas fa-truck me-2 text-primary" />
            إدارة الموردين
          </h2>
          <p className="text-muted small mb-0">إجمالي {totalCount} مورد</p>
        </div>
        {/* <CButton
          color="primary"
          className="inv-btn-add d-flex align-items-center gap-2"
          onClick={() => setShowCreateModal(true)}
        >
          <CIcon icon={cilPlus} />
          إضافة مورد جديد
        </CButton> */}<PermissionGuard permission={Permissions.Suppliers.Create}>
  <CButton
    color="primary"
    className="inv-btn-add d-flex align-items-center gap-2"
    onClick={() => setShowCreateModal(true)}
  >
    <CIcon icon={cilPlus} />
    إضافة مورد جديد
  </CButton>
</PermissionGuard>

      </div>

      {/* ── Filters Card ──────────────────────────────────── */}
      <CCard className="inv-filter-card mb-4 border-0 shadow-sm">
        <CCardBody>
          <CRow className="g-3 align-items-end">
            <CCol md={6}>
              <CInputGroup>
                <CInputGroupText className="bg-white border-end-0">
                  <CIcon icon={cilSearch} className="text-muted" />
                </CInputGroupText>
                <CFormInput
                  placeholder="بحث باسم المورد أو الشخص المسؤول أو الإيميل..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  className="border-start-0 ps-0"
                />
              </CInputGroup>
            </CCol>
            <CCol md={3}>
              <CFormSelect
                value={activeFilter === undefined ? '' : activeFilter ? 'true' : 'false'}
                onChange={e => {
                  const v = e.target.value;
                  setActiveFilter(v === '' ? undefined : v === 'true');
                  setPage(1);
                }}
              >
                <option value="true">النشطين فقط</option>
                <option value="false">غير النشطين</option>
                <option value="">الكل</option>
              </CFormSelect>
            </CCol>
            <CCol md={1}>
              <CButton color="light" onClick={() => { setSearch(''); setActiveFilter(true); setPage(1); }}>
                <CIcon icon={cilX} />
              </CButton>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      {/* ── Main Table Card ───────────────────────────────── */}
      <CCard className="inv-table-card border-0 shadow-sm">
        <CCardHeader className="inv-card-header d-flex justify-content-between align-items-center">
          <span className="fw-semibold">
            <CIcon icon={cilTruck} className="me-2 text-primary" />
            قائمة الموردين
          </span>
          <CButton color="light" size="sm" onClick={() => refetch()}>
            <CIcon icon={cilReload} />
          </CButton>
        </CCardHeader>
        <CCardBody className="p-0">
          {error && (
            <CAlert color="danger" className="m-3">
              فشل تحميل البيانات: {error.message}
            </CAlert>
          )}

          {loading ? (
            <div className="text-center py-5">
              <CSpinner color="primary" />
              <p className="text-muted mt-3">جاري التحميل...</p>
            </div>
          ) : (
            <CTable hover responsive className="inv-table mb-0">
              <CTableHead>
                <CTableRow className="inv-table-head-row">
                  <CTableHeaderCell>#</CTableHeaderCell>
                  <CTableHeaderCell>اسم المورد</CTableHeaderCell>
                  <CTableHeaderCell>الشخص المسؤول</CTableHeaderCell>
                  <CTableHeaderCell>الاتصال</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">عدد الأصناف</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">الحالة</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">إجراءات</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {suppliers.length === 0 ? (
                  <CTableRow>
                    <CTableDataCell colSpan={7} className="text-center py-5 text-muted">
                      <i className="fas fa-truck fa-3x d-block mb-3 opacity-25" />
                      لا يوجد موردون يطابقون البحث
                    </CTableDataCell>
                  </CTableRow>
                ) : (
                  suppliers.map((s, idx) => (
                    <CTableRow key={s.supplierID} className="inv-row">
                      <CTableDataCell className="text-muted small">
                        {(page - 1) * PAGE_SIZE + idx + 1}
                      </CTableDataCell>

                      <CTableDataCell>
                        <div className="d-flex align-items-center gap-2">
                          <div className="inv-supplier-avatar">
                            {s.supplierName.charAt(0)}
                          </div>
                          <div>
                            <div className="fw-semibold">{s.supplierName}</div>
                            {s.address && (
                              <small className="text-muted">
                                <i className="fas fa-location-dot me-1" />
                                {s.address}
                              </small>
                            )}
                          </div>
                        </div>
                      </CTableDataCell>

                      <CTableDataCell>
                        {s.contactPerson ?? <span className="text-muted">—</span>}
                      </CTableDataCell>

                      <CTableDataCell>
                        <div className="d-flex flex-column gap-1">
                          {s.contactPhone && (
                            <a href={`tel:${s.contactPhone}`} className="inv-contact-link">
                              <i className="fas fa-phone me-1" />
                              {s.contactPhone}
                            </a>
                          )}
                          {s.contactEmail && (
                            <a href={`mailto:${s.contactEmail}`} className="inv-contact-link">
                              <i className="fas fa-envelope me-1" />
                              {s.contactEmail}
                            </a>
                          )}
                          {!s.contactPhone && !s.contactEmail && (
                            <span className="text-muted">—</span>
                          )}
                        </div>
                      </CTableDataCell>

                      <CTableDataCell className="text-center">
                        <CBadge color="info" shape="rounded-pill" className="px-3">
                          {s.itemsCount} صنف
                        </CBadge>
                      </CTableDataCell>

                      <CTableDataCell className="text-center">
                        <CBadge
                          color={s.isActive ? 'success' : 'secondary'}
                          shape="rounded-pill"
                        >
                          {s.isActive ? 'نشط' : 'غير نشط'}
                        </CBadge>
                      </CTableDataCell>

                      <CTableDataCell className="text-center">
                        {/* <div className="d-flex justify-content-center gap-1">
                          <CButton
                            color="info"
                            variant="ghost"
                            size="sm"
                            title="عرض الأصناف"
                            onClick={() => openDetail(s)}
                          >
                            <i className="fas fa-eye" />
                          </CButton>
                          <CButton
                            color="warning"
                            variant="ghost"
                            size="sm"
                            title="تعديل"
                            onClick={() => openEdit(s)}
                          >
                            <CIcon icon={cilPencil} />
                          </CButton>
                          <CButton
                            color="danger"
                            variant="ghost"
                            size="sm"
                            title="حذف"
                            onClick={() => openDelete(s)}
                            disabled={s.itemsCount > 0}
                          >
                            <CIcon icon={cilTrash} />
                          </CButton>
                        </div> */}<div className="d-flex justify-content-center gap-1">
  <CButton
    color="info"
    variant="ghost"
    size="sm"
    title="عرض الأصناف"
    onClick={() => openDetail(s)}
  >
    <i className="fas fa-eye" />
  </CButton>
  <PermissionGuard permission={Permissions.Suppliers.Update}>
    <CButton
      color="warning"
      variant="ghost"
      size="sm"
      title="تعديل"
      onClick={() => openEdit(s)}
    >
      <CIcon icon={cilPencil} />
    </CButton>
  </PermissionGuard>
  <PermissionGuard permission={Permissions.Suppliers.Delete}>
    <CButton
      color="danger"
      variant="ghost"
      size="sm"
      title="حذف"
      onClick={() => openDelete(s)}
      disabled={s.itemsCount > 0}
    >
      <CIcon icon={cilTrash} />
    </CButton>
  </PermissionGuard>
</div>
                      </CTableDataCell>
                    </CTableRow>
                  ))
                )}
              </CTableBody>
            </CTable>
          )}

          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center px-3 py-3 border-top">
              <small className="text-muted">
                صفحة {page} من {totalPages} — إجمالي {totalCount} مورد
              </small>
              <CPagination size="sm">
                <CPaginationItem disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                  السابق
                </CPaginationItem>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const p = Math.max(1, page - 2) + i;
                  if (p > totalPages) return null;
                  return (
                    <CPaginationItem key={p} active={p === page} onClick={() => setPage(p)}>
                      {p}
                    </CPaginationItem>
                  );
                })}
                <CPaginationItem disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
                  التالي
                </CPaginationItem>
              </CPagination>
            </div>
          )}
        </CCardBody>
      </CCard>

      {/* ════════════════════════════════════════════════════
          CREATE MODAL
      ════════════════════════════════════════════════════ */}
      <CModal
        visible={showCreateModal}
        onClose={() => { setShowCreateModal(false); setCreateForm(emptyCreate); }}
        size="lg"
        alignment="center"
      >
        <CModalHeader className="inv-modal-header">
          <CModalTitle>
            <i className="fas fa-plus-circle me-2 text-primary" />
            إضافة مورد جديد
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="g-3">
              <CCol md={12}>
                <CFormLabel>اسم المورد <span className="text-danger">*</span></CFormLabel>
                <CFormInput
                  value={createForm.supplierName}
                  onChange={e => setCreateForm(f => ({ ...f, supplierName: e.target.value }))}
                  placeholder="مثال: شركة الأدوية المصرية"
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel>الشخص المسؤول</CFormLabel>
                <CFormInput
                  value={createForm.contactPerson ?? ''}
                  onChange={e => setCreateForm(f => ({
                    ...f, contactPerson: e.target.value || null,
                  }))}
                  placeholder="اسم المندوب"
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel>رقم الهاتف</CFormLabel>
                <CFormInput
                  value={createForm.contactPhone ?? ''}
                  onChange={e => setCreateForm(f => ({
                    ...f, contactPhone: e.target.value || null,
                  }))}
                  placeholder="01xxxxxxxxx"
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel>البريد الإلكتروني</CFormLabel>
                <CFormInput
                  type="email"
                  value={createForm.contactEmail ?? ''}
                  onChange={e => setCreateForm(f => ({
                    ...f, contactEmail: e.target.value || null,
                  }))}
                  placeholder="example@company.com"
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel>العنوان</CFormLabel>
                <CFormInput
                  value={createForm.address ?? ''}
                  onChange={e => setCreateForm(f => ({
                    ...f, address: e.target.value || null,
                  }))}
                  placeholder="المدينة، الحي..."
                />
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="light" onClick={() => setShowCreateModal(false)}>إلغاء</CButton>
          <CButton
            color="primary"
            onClick={handleCreate}
            disabled={creating || !createForm.supplierName}
          >
            {creating ? <CSpinner size="sm" className="me-2" /> : <CIcon icon={cilPlus} className="me-2" />}
            إضافة المورد
          </CButton>
        </CModalFooter>
      </CModal>

      {/* ════════════════════════════════════════════════════
          EDIT MODAL
      ════════════════════════════════════════════════════ */}
      <CModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        size="lg"
        alignment="center"
      >
        <CModalHeader className="inv-modal-header">
          <CModalTitle>
            <i className="fas fa-pencil me-2 text-warning" />
            تعديل المورد
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          {editForm && (
            <CForm>
              <CRow className="g-3">
                <CCol md={12}>
                  <CFormLabel>اسم المورد <span className="text-danger">*</span></CFormLabel>
                  <CFormInput
                    value={editForm.supplierName}
                    onChange={e => setEditForm(f => f ? { ...f, supplierName: e.target.value } : f)}
                  />
                </CCol>
                <CCol md={6}>
                  <CFormLabel>الشخص المسؤول</CFormLabel>
                  <CFormInput
                    value={editForm.contactPerson ?? ''}
                    onChange={e => setEditForm(f => f ? {
                      ...f, contactPerson: e.target.value || null,
                    } : f)}
                  />
                </CCol>
                <CCol md={6}>
                  <CFormLabel>رقم الهاتف</CFormLabel>
                  <CFormInput
                    value={editForm.contactPhone ?? ''}
                    onChange={e => setEditForm(f => f ? {
                      ...f, contactPhone: e.target.value || null,
                    } : f)}
                  />
                </CCol>
                <CCol md={6}>
                  <CFormLabel>البريد الإلكتروني</CFormLabel>
                  <CFormInput
                    type="email"
                    value={editForm.contactEmail ?? ''}
                    onChange={e => setEditForm(f => f ? {
                      ...f, contactEmail: e.target.value || null,
                    } : f)}
                  />
                </CCol>
                <CCol md={6}>
                  <CFormLabel>العنوان</CFormLabel>
                  <CFormInput
                    value={editForm.address ?? ''}
                    onChange={e => setEditForm(f => f ? {
                      ...f, address: e.target.value || null,
                    } : f)}
                  />
                </CCol>
                <CCol md={12}>
                  <CFormCheck
                    checked={editForm.isActive}
                    onChange={e => setEditForm(f => f ? { ...f, isActive: e.target.checked } : f)}
                    label="مورد نشط"
                  />
                </CCol>
              </CRow>
            </CForm>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="light" onClick={() => setShowEditModal(false)}>إلغاء</CButton>
          <CButton color="warning" onClick={handleUpdate} disabled={updating || !editForm?.supplierName}>
            {updating ? <CSpinner size="sm" className="me-2" /> : <CIcon icon={cilPencil} className="me-2" />}
            حفظ التعديلات
          </CButton>
        </CModalFooter>
      </CModal>

      {/* ════════════════════════════════════════════════════
          DELETE CONFIRM MODAL
      ════════════════════════════════════════════════════ */}
      <CModal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        alignment="center"
      >
        <CModalHeader>
          <CModalTitle className="text-danger">
            <CIcon icon={cilTrash} className="me-2" />
            تأكيد الحذف
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <p>
            هل أنت متأكد من حذف المورد{' '}
            <strong className="text-danger">"{selectedSupplier?.supplierName}"</strong>؟
          </p>
          {selectedSupplier && selectedSupplier.itemsCount > 0 && (
            <CAlert color="danger">
              <i className="fas fa-ban me-2" />
              لا يمكن الحذف — يوجد {selectedSupplier.itemsCount} صنف مرتبط بهذا المورد.
            </CAlert>
          )}
          {selectedSupplier && selectedSupplier.itemsCount === 0 && (
            <CAlert color="warning">
              <i className="fas fa-triangle-exclamation me-2" />
              الحذف ناعم — يمكن استرجاعه لاحقاً.
            </CAlert>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="light" onClick={() => setShowDeleteModal(false)}>إلغاء</CButton>
          {/* <CButton
            color="danger"
            onClick={handleDelete}
            disabled={deleting || (selectedSupplier?.itemsCount ?? 0) > 0}
          >
            {deleting ? <CSpinner size="sm" className="me-2" /> : <CIcon icon={cilTrash} className="me-2" />}
            نعم، احذف
          </CButton> */}<PermissionGuard permission={Permissions.Suppliers.Delete}>
  <CButton
    color="danger"
    onClick={handleDelete}
    disabled={deleting || (selectedSupplier?.itemsCount ?? 0) > 0}
  >
    {deleting ? <CSpinner size="sm" className="me-2" /> : <CIcon icon={cilTrash} className="me-2" />}
    نعم، احذف
  </CButton>
</PermissionGuard>

        </CModalFooter>
      </CModal>

      {/* ════════════════════════════════════════════════════
          DETAIL MODAL — Supplier + Items
      ════════════════════════════════════════════════════ */}
      <CModal
        visible={showDetailModal}
        onClose={() => { setShowDetailModal(false); setDetailId(0); }}
        size="xl"
        alignment="center"
      >
        <CModalHeader className="inv-modal-header">
          <CModalTitle>
            <i className="fas fa-truck me-2 text-info" />
            تفاصيل المورد
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          {detailLoading ? (
            <div className="text-center py-4">
              <CSpinner color="primary" />
            </div>
          ) : detailSupplier ? (
            <>
              {/* Supplier Info Grid */}
              <CRow className="g-3 mb-4">
                {[
                  { label: 'اسم المورد', value: detailSupplier.supplierName, icon: 'fa-building' },
                  { label: 'الشخص المسؤول', value: detailSupplier.contactPerson, icon: 'fa-user' },
                  { label: 'الهاتف', value: detailSupplier.contactPhone, icon: 'fa-phone' },
                  { label: 'البريد', value: detailSupplier.contactEmail, icon: 'fa-envelope' },
                  { label: 'العنوان', value: detailSupplier.address, icon: 'fa-location-dot' },
                  {
                    label: 'تاريخ الإضافة',
                    value: new Date(detailSupplier.createdAt).toLocaleDateString('ar-EG'),
                    icon: 'fa-calendar',
                  },
                ].map(({ label, value, icon }) => (
                  <CCol md={4} key={label}>
                    <div className="inv-detail-field">
                      <label className="inv-detail-label">
                        <i className={`fas ${icon} me-1`} />
                        {label}
                      </label>
                      <div className="inv-detail-value">{value ?? '—'}</div>
                    </div>
                  </CCol>
                ))}
              </CRow>

              {/* Items Table */}
              <h6 className="fw-semibold mb-3">
                <i className="fas fa-boxes-stacked me-2 text-primary" />
                أصناف المورد ({detailSupplier.items.length})
              </h6>
              {detailSupplier.items.length === 0 ? (
                <CAlert color="secondary">لا توجد أصناف مرتبطة بهذا المورد.</CAlert>
              ) : (
                <CTable striped responsive className="inv-table">
                  <CTableHead>
                    <CTableRow className="inv-table-head-row">
                      <CTableHeaderCell>الصنف</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">الكمية</CTableHeaderCell>
                      <CTableHeaderCell className="text-end">السعر</CTableHeaderCell>
                      <CTableHeaderCell className="text-end">القيمة</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">الحالة</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    {detailSupplier.items.map(item => (
                      <CTableRow key={item.itemID} className={item.isLowStock ? 'inv-row--low-stock' : ''}>
                        <CTableDataCell>
                          <div className="fw-semibold">{item.itemName}</div>
                          {item.description && (
                            <small className="text-muted">{item.description}</small>
                          )}
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <span className={item.isLowStock ? 'text-danger fw-bold' : ''}>
                            {item.quantity}
                          </span>
                          {item.isLowStock && (
                            <CBadge color="danger" className="ms-2">منخفض</CBadge>
                          )}
                        </CTableDataCell>
                        <CTableDataCell className="text-end">
                          {item.unitPrice.toLocaleString('ar-EG', { style: 'currency', currency: 'EGP' })}
                        </CTableDataCell>
                        <CTableDataCell className="text-end fw-semibold">
                          {item.totalValue.toLocaleString('ar-EG', { style: 'currency', currency: 'EGP' })}
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <CBadge color={item.isActive ? 'success' : 'secondary'} shape="rounded-pill">
                            {item.isActive ? 'نشط' : 'غير نشط'}
                          </CBadge>
                        </CTableDataCell>
                      </CTableRow>
                    ))}
                  </CTableBody>
                </CTable>
              )}
            </>
          ) : (
            <CAlert color="warning">لم يتم العثور على المورد.</CAlert>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="light" onClick={() => { setShowDetailModal(false); setDetailId(0); }}>
            إغلاق
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  );
};

export default SuppliersPage;
