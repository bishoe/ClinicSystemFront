import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

interface Item {
  id: number;
  name: string;
  category: string;
}

const PaginationWithSearch = () => {
  // Sample data
  const data: Item[] = [
    { id: 1, name: 'Item 1', category: 'Category 1' },
    { id: 2, name: 'Item 2', category: 'Category 2' },
    { id: 3, name: 'Item 3', category: 'Category 1' },
    { id: 4, name: 'Item 4', category: 'Category 2' },
    { id: 5, name: 'Item 5', category: 'Category 3' },
    { id: 6, name: 'Item 6', category: 'Category 1' },
    { id: 7, name: 'Item 7', category: 'Category 2' },
    { id: 8, name: 'Item 8', category: 'Category 3' },
    { id: 9, name: 'Item 9', category: 'Category 1' },
    { id: 10, name: 'Item 10', category: 'Category 1' },
    { id: 10, name: 'Item 10', category: 'Category 3' },
    { id: 10, name: 'Item 10', category: 'Category 1' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },
    { id: 10, name: 'Item 10', category: 'Category 2' },


  ];

  const categories = ['Category 1', 'Category 2', 'Category 3'];

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(2);

  // Filtered and searched data
  const filteredData = data.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (selectedCategory === '' || item.category === selectedCategory)
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Handlers
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1); // Reset to page 1 when search changes
  };

  const handleCategoryChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(event.target.value);
    setCurrentPage(1); // Reset to page 1 when filter changes
  };

  const handleItemsPerPageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(parseInt(event.target.value));
    setCurrentPage(1); // Reset to page 1 when items per page changes
  };

  return (
    <div className="container mt-4">
      <h1 className="mb-4">Pagination with Search and Filtering</h1>

      {/* Search */}
      <div className="mb-3">
        <label htmlFor="search" className="form-label">
          Search:
        </label>
        <input
          id="search"
          type="text"
          className="form-control"
          placeholder="Search items..."
          value={searchTerm}
          onChange={handleSearchChange}
        />
      </div>

      {/* Filter */}
      <div className="mb-3">
        <label htmlFor="filter" className="form-label">
          Filter by Category:
        </label>
        <select
          id="filter"
          className="form-select"
          value={selectedCategory}
          onChange={handleCategoryChange}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Items Per Page */}
      <div className="mb-3">
        <label htmlFor="itemsPerPage" className="form-label">
          Items per Page:
        </label>
        <select
          id="itemsPerPage"
          className="form-select"
          value={itemsPerPage}
          onChange={handleItemsPerPageChange}
        >
          <option value={2}>2</option>
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>

        </select>
      </div>

      {/* Table */}
      <table className="table table-striped">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Category</th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.length > 0 ? (
            paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.category}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={3} className="text-center">
                No items found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div className="d-flex justify-content-between align-items-center mt-4">
        <button
          className="btn btn-primary"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => prev - 1)}
        >
          Previous
        </button>
        <span>
          Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
        </span>
        <button
          className="btn btn-primary"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((prev) => prev + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default PaginationWithSearch;
