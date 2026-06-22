import React, { useState, useCallback, useRef, useMemo  } from 'react';
import {
  CCard, CCardBody, CCardHeader,
  CTable, CTableHead, CTableBody, CTableRow, CTableHeaderCell, CTableDataCell,
  CBadge, CButton, CFormInput, CFormSelect, CFormCheck,
  CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter,
  CSpinner, CAlert, CPagination, CPaginationItem,
  CRow, CCol, CInputGroup, CInputGroupText,
  CForm, CFormLabel, CFormTextarea,
  CToast, CToastBody, CToastHeader, CToaster,
  CButtonGroup,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import {
  cilPlus, cilPencil, cilTrash, cilSearch, cilReload,
  cilWarning, cilCheckCircle, cilX, cilList, cilGrid,
} from '@coreui/icons';
import '@fontsource/cairo/400.css';
import '@fontsource/cairo/600.css';
import '@fontsource/cairo/700.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './services.css';
import { CreateServiceInput, ServiceListDto, UpdateServiceInput } from './Services';
import { useServiceCategories, useServiceMutations, useServices } from './Useservices';
import PermissionGuard from '../Login/auth/PermissionGuard';
import { Permissions } from '../Login/auth/permissions';
 // ════════════════════════════════════════════════════════════════
//  ServicesPage
// ════════════════════════════════════════════════════════════════
const ServicesPage: React.FC = () => {

  // ── View & Filter State ───────────────────────────────────────
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeOnly, setActiveOnly] = useState(true);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  // ── Modal State ───────────────────────────────────────────────
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceListDto | null>(null);

  // ── Form State ────────────────────────────────────────────────
  const emptyCreate: CreateServiceInput = {
    serviceName: '', defaultPrice: 0, category: null, description: null,
  };
  const [createForm, setCreateForm] = useState<CreateServiceInput>(emptyCreate);
  const [editForm, setEditForm] = useState<UpdateServiceInput | null>(null);

  // ── Toast ─────────────────────────────────────────────────────
  const toaster = useRef<HTMLDivElement>(null);
  const [toasts, setToasts] = useState<Array<{ id: number; msg: string; color: string }>>([]);
  const addToast = (msg: string, color = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, color }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  // ── Data ──────────────────────────────────────────────────────
  const { services: allServices, loading, error, refetch } = useServices(activeOnly);
  const availableCategories = useServiceCategories();
  const { createService, updateService, deleteService, creating, updating, deleting } = useServiceMutations();

  // ── Client-side filter + paginate ─────────────────────────────
  const filtered = useMemo(() => {
    return allServices.filter(s => {
      const matchSearch = !search ||
        s.serviceName.toLowerCase().includes(search.toLowerCase()) ||
        (s.description ?? '').toLowerCase().includes(search.toLowerCase());
      const matchCat = !categoryFilter || s.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [allServices, search, categoryFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ── KPIs ──────────────────────────────────────────────────────
  const totalActive = allServices.filter(s => s.isActive).length;
  const avgPrice = allServices.length
    ? allServices.reduce((s, x) => s + x.defaultPrice, 0) / allServices.length
    : 0;
  const uniqueCategories = new Set(allServices.map(s => s.category).filter(Boolean)).size;

  // ── Handlers: Create ─────────────────────────────────────────
  const handleCreate = useCallback(async () => {
    try {
      const result = await createService(createForm);
      if (result?.success) {
        addToast(result.message);
        setShowCreateModal(false);
        setCreateForm(emptyCreate);
      } else {
        addToast(result?.message ?? 'فشل الإنشاء', 'danger');
      }
    } catch (e: any) {
      addToast(e.message ?? 'حدث خطأ', 'danger');
    }
  }, [createForm, createService]);

  // ── Handlers: Edit ───────────────────────────────────────────
  const openEdit = (s: ServiceListDto) => {
    setSelectedService(s);
    setEditForm({
      serviceID: s.serviceID,
      serviceName: s.serviceName,
      defaultPrice: s.defaultPrice,
      category: s.category ?? null,
      description: s.description ?? null,
      isActive: s.isActive,
    });
    setShowEditModal(true);
  };

  const handleUpdate = useCallback(async () => {
    if (!editForm) return;
    try {
      const result = await updateService(editForm);
      if (result?.success) {
        addToast(result.message);
        setShowEditModal(false);
      } else {
        addToast(result?.message ?? 'فشل التعديل', 'danger');
      }
    } catch (e: any) {
      addToast(e.message ?? 'حدث خطأ', 'danger');
    }
  }, [editForm, updateService]);

  // ── Handlers: Delete ─────────────────────────────────────────
  const openDelete = (s: ServiceListDto) => {
    setSelectedService(s);
    setShowDeleteModal(true);
  };

  const handleDelete = useCallback(async () => {
    if (!selectedService) return;
    try {
      const result = await deleteService(selectedService.serviceID);
      if (result?.success) {
        addToast(result.message);
        setShowDeleteModal(false);
      } else {
        addToast(result?.message ?? 'فشل الحذف', 'danger');
      }
    } catch (e: any) {
      addToast(e.message ?? 'حدث خطأ', 'danger');
    }
  }, [selectedService, deleteService]);

  // ── Reset filters ─────────────────────────────────────────────
  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('');
    setActiveOnly(true);
    setPage(1);
  };

  // ════════════════════════════════════════════════════════════════
  //  Render
  // ════════════════════════════════════════════════════════════════
  return (
    <div className="services-page">

      {/* ── Toast ─────────────────────────────────────────── */}
      <CToaster ref={toaster} placement="top-end">
        {toasts.map(t => (
          <CToast key={t.id} autohide visible color={t.color} className="text-white">
            <CToastHeader closeButton>
              <CIcon icon={t.color === 'success' ? cilCheckCircle : cilWarning} className="me-2" />
              <strong className="me-auto">{t.color === 'success' ? 'تم بنجاح' : 'تنبيه'}</strong>
            </CToastHeader>
            <CToastBody>{t.msg}</CToastBody>
          </CToast>
        ))}
      </CToaster>

      {/* ── Page Header ───────────────────────────────────── */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="svc-title mb-1">
            <i className="fas fa-stethoscope me-2 text-primary" />
            إدارة الخدمات
          </h2>
          <p className="text-muted small mb-0">إجمالي {allServices.length} خدمة</p>
        </div>
        {/* <CButton
          color="primary"
          className="svc-btn-add d-flex align-items-center gap-2"
          onClick={() => setShowCreateModal(true)}
        >
          <CIcon icon={cilPlus} />
          إضافة خدمة
        </CButton> */}
        <PermissionGuard permission={Permissions.Services.Create}>
  <CButton
    color="primary"
    className="svc-btn-add d-flex align-items-center gap-2"
    onClick={() => setShowCreateModal(true)}
  >
    <CIcon icon={cilPlus} />
    إضافة خدمة
  </CButton>
</PermissionGuard>

      </div>

      {/* ── KPI Strip ─────────────────────────────────────── */}
      <CRow className="g-3 mb-4">
        {[
          { icon: 'fa-list-check', label: 'إجمالي الخدمات', value: allServices.length, color: 'text-primary' },
          { icon: 'fa-circle-check', label: 'خدمات نشطة', value: totalActive, color: 'text-success' },
          { icon: 'fa-tags', label: 'الفئات', value: uniqueCategories, color: 'text-info' },
          {
            icon: 'fa-egyptian-pound-sign', label: 'متوسط السعر',
            value: avgPrice.toLocaleString('ar-EG', { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 }),
            color: 'text-warning',
          },
        ].map((k, i) => (
          <CCol key={i} xs={6} md={3}>
            <div className="svc-kpi-strip d-flex align-items-center gap-3">
              <i className={`fas ${k.icon} fa-xl ${k.color}`} />
              <div>
                <div className="svc-kpi-value">{k.value}</div>
                <div className="svc-kpi-label">{k.label}</div>
              </div>
            </div>
          </CCol>
        ))}
      </CRow>

      {/* ── Filter Card ───────────────────────────────────── */}
      <CCard className="svc-filter-card mb-4 border-0 shadow-sm">
        <CCardBody>
          <CRow className="g-3 align-items-end">
            <CCol md={4}>
              <CInputGroup>
                <CInputGroupText className="bg-white border-end-0">
                  <CIcon icon={cilSearch} className="text-muted" />
                </CInputGroupText>
                <CFormInput
                  placeholder="بحث باسم الخدمة أو الوصف..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  className="border-start-0 ps-0"
                />
              </CInputGroup>
            </CCol>

            <CCol md={3}>
              <CFormSelect
                value={categoryFilter}
                onChange={e => { setCategoryFilter(e.target.value); setPage(1); }}
              >
                <option value="">كل الفئات</option>
               {availableCategories.map(c => (
  <option key={c.categoryID} value={c.categoryName}>{c.categoryName}</option>
))}

              </CFormSelect>
            </CCol>

            <CCol md={2}>
              <div className="d-flex align-items-center gap-2">
                <CFormCheck
                  id="activeOnly"
                  checked={activeOnly}
                  onChange={e => { setActiveOnly(e.target.checked); setPage(1); }}
                  label="النشطة فقط"
                />
              </div>
            </CCol>

            <CCol md={2} className="d-flex gap-2">
              <CButton color="light" onClick={resetFilters} title="إعادة ضبط">
                <CIcon icon={cilX} />
              </CButton>
              <CButton color="light" onClick={() => refetch()} title="تحديث">
                <CIcon icon={cilReload} />
              </CButton>
            </CCol>

            <CCol md={1} className="text-end">
              <CButtonGroup className="svc-view-toggle">
                <CButton
                  color={viewMode === 'table' ? 'primary' : 'light'}
                  onClick={() => setViewMode('table')}
                  title="جدول"
                >
                  <CIcon icon={cilList} />
                </CButton>
                <CButton
                  color={viewMode === 'grid' ? 'primary' : 'light'}
                  onClick={() => setViewMode('grid')}
                  title="بطاقات"
                >
                  <CIcon icon={cilGrid} />
                </CButton>
              </CButtonGroup>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      {/* ── Error ─────────────────────────────────────────── */}
      {error && (
        <CAlert color="danger" className="mb-3">
          <CIcon icon={cilWarning} className="me-2" />
          فشل تحميل البيانات: {error.message}
        </CAlert>
      )}

      {/* ══════════════════════════════════════════════════════
          TABLE VIEW
      ══════════════════════════════════════════════════════ */}
      {viewMode === 'table' && (
        <CCard className="svc-table-card border-0 shadow-sm">
          <CCardHeader className="bg-white border-bottom d-flex justify-content-between align-items-center py-3 px-4">
            <span className="fw-semibold">
              <i className="fas fa-list me-2 text-primary" />
              قائمة الخدمات
            </span>
            <small className="text-muted">{filtered.length} نتيجة</small>
          </CCardHeader>
          <CCardBody className="p-0">
            {loading ? (
              <div className="svc-loading">
                <CSpinner color="primary" />
                <p className="text-muted mt-3">جاري التحميل...</p>
              </div>
            ) : (
              <CTable hover responsive className="svc-table mb-0">
                <CTableHead>
                  <CTableRow className="svc-table-head-row">
                    <CTableHeaderCell>#</CTableHeaderCell>
                    <CTableHeaderCell>اسم الخدمة</CTableHeaderCell>
                    <CTableHeaderCell>الفئة</CTableHeaderCell>
                    <CTableHeaderCell className="text-end">السعر الافتراضي</CTableHeaderCell>
                    <CTableHeaderCell>الوصف</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">الحالة</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">إجراءات</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {paged.length === 0 ? (
                    <CTableRow>
                      <CTableDataCell colSpan={7} className="text-center py-5 text-muted">
                        <i className="fas fa-stethoscope fa-3x d-block mb-3 opacity-25" />
                        لا توجد خدمات تطابق البحث
                      </CTableDataCell>
                    </CTableRow>
                  ) : (
                    paged.map((s, idx) => (
                      <CTableRow
                        key={s.serviceID}
                        className={`svc-row ${!s.isActive ? 'svc-inactive-row' : ''}`}
                      >
                        <CTableDataCell className="text-muted small">
                          {(page - 1) * PAGE_SIZE + idx + 1}
                        </CTableDataCell>

                        <CTableDataCell>
                          <div className="d-flex align-items-center gap-2">
                            <div className="svc-card-icon" style={{ width: 34, height: 34, fontSize: '.8rem' }}>
                              <i className="fas fa-stethoscope" />
                            </div>
                            <span className="fw-semibold">{s.serviceName}</span>
                          </div>
                        </CTableDataCell>

                        <CTableDataCell>
                          {s.category ? (
                            <span className="svc-category-badge">
                              <i className="fas fa-tag" />
                              {s.category}
                            </span>
                          ) : <span className="text-muted">—</span>}
                        </CTableDataCell>

                        <CTableDataCell className="text-end">
                          <span className="svc-price">
                            {s.defaultPrice.toLocaleString('ar-EG', { style: 'currency', currency: 'EGP' })}
                          </span>
                        </CTableDataCell>

                        <CTableDataCell>
                          <small className="text-muted">{s.description ?? '—'}</small>
                        </CTableDataCell>

                        <CTableDataCell className="text-center">
                          <CBadge color={s.isActive ? 'success' : 'secondary'} shape="rounded-pill">
                            {s.isActive ? 'نشط' : 'غير نشط'}
                          </CBadge>
                        </CTableDataCell>

                        <CTableDataCell className="text-center">
                         <div className="d-flex justify-content-center gap-1">
  <PermissionGuard permission={Permissions.Services.Update}>
    <CButton color="warning" variant="ghost" size="sm" onClick={() => openEdit(s)} title="تعديل">
      <CIcon icon={cilPencil} />
    </CButton>
  </PermissionGuard>
  <PermissionGuard permission={Permissions.Services.Delete}>
    <CButton color="danger" variant="ghost" size="sm" onClick={() => openDelete(s)} title="حذف">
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
          </CCardBody>
        </CCard>
      )}

      {/* ══════════════════════════════════════════════════════
          GRID VIEW
      ══════════════════════════════════════════════════════ */}
      {viewMode === 'grid' && (
        loading ? (
          <div className="svc-loading">
            <CSpinner color="primary" />
            <p className="text-muted mt-3">جاري التحميل...</p>
          </div>
        ) : paged.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="fas fa-stethoscope fa-3x d-block mb-3 opacity-25" />
            لا توجد خدمات
          </div>
        ) : (
          <CRow className="g-3">
            {paged.map(s => (
              <CCol key={s.serviceID} xs={12} sm={6} lg={4} xl={3}>
                <CCard className={`svc-card ${!s.isActive ? 'svc-inactive-row' : ''}`}>
                  <CCardBody className="p-3">
                    <div className="d-flex align-items-start gap-3 mb-2">
                      <div className="svc-card-icon">
                        <i className="fas fa-stethoscope" />
                      </div>
                      <div className="flex-grow-1 overflow-hidden">
                        <div className="svc-card-name text-truncate">{s.serviceName}</div>
                        <div className="svc-card-category">{s.category ?? 'بدون فئة'}</div>
                      </div>
                      <CBadge color={s.isActive ? 'success' : 'secondary'} shape="rounded-pill">
                        {s.isActive ? 'نشط' : 'موقف'}
                      </CBadge>
                    </div>

                    {s.description && (
                      <p className="svc-card-desc mb-2">{s.description}</p>
                    )}

                    <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                      <span className="svc-card-price">
                        {s.defaultPrice.toLocaleString('ar-EG', { style: 'currency', currency: 'EGP' })}
                      </span>
                      <div className="d-flex gap-1">
  <PermissionGuard permission={Permissions.Services.Update}>
    <CButton color="warning" variant="ghost" size="sm" onClick={() => openEdit(s)}>
      <CIcon icon={cilPencil} />
    </CButton>
  </PermissionGuard>
  <PermissionGuard permission={Permissions.Services.Delete}>
    <CButton color="danger" variant="ghost" size="sm" onClick={() => openDelete(s)}>
      <CIcon icon={cilTrash} />
    </CButton>
  </PermissionGuard>
</div>

                    </div>
                  </CCardBody>
                </CCard>
              </CCol>
            ))}
          </CRow>
        )
      )}

      {/* ── Pagination ─────────────────────────────────────── */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-4">
          <small className="text-muted">
            صفحة {page} من {totalPages} — {filtered.length} خدمة
          </small>
          <CPagination size="sm">
            <CPaginationItem disabled={page === 1} onClick={() => setPage(p => p - 1)}>السابق</CPaginationItem>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, page - 2) + i;
              if (p > totalPages) return null;
              return (
                <CPaginationItem key={p} active={p === page} onClick={() => setPage(p)}>{p}</CPaginationItem>
              );
            })}
            <CPaginationItem disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>التالي</CPaginationItem>
          </CPagination>
        </div>
      )}

      {/* ════════════════════════════════════════════════════
          CREATE MODAL
      ════════════════════════════════════════════════════ */}
      <CModal visible={showCreateModal} onClose={() => { setShowCreateModal(false); setCreateForm(emptyCreate); }} alignment="center" size="lg">
        <CModalHeader className="svc-modal-header">
          <CModalTitle>
            <i className="fas fa-plus-circle me-2 text-primary" />
            إضافة خدمة جديدة
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="g-3">
              <CCol md={7}>
                <CFormLabel>اسم الخدمة <span className="text-danger">*</span></CFormLabel>
                <CFormInput
                  value={createForm.serviceName}
                  onChange={e => setCreateForm(f => ({ ...f, serviceName: e.target.value }))}
                  placeholder="مثال: كشف عيون"
                />
              </CCol>
              <CCol md={5}>
                <CFormLabel>السعر الافتراضي <span className="text-danger">*</span></CFormLabel>
                <CInputGroup>
                  <CFormInput
                    type="number"
                    min={0}
                    step="0.5"
                    value={createForm.defaultPrice}
                    onChange={e => setCreateForm(f => ({ ...f, defaultPrice: Number(e.target.value) }))}
                  />
                  <CInputGroupText>ج.م</CInputGroupText>
                </CInputGroup>
              </CCol>
              <CCol md={6}>
                <CFormLabel>الفئة</CFormLabel>
                <CFormSelect
                  value={createForm.category ?? ''}
                  onChange={e => setCreateForm(f => ({ ...f, category: e.target.value || null }))}
                >
                  <option value="">بدون فئة</option>
{availableCategories.map(c => (
  <option key={c.categoryID} value={c.categoryName}>{c.categoryName}</option>
))}
                </CFormSelect>
              </CCol>
              <CCol md={12}>
                <CFormLabel>الوصف</CFormLabel>
                <CFormTextarea
                  rows={3}
                  value={createForm.description ?? ''}
                  onChange={e => setCreateForm(f => ({ ...f, description: e.target.value || null }))}
                  placeholder="وصف اختياري..."
                />
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="light" onClick={() => setShowCreateModal(false)}>إلغاء</CButton>
<PermissionGuard permission={Permissions.Services.Create}>
  <CButton color="primary" onClick={handleCreate} disabled={creating || !createForm.serviceName}>
    {creating ? <CSpinner size="sm" className="me-2" /> : <CIcon icon={cilPlus} className="me-2" />}
    إضافة الخدمة
  </CButton>
</PermissionGuard>
        </CModalFooter>
      </CModal>

      {/* ════════════════════════════════════════════════════
          EDIT MODAL
      ════════════════════════════════════════════════════ */}
      <CModal visible={showEditModal} onClose={() => setShowEditModal(false)} alignment="center" size="lg">
        <CModalHeader className="svc-modal-header">
          <CModalTitle>
            <i className="fas fa-pencil me-2 text-warning" />
            تعديل الخدمة
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          {editForm && (
            <CForm>
              <CRow className="g-3">
                <CCol md={7}>
                  <CFormLabel>اسم الخدمة <span className="text-danger">*</span></CFormLabel>
                  <CFormInput
                    value={editForm.serviceName}
                    onChange={e => setEditForm(f => f ? { ...f, serviceName: e.target.value } : f)}
                  />
                </CCol>
                <CCol md={5}>
                  <CFormLabel>السعر الافتراضي</CFormLabel>
                  <CInputGroup>
                    <CFormInput
                      type="number"
                      min={0}
                      step="0.5"
                      value={editForm.defaultPrice}
                      onChange={e => setEditForm(f => f ? { ...f, defaultPrice: Number(e.target.value) } : f)}
                    />
                    <CInputGroupText>ج.م</CInputGroupText>
                  </CInputGroup>
                </CCol>
                <CCol md={6}>
                  <CFormLabel>الفئة</CFormLabel>
                  <CFormSelect
                    value={editForm.category ?? ''}
                    onChange={e => setEditForm(f => f ? { ...f, category: e.target.value || null } : f)}
                  >
                    <option value="">بدون فئة</option>
{availableCategories.map(c => (
  <option key={c.categoryID} value={c.categoryName}>{c.categoryName}</option>
))}
                  </CFormSelect>
                </CCol>
                <CCol md={3} className="d-flex align-items-end pb-1">
                  <CFormCheck
                    checked={editForm.isActive}
                    onChange={e => setEditForm(f => f ? { ...f, isActive: e.target.checked } : f)}
                    label="نشط"
                  />
                </CCol>
                <CCol md={12}>
                  <CFormLabel>الوصف</CFormLabel>
                  <CFormTextarea
                    rows={3}
                    value={editForm.description ?? ''}
                    onChange={e => setEditForm(f => f ? { ...f, description: e.target.value || null } : f)}
                  />
                </CCol>
              </CRow>
            </CForm>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="light" onClick={() => setShowEditModal(false)}>إلغاء</CButton>
          <CButton color="warning" onClick={handleUpdate} disabled={updating || !editForm?.serviceName}>
            {updating ? <CSpinner size="sm" className="me-2" /> : <CIcon icon={cilPencil} className="me-2" />}
            حفظ التعديلات
          </CButton>
        </CModalFooter>
      </CModal>

      {/* ════════════════════════════════════════════════════
          DELETE MODAL
      ════════════════════════════════════════════════════ */}
      <CModal visible={showDeleteModal} onClose={() => setShowDeleteModal(false)} alignment="center">
        <CModalHeader>
          <CModalTitle className="text-danger">
            <CIcon icon={cilTrash} className="me-2" />
            تأكيد الحذف
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <p>
            هل أنت متأكد من حذف الخدمة{' '}
            <strong className="text-danger">"{selectedService?.serviceName}"</strong>؟
          </p>
          <CAlert color="warning">
            <i className="fas fa-triangle-exclamation me-2" />
            الحذف ناعم — يمكن استرجاعها لاحقاً.
          </CAlert>
        </CModalBody>
        <CModalFooter>
          <CButton color="light" onClick={() => setShowDeleteModal(false)}>إلغاء</CButton>
         <PermissionGuard permission={Permissions.Services.Delete}>
  <CButton color="danger" onClick={handleDelete} disabled={deleting}>
    {deleting ? <CSpinner size="sm" className="me-2" /> : <CIcon icon={cilTrash} className="me-2" />}
    نعم، احذف
  </CButton>
</PermissionGuard>

        </CModalFooter>
      </CModal>

    </div>
  );
};

export default ServicesPage;