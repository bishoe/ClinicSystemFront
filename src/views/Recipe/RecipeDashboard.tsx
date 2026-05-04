import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { 
  GET_PRODUCTS, 
  GET_PRODUCT_DETAILS, 
  UPDATE_PREP_TIME, 
  UPSERT_COMPONENT, 
  DELETE_COMPONENT 
} from './recipeOperations';

// --- Types ---
interface Product {
  productID: number;
  productName: string;
  price: number;
  preparationTime: number | null;
}

interface ProductComponent {
  componentID: number;
  componentName: string;
  quantity: number;
  unit: string;
}

const RecipeDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  
  // 🔹 حالة لتخزين التعديلات المحلية قبل الحفظ
  const [localPrepTimes, setLocalPrepTimes] = useState<{[key: number]: number}>({});
  const [isSavingAll, setIsSavingAll] = useState(false);

  // Queries
  const { loading, error, data, refetch } = useQuery(GET_PRODUCTS, {
    variables: { searchName: searchTerm, pageNumber: page, pageSize },
    onCompleted: (data) => {
        // عند تحميل البيانات، لا نصفر التعديلات المحلية إلا إذا أردت ذلك
    }
  });

  const { data: detailsData, loading: detailsLoading } = useQuery(GET_PRODUCT_DETAILS, {
    variables: { productId: selectedProductId },
    skip: !selectedProductId
  });

  // Mutations
  const [updatePrepTime] = useMutation(UPDATE_PREP_TIME);
  const [upsertComponent] = useMutation(UPSERT_COMPONENT, {
    refetchQueries: [{ query: GET_PRODUCT_DETAILS, variables: { productId: selectedProductId } }]
  });
  const [deleteComponent] = useMutation(DELETE_COMPONENT, {
    refetchQueries: [{ query: GET_PRODUCT_DETAILS, variables: { productId: selectedProductId } }]
  });

  // 🔹 وظيفة لحفظ كافة التعديلات المحلية
  const handleSaveAllPrepTimes = async () => {
    const updates = Object.entries(localPrepTimes);
    if (updates.length === 0) return;

    setIsSavingAll(true);
    try {
      for (const [id, time] of updates) {
        await updatePrepTime({ 
          variables: { productId: parseInt(id), preparationTime: time } 
        });
      }
      alert('تم حفظ كافة التعديلات بنجاح');
      setLocalPrepTimes({}); // تصفير التعديلات بعد الحفظ
      refetch();
    } catch (err) {
      alert('حدث خطأ أثناء الحفظ');
    } finally {
      setIsSavingAll(false);
    }
  };

  const handleLocalTimeChange = (productId: number, value: string) => {
    const time = parseInt(value);
    setLocalPrepTimes(prev => ({
      ...prev,
      [productId]: isNaN(time) ? 0 : time
    }));
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleAddComponent = async (productId: number) => {
    const name = prompt("اسم المكون:");
    const qty = prompt("الكمية:");
    const unit = prompt("الوحدة:");
    if (name && qty) {
      await upsertComponent({
        variables: {
          input: { productID: productId, componentName: name, quantity: parseFloat(qty), unit }
        }
      });
    }
  };

  if (loading && !data) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
      <div className="spinner-border text-primary" role="status"></div>
    </div>
  );

  return (
    <div className="container-fluid py-4" dir="rtl">
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h4 className="mb-0">
            <i className="fas fa-utensils me-2"></i> إدارة مكونات المنتجات
          </h4>
          {/* 🔹 زر حفظ الكل الجديد */}
          <button 
            className="btn btn-warning btn-sm fw-bold" 
            onClick={handleSaveAllPrepTimes}
            disabled={Object.keys(localPrepTimes).length === 0 || isSavingAll}
          >
            {isSavingAll ? (
              <span className="spinner-border spinner-border-sm me-1"></span>
            ) : (
              <i className="fas fa-save me-1"></i>
            )}
            حفظ تعديلات الوقت ({Object.keys(localPrepTimes).length})
          </button>
        </div>
        <div className="card-body">
          <div className="row mb-4">
            <div className="col-md-4">
              <div className="input-group">
                <span className="input-group-text bg-light"><i className="fas fa-search text-muted"></i></span>
                <input type="text" className="form-control" placeholder="ابحث عن منتج..." value={searchTerm} onChange={handleSearch} />
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover table-bordered align-middle">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>اسم المنتج</th>
                  <th>السعر</th>
                  <th style={{ width: '200px' }}>مدة التحضير (دقيقة)</th>
                  <th>العمليات</th>
                </tr>
              </thead>
              <tbody>
                {data?.productsWithComponents.items.map((product: Product) => (
                  <tr key={product.productID} className={localPrepTimes[product.productID] !== undefined ? 'table-warning' : ''}>
                    <td>{product.productID}</td>
                    <td>{product.productName}</td>
                    <td><span className="badge bg-success">{product.price}</span></td>
                    <td>
                      <div className="input-group input-group-sm">
                        <input 
                          type="number" 
                          className="form-control text-center"
                          value={localPrepTimes[product.productID] ?? product.preparationTime ?? 0} 
                          onChange={(e) => handleLocalTimeChange(product.productID, e.target.value)}
                        />
                        <span className="input-group-text"><i className="fas fa-clock text-primary"></i></span>
                      </div>
                    </td>
                    <td>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => setSelectedProductId(product.productID)}>
                        <i className="fas fa-list-ul me-1"></i> المكونات
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <nav className="d-flex justify-content-between align-items-center mt-3">
            <div className="text-muted small">إجمالي: {data?.productsWithComponents.totalRecords}</div>
            <ul className="pagination mb-0">
              <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(page - 1)}>السابق</button>
              </li>
              <li className="page-item active"><span className="page-link">{page}</span></li>
              <li className={`page-item ${data?.productsWithComponents.items.length < pageSize ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(page + 1)}>التالي</button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Components Modal */}
      {selectedProductId && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow-lg">
              <div className="modal-header bg-light">
                <h5 className="modal-title">مكونات: {detailsData?.productFullDetails?.productName}</h5>
                <button type="button" className="btn-close ms-0 me-auto" onClick={() => setSelectedProductId(null)}></button>
              </div>
              <div className="modal-body">
                {detailsLoading ? <div className="text-center py-4"><div className="spinner-border text-secondary"></div></div> : (
                  <>
                    <div className="d-flex justify-content-between mb-3">
                      <h6>قائمة المكونات</h6>
                      <button className="btn btn-success btn-sm" onClick={() => handleAddComponent(selectedProductId)}>+ إضافة</button>
                    </div>
                    <div className="list-group">
                      {detailsData?.productFullDetails?.productComponents.map((comp: ProductComponent) => (
                        <div key={comp.componentID} className="list-group-item d-flex justify-content-between align-items-center">
                          <span>{comp.componentName} - {comp.quantity} {comp.unit}</span>
                          <button className="btn btn-link text-danger p-0" onClick={() => deleteComponent({ variables: { componentId: comp.componentID } })}>
                            <i className="fas fa-trash-alt"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setSelectedProductId(null)}>إغلاق</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeDashboard;
