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
} from '@coreui/react';
import '@fontsource/cairo/300.css';
import '@fontsource/cairo/400.css';
import '@fontsource/cairo/500.css';
import '@fontsource/cairo/600.css';
import '@fontsource/cairo/700.css';
import '@fontsource/tajawal/300.css';
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/500.css';
import '@fontsource/tajawal/700.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import CIcon from '@coreui/icons-react';
import {
  cilPlus, cilPencil, cilTrash, cilSearch, cilReload,
  cilArrowBottom, cilArrowTop, cilWarning, cilCheckCircle,
  cilFilter, cilX,
} from '@coreui/icons';
import { AdjustQuantityInput, CreateInventoryItemInput, InventoryItemDto, UpdateInventoryItemInput } from './Inventory.types';
import { useActiveSuppliers } from '../Suppliers/useSuppliers';
import { useInventoryItems, useInventoryMutations } from './useInventory';

 
// ════════════════════════════════════════════════════════════════
//  InventoryPage
// ════════════════════════════════════════════════════════════════
const InventoryPage: React.FC = () => {
  // ── Filter State ─────────────────────────────────────────────
  const [search, setSearch] = useState('');
  const [supplierFilter, setSupplierFilter] = useState<number | undefined>();
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>(true);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 15;

  // ── Modal State ───────────────────────────────────────────────
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItemDto | null>(null);

  // ── Form State ────────────────────────────────────────────────
  const emptyCreate: CreateInventoryItemInput = {
    itemName: '', description: null, quantity: 0,
    unitPrice: 0, supplierID: null, lowStockThreshold: 5,
  };
  const [createForm, setCreateForm] = useState<CreateInventoryItemInput>(emptyCreate);
  const [editForm, setEditForm] = useState<UpdateInventoryItemInput | null>(null);
  const [adjustForm, setAdjustForm] = useState<{ delta: string; reason: string }>({
    delta: '', reason: '',
  });

  // ── Toast ─────────────────────────────────────────────────────
  const toaster = useRef<HTMLDivElement>(null);
  const [toasts, setToasts] = useState<Array<{ id: number; msg: string; color: string }>>([]);
  const addToast = (msg: string, color = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, color }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  // ── Data Hooks ────────────────────────────────────────────────
  const { items, totalCount, totalPages, loading, error, refetch } = useInventoryItems({
    search: search || null,
    supplierID: supplierFilter ?? null,
    isActive: activeFilter ?? null,
    lowStockOnly: lowStockOnly || null,
    page,
    pageSize: PAGE_SIZE,
  });

  const { suppliers: activeSuppliers } = useActiveSuppliers();
  const {
    createItem, updateItem, adjustQuantity, deleteItem,
    creating, updating, adjusting, deleting,
  } = useInventoryMutations();

  // ── Handlers: Create ─────────────────────────────────────────
  const handleCreate = useCallback(async () => {
    try {
      const result = await createItem(createForm);
      if (result?.success) {
        addToast(result.message);
        setShowCreateModal(false);
        setCreateForm(emptyCreate);
      }
    } catch (e: any) {
      addToast(e.message ?? 'حدث خطأ', 'danger');
    }
  }, [createForm, createItem]);

  // ── Handlers: Edit ───────────────────────────────────────────
  const openEdit = (item: InventoryItemDto) => {
    setSelectedItem(item);
    setEditForm({
      itemID: item.itemID,
      itemName: item.itemName,
      description: item.description ?? null,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      supplierID: item.supplierID ?? null,
      isActive: item.isActive,
      lowStockThreshold: 5,
    });
    setShowEditModal(true);
  };

  const handleUpdate = useCallback(async () => {
    if (!editForm) return;
    try {
      const result = await updateItem(editForm);
      if (result?.success) {
        addToast(result.message);
        setShowEditModal(false);
      }
    } catch (e: any) {
      addToast(e.message ?? 'حدث خطأ', 'danger');
    }
  }, [editForm, updateItem]);

  // ── Handlers: Adjust Qty ─────────────────────────────────────
  const openAdjust = (item: InventoryItemDto) => {
    setSelectedItem(item);
    setAdjustForm({ delta: '', reason: '' });
    setShowAdjustModal(true);
  };

  const handleAdjust = useCallback(async () => {
    if (!selectedItem) return;
    const delta = parseInt(adjustForm.delta);
    if (isNaN(delta) || delta === 0) {
      addToast('أدخل كمية صحيحة مختلفة عن صفر', 'warning');
      return;
    }
    if (!adjustForm.reason.trim()) {
      addToast('سبب التعديل مطلوب', 'warning');
      return;
    }
    try {
      const input: AdjustQuantityInput = {
        itemID: selectedItem.itemID,
        delta,
        reason: adjustForm.reason,
      };
      const result = await adjustQuantity(input);
      if (result?.success) {
        addToast(result.message);
        setShowAdjustModal(false);
      }
    } catch (e: any) {
      addToast(e.message ?? 'حدث خطأ', 'danger');
    }
  }, [selectedItem, adjustForm, adjustQuantity]);

  // ── Handlers: Delete ─────────────────────────────────────────
  const openDelete = (item: InventoryItemDto) => {
    setSelectedItem(item);
    setShowDeleteModal(true);
  };

  const handleDelete = useCallback(async () => {
    if (!selectedItem) return;
    try {
      const result = await deleteItem(selectedItem.itemID);
      if (result?.success) {
        addToast(result.message);
        setShowDeleteModal(false);
      }
    } catch (e: any) {
      addToast(e.message ?? 'حدث خطأ', 'danger');
    }
  }, [selectedItem, deleteItem]);

  // ── Reset filters ─────────────────────────────────────────────
  const resetFilters = () => {
    setSearch('');
    setSupplierFilter(undefined);
    setActiveFilter(true);
    setLowStockOnly(false);
    setPage(1);
  };

  // ════════════════════════════════════════════════════════════════
  //  Render
  // ════════════════════════════════════════════════════════════════
  return (
    <div className="inventory-page">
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
            <i className="fas fa-boxes-stacked me-2 text-primary" />
            إدارة المخزون
          </h2>
          <p className="text-muted small mb-0">
            إجمالي {totalCount} صنف
          </p>
        </div>
        <CButton
          color="primary"
          className="inv-btn-add d-flex align-items-center gap-2"
          onClick={() => setShowCreateModal(true)}
        >
          <CIcon icon={cilPlus} />
          إضافة صنف جديد
        </CButton>
      </div>

      {/* ── Filters Card ──────────────────────────────────── */}
      <CCard className="inv-filter-card mb-4 border-0 shadow-sm">
        <CCardBody>
          <CRow className="g-3 align-items-end">
            <CCol md={4}>
              <CInputGroup>
                <CInputGroupText className="bg-white border-end-0">
                  <CIcon icon={cilSearch} className="text-muted" />
                </CInputGroupText>
                <CFormInput
                  placeholder="بحث باسم الصنف أو الوصف..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  className="border-start-0 ps-0"
                />
              </CInputGroup>
            </CCol>

            <CCol md={3}>
              <CFormSelect
                value={supplierFilter ?? ''}
                onChange={e => {
                  setSupplierFilter(e.target.value ? Number(e.target.value) : undefined);
                  setPage(1);
                }}
              >
                <option value="">كل الموردين</option>
                {activeSuppliers.map(s => (
                  <option key={s.supplierID} value={s.supplierID}>{s.supplierName}</option>
                ))}
              </CFormSelect>
            </CCol>

            <CCol md={2}>
              <CFormSelect
                value={activeFilter === undefined ? '' : activeFilter ? 'true' : 'false'}
                onChange={e => {
                  const v = e.target.value;
                  setActiveFilter(v === '' ? undefined : v === 'true');
                  setPage(1);
                }}
              >
                <option value="true">النشطة فقط</option>
                <option value="false">غير النشطة</option>
                <option value="">الكل</option>
              </CFormSelect>
            </CCol>

            <CCol md={2}>
              <div className="d-flex align-items-center gap-2 h-100">
                <CFormCheck
                  id="lowStockOnly"
                  checked={lowStockOnly}
                  onChange={e => { setLowStockOnly(e.target.checked); setPage(1); }}
                  label="مخزون منخفض فقط"
                />
              </div>
            </CCol>

            <CCol md={1} className="text-end">
              <CButton
                color="light"
                title="إعادة ضبط الفلاتر"
                onClick={resetFilters}
              >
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
            <CIcon icon={cilFilter} className="me-2 text-primary" />
            قائمة الأصناف
          </span>
          <CButton color="light" size="sm" onClick={() => refetch()} title="تحديث">
            <CIcon icon={cilReload} />
          </CButton>
        </CCardHeader>
        <CCardBody className="p-0">
          {error && (
            <CAlert color="danger" className="m-3">
              <CIcon icon={cilWarning} className="me-2" />
              فشل تحميل البيانات: {error.message}
            </CAlert>
          )}

          {loading ? (
            <div className="inv-loading-state text-center py-5">
              <CSpinner color="primary" />
              <p className="text-muted mt-3">جاري التحميل...</p>
            </div>
          ) : (
            <CTable hover responsive className="inv-table mb-0">
              <CTableHead>
                <CTableRow className="inv-table-head-row">
                  <CTableHeaderCell>#</CTableHeaderCell>
                  <CTableHeaderCell>اسم الصنف</CTableHeaderCell>
                  <CTableHeaderCell>المورد</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">الكمية</CTableHeaderCell>
                  <CTableHeaderCell className="text-end">سعر الوحدة</CTableHeaderCell>
                  <CTableHeaderCell className="text-end">القيمة الكلية</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">الحالة</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">إجراءات</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {items.length === 0 ? (
                  <CTableRow>
                    <CTableDataCell colSpan={8} className="text-center py-5 text-muted">
                      <i className="fas fa-box-open fa-3x d-block mb-3 opacity-25" />
                      لا توجد أصناف تطابق الفلتر
                    </CTableDataCell>
                  </CTableRow>
                ) : (
items.map((item: InventoryItemDto, idx: number) => (                    <CTableRow
                      key={item.itemID}
                      className={`inv-row ${item.isLowStock ? 'inv-row--low-stock' : ''}`}
                    >
                      <CTableDataCell className="text-muted small">
                        {(page - 1) * PAGE_SIZE + idx + 1}
                      </CTableDataCell>

                      <CTableDataCell>
                        <div className="d-flex align-items-center gap-2">
                          <div className="inv-item-icon">
                            <i className="fas fa-cube" />
                          </div>
                          <div>
                            <div className="fw-semibold">{item.itemName}</div>
                            {item.description && (
                              <small className="text-muted">{item.description}</small>
                            )}
                          </div>
                        </div>
                      </CTableDataCell>

                      <CTableDataCell>
                        {item.supplierName ? (
                          <span className="inv-supplier-badge">
                            <i className="fas fa-truck me-1" />
                            {item.supplierName}
                          </span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </CTableDataCell>

                      <CTableDataCell className="text-center">
                        <div className="d-flex align-items-center justify-content-center gap-1">
                          <span className={`fw-bold ${item.isLowStock ? 'text-danger' : 'text-success'}`}>
                            {item.quantity}
                          </span>
                          {item.isLowStock && (
                            <CBadge color="danger" shape="rounded-pill" className="ms-1">
                              <i className="fas fa-triangle-exclamation me-1" />
                              منخفض
                            </CBadge>
                          )}
                        </div>
                      </CTableDataCell>

                      <CTableDataCell className="text-end">
                        <span className="inv-price">
                          {item.unitPrice.toLocaleString('ar-EG', {
                            style: 'currency', currency: 'EGP',
                          })}
                        </span>
                      </CTableDataCell>

                      <CTableDataCell className="text-end fw-semibold">
                        {item.totalValue.toLocaleString('ar-EG', {
                          style: 'currency', currency: 'EGP',
                        })}
                      </CTableDataCell>

                      <CTableDataCell className="text-center">
                        <CBadge
                          color={item.isActive ? 'success' : 'secondary'}
                          shape="rounded-pill"
                        >
                          {item.isActive ? 'نشط' : 'غير نشط'}
                        </CBadge>
                      </CTableDataCell>

                      <CTableDataCell className="text-center">
                        <div className="d-flex justify-content-center gap-1">
                          <CButton
                            color="info"
                            variant="ghost"
                            size="sm"
                            title="تعديل الكمية"
                            onClick={() => openAdjust(item)}
                          >
                            <CIcon icon={item.quantity >= 0 ? cilArrowTop : cilArrowBottom} />
                          </CButton>
                          <CButton
                            color="warning"
                            variant="ghost"
                            size="sm"
                            title="تعديل"
                            onClick={() => openEdit(item)}
                          >
                            <CIcon icon={cilPencil} />
                          </CButton>
                          <CButton
                            color="danger"
                            variant="ghost"
                            size="sm"
                            title="حذف"
                            onClick={() => openDelete(item)}
                          >
                            <CIcon icon={cilTrash} />
                          </CButton>
                        </div>
                      </CTableDataCell>
                    </CTableRow>
                  ))
                )}
              </CTableBody>
            </CTable>
          )}

          {/* ── Pagination ─────────────────────────────────── */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center px-3 py-3 border-top">
              <small className="text-muted">
                صفحة {page} من {totalPages} — إجمالي {totalCount} صنف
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
            إضافة صنف جديد
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="g-3">
              <CCol md={6}>
                <CFormLabel>اسم الصنف <span className="text-danger">*</span></CFormLabel>
                <CFormInput
                  value={createForm.itemName}
                  onChange={e => setCreateForm(f => ({ ...f, itemName: e.target.value }))}
                  placeholder="مثال: قفاز طبي"
                />
              </CCol>
              <CCol md={3}>
                <CFormLabel>الكمية <span className="text-danger">*</span></CFormLabel>
                <CFormInput
                  type="number"
                  min={0}
                  value={createForm.quantity}
                  onChange={e => setCreateForm(f => ({ ...f, quantity: Number(e.target.value) }))}
                />
              </CCol>
              <CCol md={3}>
                <CFormLabel>سعر الوحدة <span className="text-danger">*</span></CFormLabel>
                <CInputGroup>
                  <CFormInput
                    type="number"
                    min={0}
                    step="0.01"
                    value={createForm.unitPrice}
                    onChange={e => setCreateForm(f => ({ ...f, unitPrice: Number(e.target.value) }))}
                  />
                  <CInputGroupText>ج.م</CInputGroupText>
                </CInputGroup>
              </CCol>
              <CCol md={6}>
                <CFormLabel>المورد</CFormLabel>
                <CFormSelect
                  value={createForm.supplierID ?? ''}
                  onChange={e => setCreateForm(f => ({
                    ...f, supplierID: e.target.value ? Number(e.target.value) : null,
                  }))}
                >
                  <option value="">بدون مورد</option>
                  {activeSuppliers.map(s => (
                    <option key={s.supplierID} value={s.supplierID}>{s.supplierName}</option>
                  ))}
                </CFormSelect>
              </CCol>
              <CCol md={3}>
                <CFormLabel>حد المخزون المنخفض</CFormLabel>
                <CFormInput
                  type="number"
                  min={1}
                  value={createForm.lowStockThreshold}
                  onChange={e => setCreateForm(f => ({
                    ...f, lowStockThreshold: Number(e.target.value),
                  }))}
                />
              </CCol>
              <CCol md={12}>
                <CFormLabel>الوصف</CFormLabel>
                <CFormTextarea
                  rows={3}
                  value={createForm.description ?? ''}
                  onChange={e => setCreateForm(f => ({
                    ...f, description: e.target.value || null,
                  }))}
                  placeholder="وصف اختياري للصنف..."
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
            disabled={creating || !createForm.itemName}
          >
            {creating ? <CSpinner size="sm" className="me-2" /> : <CIcon icon={cilPlus} className="me-2" />}
            إضافة الصنف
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
            تعديل الصنف
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          {editForm && (
            <CForm>
              <CRow className="g-3">
                <CCol md={6}>
                  <CFormLabel>اسم الصنف <span className="text-danger">*</span></CFormLabel>
                  <CFormInput
                    value={editForm.itemName}
                    onChange={e => setEditForm(f => f ? { ...f, itemName: e.target.value } : f)}
                  />
                </CCol>
                <CCol md={3}>
                  <CFormLabel>الكمية</CFormLabel>
                  <CFormInput
                    type="number"
                    min={0}
                    value={editForm.quantity}
                    onChange={e => setEditForm(f => f ? { ...f, quantity: Number(e.target.value) } : f)}
                  />
                </CCol>
                <CCol md={3}>
                  <CFormLabel>سعر الوحدة</CFormLabel>
                  <CInputGroup>
                    <CFormInput
                      type="number"
                      min={0}
                      step="0.01"
                      value={editForm.unitPrice}
                      onChange={e => setEditForm(f => f ? { ...f, unitPrice: Number(e.target.value) } : f)}
                    />
                    <CInputGroupText>ج.م</CInputGroupText>
                  </CInputGroup>
                </CCol>
                <CCol md={6}>
                  <CFormLabel>المورد</CFormLabel>
                  <CFormSelect
                    value={editForm.supplierID ?? ''}
                    onChange={e => setEditForm(f => f ? {
                      ...f, supplierID: e.target.value ? Number(e.target.value) : null,
                    } : f)}
                  >
                    <option value="">بدون مورد</option>
                    {activeSuppliers.map(s => (
                      <option key={s.supplierID} value={s.supplierID}>{s.supplierName}</option>
                    ))}
                  </CFormSelect>
                </CCol>
                <CCol md={3}>
                  <CFormLabel>حد المخزون المنخفض</CFormLabel>
                  <CFormInput
                    type="number"
                    min={1}
                    value={editForm.lowStockThreshold}
                    onChange={e => setEditForm(f => f ? {
                      ...f, lowStockThreshold: Number(e.target.value),
                    } : f)}
                  />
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
                    onChange={e => setEditForm(f => f ? {
                      ...f, description: e.target.value || null,
                    } : f)}
                  />
                </CCol>
              </CRow>
            </CForm>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="light" onClick={() => setShowEditModal(false)}>إلغاء</CButton>
          <CButton
            color="warning"
            onClick={handleUpdate}
            disabled={updating || !editForm?.itemName}
          >
            {updating ? <CSpinner size="sm" className="me-2" /> : <CIcon icon={cilPencil} className="me-2" />}
            حفظ التعديلات
          </CButton>
        </CModalFooter>
      </CModal>

      {/* ════════════════════════════════════════════════════
          ADJUST QUANTITY MODAL
      ════════════════════════════════════════════════════ */}
      <CModal
        visible={showAdjustModal}
        onClose={() => setShowAdjustModal(false)}
        alignment="center"
      >
        <CModalHeader className="inv-modal-header">
          <CModalTitle>
            <i className="fas fa-arrows-up-down me-2 text-info" />
            تعديل الكمية — {selectedItem?.itemName}
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CAlert color="info" className="d-flex align-items-center gap-2">
            <i className="fas fa-info-circle" />
            <div>
              الكمية الحالية: <strong>{selectedItem?.quantity}</strong> وحدة
            </div>
          </CAlert>
          <CForm>
            <CRow className="g-3">
              <CCol md={12}>
                <CFormLabel>
                  الكمية (موجب = إضافة، سالب = خصم)
                  <span className="text-danger"> *</span>
                </CFormLabel>
                <CFormInput
                  type="number"
                  value={adjustForm.delta}
                  onChange={e => setAdjustForm(f => ({ ...f, delta: e.target.value }))}
                  placeholder="مثال: 10 أو -5"
                />
              </CCol>
              <CCol md={12}>
                <CFormLabel>سبب التعديل <span className="text-danger">*</span></CFormLabel>
                <CFormSelect
                  value={adjustForm.reason}
                  onChange={e => setAdjustForm(f => ({ ...f, reason: e.target.value }))}
                >
                  <option value="">اختر السبب</option>
                  <option value="استلام">استلام من المورد</option>
                  <option value="صرف">صرف لاستخدام</option>
                  <option value="تعديل يدوي">تعديل يدوي</option>
                  <option value="مرتجع">مرتجع</option>
                  <option value="تلف">تلف أو هالك</option>
                </CFormSelect>
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="light" onClick={() => setShowAdjustModal(false)}>إلغاء</CButton>
          <CButton
            color="info"
            className="text-white"
            onClick={handleAdjust}
            disabled={adjusting}
          >
            {adjusting ? <CSpinner size="sm" className="me-2" /> : null}
            تأكيد التعديل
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
            هل أنت متأكد من حذف الصنف{' '}
            <strong className="text-danger">"{selectedItem?.itemName}"</strong>؟
          </p>
          <CAlert color="warning">
            <i className="fas fa-triangle-exclamation me-2" />
            الحذف ناعم — يمكن استرجاعه لاحقاً من الإدارة.
          </CAlert>
        </CModalBody>
        <CModalFooter>
          <CButton color="light" onClick={() => setShowDeleteModal(false)}>إلغاء</CButton>
          <CButton color="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? <CSpinner size="sm" className="me-2" /> : <CIcon icon={cilTrash} className="me-2" />}
            نعم، احذف
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  );
};

export default InventoryPage;
 
