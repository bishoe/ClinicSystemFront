import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_BRANCHES_ADVANCED, CREATE_BRANCH, UPDATE_BRANCH, DELETE_BRANCH } from './branchQueries';

const BranchesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [pageSize] = useState(10);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedBranch, setSelectedBranch] = useState<any>(null);
  const [formData, setFormData] = useState({
    branchName: '',
    location: '',
    phone: '',
    isActive: true
  });

  // Query
  const { data, loading, refetch, fetchMore } = useQuery(GET_BRANCHES_ADVANCED, {
    variables: { 
      first: pageSize,
      where: searchTerm ? { branchName: { contains: searchTerm } } : undefined
    },
    notifyOnNetworkStatusChange: true,
  });

  // Mutations
  const [createBranch, { loading: createLoading }] = useMutation(CREATE_BRANCH, {
    onCompleted: () => {
      refetch();
      closeModal();
    }
  });
  const [updateBranch, { loading: updateLoading }] = useMutation(UPDATE_BRANCH, {
    onCompleted: () => {
      refetch();
      closeModal();
    }
  });
  const [deleteBranch, { loading: deleteLoading }] = useMutation(DELETE_BRANCH, {
    onCompleted: () => refetch()
  });

  // Helpers
  const openAddModal = () => {
    setModalMode('add');
    setFormData({ branchName: '', location: '', phone: '', isActive: true });
    setShowModal(true);
  };

  const openEditModal = (branch: any) => {
    setModalMode('edit');
    setSelectedBranch(branch);
    setFormData({
      branchName: branch.branchName,
      location: branch.location || '',
      phone: branch.phone || '',
      isActive: branch.isActive
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedBranch(null);
  };

  const handleSubmit = async () => {
    if (modalMode === 'add') {
      await createBranch({
        variables: {
          name: formData.branchName,
          location: formData.location,
          phone: formData.phone,
          createdBy: 1 // استبدل بمعرف المستخدم الحقيقي من السياق
        }
      });
    } else {
      await updateBranch({
        variables: {
          id: selectedBranch.branchID,
          name: formData.branchName,
          location: formData.location,
          phone: formData.phone,
          isActive: formData.isActive
        }
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الفرع؟')) {
      await deleteBranch({ variables: { id } });
    }
  };

  const handleNextPage = () => {
    const { endCursor, hasNextPage } = data?.branches.pageInfo || {};
    if (hasNextPage && endCursor) {
      fetchMore({
        variables: { after: endCursor },
        updateQuery: (prev, { fetchMoreResult }) => fetchMoreResult || prev
      });
    }
  };

  const handlePreviousPage = () => {
    // Simplified: refetch from start
    refetch({ first: pageSize, after: null });
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="text-primary fw-bold">إدارة الفروع</h3>
        <div className="d-flex gap-2">
          <input 
            type="text" 
            className="form-control" 
            placeholder="بحث عن فرع..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn btn-success" onClick={openAddModal}>
            <i className="fas fa-plus"></i> إضافة فرع
          </button>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>كود الفرع</th>
              <th>اسم الفرع</th>
              <th>الموقع</th>
              <th>التليفون</th>
              <th>الحالة</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center p-5">جاري التحميل...</td></tr>
            ) : data?.branches.nodes.map((branch: any) => (
              <tr key={branch.branchID}>
                <td>{branch.branchID}</td>
                <td className="fw-bold">{branch.branchName}</td>
                <td>{branch.location || 'غير محدد'}</td>
                <td>{branch.phone || '-'}</td>
                <td>
                  <span className={`badge ${branch.isActive ? 'bg-success' : 'bg-danger'}`}>
                    {branch.isActive ? 'نشط' : 'متوقف'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEditModal(branch)}>
                    <i className="fas fa-edit"></i>
                  </button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(branch.branchID)}>
                    <i className="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="d-flex justify-content-between align-items-center mt-3 p-2 bg-light rounded">
        <div>إجمالي الفروع: <span className="fw-bold">{data?.branches.totalCount || 0}</span></div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-sm btn-secondary" 
            disabled={!data?.branches.pageInfo.hasPreviousPage}
            onClick={handlePreviousPage}
          >
            البداية
          </button>
          <button 
            className="btn btn-sm btn-primary" 
            disabled={!data?.branches.pageInfo.hasNextPage}
            onClick={handleNextPage}
          >
            الصفحة التالية <i className="fas fa-chevron-left ms-1"></i>
          </button>
        </div>
      </div>

      {/* Modal for Add/Edit */}
      {showModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{modalMode === 'add' ? 'إضافة فرع جديد' : 'تعديل الفرع'}</h5>
                <button type="button" className="btn-close" onClick={closeModal}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">اسم الفرع</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={formData.branchName}
                    onChange={e => setFormData({...formData, branchName: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">الموقع</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={formData.location}
                    onChange={e => setFormData({...formData, location: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">التليفون</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                {modalMode === 'edit' && (
                  <div className="mb-3 form-check">
                    <input 
                      type="checkbox" 
                      className="form-check-input" 
                      id="isActive"
                      checked={formData.isActive}
                      onChange={e => setFormData({...formData, isActive: e.target.checked})}
                    />
                    <label className="form-check-label" htmlFor="isActive">نشط</label>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>إلغاء</button>
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={handleSubmit}
                  disabled={createLoading || updateLoading}
                >
                  {modalMode === 'add' ? 'إضافة' : 'حفظ التغييرات'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BranchesPage;