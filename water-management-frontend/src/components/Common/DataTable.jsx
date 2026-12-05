import React, { useState, useMemo } from "react";
import { FaSearch, FaSort, FaSortUp, FaSortDown, FaDownload, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import toast from "react-hot-toast";
import "./DataTable.css";

function DataTable({ columns, data = [], searchPlaceholder = "Search records...", filename = "Export" }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter Data
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const query = searchTerm.toLowerCase();
    return data.filter(row => {
      return columns.some(col => {
        const key = col.key || (typeof col.accessor === "string" ? col.accessor : null);
        const val = key ? row[key] : null;
        return val !== undefined && val !== null && String(val).toLowerCase().includes(query);
      });
    });
  }, [data, searchTerm, columns]);

  // Sort Data
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;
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
  }, [filteredData, sortConfig]);

  // Paginate Data
  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (key) => {
    if (!key) return;
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const exportPDF = () => {
    if (!sortedData.length) {
      toast.error("No data to export");
      return;
    }
    
    try {
      const doc = new jsPDF();
      
      // Add title
      doc.setFontSize(18);
      doc.setTextColor(6, 182, 212);
      doc.text(filename.replace(/_/g, " "), 14, 22);
      
      // Add timestamp
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
      
      // Filter out action columns if any
      const exportableColumns = columns.filter(col => {
        const lbl = col.label || col.header || col.title || "";
        const k = col.key || col.accessor;
        return k !== "action" && k !== "actions" && lbl !== "Action" && lbl !== "Actions";
      });

      // Prepare table data
      const headers = exportableColumns.map(c => c.label || c.header || c.title || "");
      const rows = sortedData.map(row => {
        return exportableColumns.map(col => {
          const propKey = col.key || (typeof col.accessor === "string" ? col.accessor : null);
          const renderFunc = col.render || (typeof col.accessor === "function" ? col.accessor : null);
          let val = propKey ? row[propKey] : null;
          if (renderFunc) {
            try {
              val = renderFunc(val !== null ? val : row, row);
            } catch (e) {}
          }
          if (val === null || val === undefined) val = "";
          if (val && typeof val === "object" && val.props) {
            const children = val.props.children;
            if (typeof children === "string" || typeof children === "number") {
              val = children;
            } else if (Array.isArray(children)) {
              val = children.map(c => (typeof c === "string" || typeof c === "number" ? c : "")).join(" ");
            }
          }
          return String(val).replace(/₹/g, "Rs. ").trim();
        });
      });
      
      // Add table via autoTable function
      autoTable(doc, {
        head: [headers],
        body: rows,
        startY: 38,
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
        margin: { top: 38, right: 14, bottom: 20, left: 14 }
      });
      
      // Save the PDF
      doc.save(`${filename}_${Date.now()}.pdf`);
      toast.success("PDF downloaded successfully!");
    } catch (error) {
      console.error("PDF export error:", error);
      toast.error("Failed to export PDF: " + error.message);
    }
  };

  return (
    <div className="datatable-wrapper">
      {/* Table Header Action Bar */}
      <div className="datatable-controls">
        <div className="datatable-search">
          <FaSearch className="search-icon" />
          <input
            type="text"
            className="form-input search-input"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="datatable-actions">
          <button className="btn btn-secondary btn-sm" onClick={exportPDF} title="Export Table Data to PDF">
            <FaDownload /> Export PDF
          </button>
        </div>
      </div>

      {/* Table Component */}
      <div className="table-responsive">
        <table className="custom-table">
          <thead>
            <tr>
              {columns.map((col, cIdx) => {
                const headerText = col.label || col.header || col.title || "";
                const sortKey = col.key || (typeof col.accessor === "string" ? col.accessor : null);
                return (
                  <th
                    key={col.key || col.header || cIdx}
                    onClick={() => sortKey && col.sortable !== false && handleSort(sortKey)}
                    style={{ cursor: sortKey && col.sortable !== false ? "pointer" : "default" }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <span>{headerText}</span>
                      {sortKey && col.sortable !== false && (
                        <span className="sort-icon">
                          {sortConfig.key === sortKey ? (
                            sortConfig.direction === "asc" ? <FaSortUp /> : <FaSortDown />
                          ) : (
                            <FaSort style={{ opacity: 0.3 }} />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: "center", padding: "2rem" }}>
                  No matching records found.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr key={row.id || idx}>
                  {columns.map((col, cIdx) => {
                    const cellKey = col.key || col.header || cIdx;
                    const renderFunc = col.render || (typeof col.accessor === "function" ? col.accessor : null);
                    const propKey = col.key || (typeof col.accessor === "string" ? col.accessor : null);

                    let content;
                    if (renderFunc) {
                      content = renderFunc(propKey ? row[propKey] : row, row);
                    } else if (propKey && row[propKey] !== null && row[propKey] !== undefined) {
                      content = String(row[propKey]);
                    } else {
                      content = "--";
                    }

                    return <td key={cellKey}>{content}</td>;
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      <div className="datatable-footer">
        <div className="rows-per-page">
          <span>Rows per page:</span>
          <select
            className="form-select page-select"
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
          </select>
        </div>

        <div className="pagination-info">
          <span>Showing {sortedData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} entries</span>
        </div>

        <div className="pagination-controls">
          <button
            className="btn btn-secondary btn-sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
          >
            <FaChevronLeft />
          </button>
          <span className="page-number">Page {currentPage} of {totalPages}</span>
          <button
            className="btn btn-secondary btn-sm"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
          >
            <FaChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}

export default DataTable;
