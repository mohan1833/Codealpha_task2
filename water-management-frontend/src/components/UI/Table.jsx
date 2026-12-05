import React, { useState, useMemo } from "react";
import { FaSearch, FaSort, FaSortUp, FaSortDown, FaDownload, FaChevronLeft, FaChevronRight, FaFilter } from "react-icons/fa";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "./Table.css";

const Table = ({
  columns = [],
  data = [],
  searchPlaceholder = "Search records...",
  filename = "Export",
  searchable = true,
  sortable = true,
  paginated = true,
  exportable = true,
  pageSize: defaultPageSize = 10,
  loading = false,
  emptyMessage = "No records found",
  className = "",
  onRowClick,
  ...props
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  // Filter Data
  const filteredData = useMemo(() => {
    if (!searchable || !searchTerm.trim()) return data;
    const query = searchTerm.toLowerCase();
    return data.filter(row => {
      return columns.some(col => {
        const val = row[col.key];
        return val !== undefined && val !== null && String(val).toLowerCase().includes(query);
      });
    });
  }, [data, searchTerm, columns, searchable]);

  // Sort Data
  const sortedData = useMemo(() => {
    if (!sortable || !sortConfig.key) return filteredData;
    return [...filteredData].sort((a, b) => {
      const valA = a[sortConfig.key];
      const valB = b[sortConfig.key];

      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      if (typeof valA === "number" && typeof valB === "number") {
        return sortConfig.direction === "asc" ? valA - valB : valB - valA;
      }
      return sortConfig.direction === "asc"
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [filteredData, sortConfig, sortable]);

  // Paginate Data
  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    if (!paginated) return sortedData;
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize, paginated]);

  const handleSort = (key) => {
    if (!sortable || !key) return;
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleExportPDF = () => {
    if (!sortedData.length) return;
    
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.setTextColor(6, 182, 212);
    doc.text(filename, 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    
    const headers = columns.map(c => c.label);
    const rows = sortedData.map(row => {
      return columns.map(col => {
        let val = row[col.key];
        if (val === null || val === undefined) val = "";
        return String(val);
      });
    });
    
    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 40,
      theme: 'grid',
      headStyles: {
        fillColor: [6, 182, 212],
        textColor: 255,
        fontSize: 10,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 9,
        textColor: 50
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      margin: { top: 40, right: 14, bottom: 20, left: 14 }
    });
    
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text(`Total Records: ${sortedData.length}`, 14, doc.internal.pageSize.height - 10);
    }
    
    doc.save(`${filename}_${Date.now()}.pdf`);
  };

  const getSortIcon = (key) => {
    if (!sortable) return null;
    if (sortConfig.key !== key) return <FaSort style={{ opacity: 0.3 }} />;
    return sortConfig.direction === "asc" ? <FaSortUp /> : <FaSortDown />;
  };

  const baseClasses = "table-wrapper";
  const loadingClass = loading ? "table-loading" : "";

  const combinedClasses = [baseClasses, loadingClass, className].filter(Boolean).join(" ");

  return (
    <div className={combinedClasses} {...props}>
      {/* Table Header */}
      {(searchable || exportable) && (
        <div className="table-header">
          {searchable && (
            <div className="table-search">
              <FaSearch className="table-search-icon" />
              <input
                type="text"
                className="table-search-input"
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
          )}
          {exportable && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleExportPDF}
              title="Export to PDF"
              disabled={!sortedData.length}
            >
              <FaDownload /> Export PDF
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="table-responsive">
        <table className="custom-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th
                  key={col.key}
                  onClick={() => sortable && col.sortable !== false && handleSort(col.key)}
                  style={{ cursor: sortable && col.sortable !== false ? "pointer" : "default" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <span>{col.label}</span>
                    {sortable && col.sortable !== false && (
                      <span className="table-sort-icon">
                        {getSortIcon(col.key)}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: "center", padding: "3rem" }}>
                  <div className="table-loading-spinner" />
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: "center", padding: "3rem" }}>
                  <div className="table-empty">
                    <FaFilter />
                    <p>{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  onClick={() => onRowClick && onRowClick(row)}
                  style={{ cursor: onRowClick ? "pointer" : "default" }}
                >
                  {columns.map(col => (
                    <td key={col.key}>
                      {col.render ? col.render(row[col.key], row) : (row[col.key] !== null && row[col.key] !== undefined ? String(row[col.key]) : "--")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {paginated && sortedData.length > 0 && (
        <div className="table-footer">
          <div className="table-rows-per-page">
            <span>Rows per page:</span>
            <select
              className="table-select"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="table-pagination-info">
            <span>Showing {sortedData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} entries</span>
          </div>

          <div className="table-pagination-controls">
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            >
              <FaChevronLeft />
            </button>
            <span className="table-page-number">Page {currentPage} of {totalPages}</span>
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            >
              <FaChevronRight />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
