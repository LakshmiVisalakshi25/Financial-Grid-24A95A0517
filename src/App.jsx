import { useEffect, useState, useMemo } from "react";
import "./App.css";

const ROW_HEIGHT = 40;
const CONTAINER_HEIGHT = 600;
const BUFFER = 5;

function App() {
  const [transactions, setTransactions] = useState([]);
  const [scrollTop, setScrollTop] = useState(0);

  const [fps, setFps] = useState(0);

  const [sortDirection, setSortDirection] = useState("asc");

  const [merchantFilter, setMerchantFilter] = useState("");
  const [debouncedFilter, setDebouncedFilter] = useState("");

  const [statusFilter, setStatusFilter] = useState("");

  const [selectedRows, setSelectedRows] = useState(new Set());

  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState("");

  const [pinnedColumns, setPinnedColumns] = useState({
    id: false,
    date: false,
  });

  useEffect(() => {
    fetch("/transactions.json")
      .then((res) => res.json())
      .then((data) => {
        setTransactions(data);
      })
      .catch((err) => console.error(err));
  }, []);

  // FPS Monitor
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();

    let animationFrame;

    const measureFPS = (currentTime) => {
      frameCount++;

      if (currentTime >= lastTime + 1000) {
        setFps(frameCount);

        frameCount = 0;
        lastTime = currentTime;
      }

      animationFrame = requestAnimationFrame(measureFPS);
    };

    animationFrame = requestAnimationFrame(measureFPS);

    return () => cancelAnimationFrame(animationFrame);
  }, []);

  // Debounce Merchant Filter
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilter(merchantFilter);
    }, 500);

    return () => clearTimeout(timer);
  }, [merchantFilter]);

  // Memoized filtering
  const filteredTransactions = useMemo(() => {
    return transactions.filter((row) => {
      const merchantMatch = row.merchant
        .toLowerCase()
        .includes(debouncedFilter.toLowerCase());

      const statusMatch =
        statusFilter === ""
          ? true
          : row.status === statusFilter;

      return merchantMatch && statusMatch;
    });
  }, [transactions, debouncedFilter, statusFilter]);

  // Memoized sorting
  const sortedTransactions = useMemo(() => {
    return [...filteredTransactions].sort((a, b) => {
      return sortDirection === "asc"
        ? a.amount - b.amount
        : b.amount - a.amount;
    });
  }, [filteredTransactions, sortDirection]);

  const totalRows = sortedTransactions.length;

  const visibleCount =
    Math.ceil(CONTAINER_HEIGHT / ROW_HEIGHT) +
    BUFFER * 2;

  const startIndex = Math.max(
    0,
    Math.floor(scrollTop / ROW_HEIGHT) - BUFFER
  );

  const endIndex = Math.min(
    totalRows,
    startIndex + visibleCount
  );

  // Memoized visible rows slice
  const visibleRows = useMemo(() => {
    return sortedTransactions.slice(
      startIndex,
      endIndex
    );
  }, [sortedTransactions, startIndex, endIndex]);

  const offsetY = startIndex * ROW_HEIGHT;

  const handleScroll = (e) => {
    setScrollTop(e.target.scrollTop);
  };

  const handleAmountSort = () => {
    setSortDirection((prev) =>
      prev === "asc" ? "desc" : "asc"
    );
  };

  const handleRowClick = (e, rowId) => {
    if (e.ctrlKey || e.metaKey) {
      const updated = new Set(selectedRows);

      if (updated.has(rowId)) {
        updated.delete(rowId);
      } else {
        updated.add(rowId);
      }

      setSelectedRows(updated);
    } else {
      setSelectedRows(new Set([rowId]));
    }
  };

  const saveEdit = () => {
    if (!editingCell) return;

    const updated = transactions.map((row) => {
      if (row.id === editingCell.rowId) {
        return {
          ...row,
          merchant: editValue,
        };
      }

      return row;
    });

    setTransactions(updated);
    setEditingCell(null);
  };

  const togglePinColumn = (column) => {
    setPinnedColumns((prev) => ({
      ...prev,
      [column]: !prev[column],
    }));
  };

  return (
    <div className="app">
      <h1>Financial Data Grid</h1>

      {/* Merchant Filter */}
      <div style={{ marginBottom: "15px" }}>
        <input
          data-test-id="filter-merchant"
          placeholder="Filter Merchant..."
          value={merchantFilter}
          onChange={(e) =>
            setMerchantFilter(e.target.value)
          }
        />

        <p data-test-id="filter-count">
          Showing {filteredTransactions.length} of{" "}
          {transactions.length} rows
        </p>
      </div>

      {/* Status Filters */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "15px",
        }}
      >
        <button
          data-test-id="quick-filter-Completed"
          onClick={() =>
            setStatusFilter("Completed")
          }
        >
          Completed
        </button>

        <button
          data-test-id="quick-filter-Pending"
          onClick={() =>
            setStatusFilter("Pending")
          }
        >
          Pending
        </button>

        <button
          onClick={() => setStatusFilter("")}
        >
          Clear
        </button>
      </div>

      {/* Debug Panel */}
      <div
        data-test-id="debug-panel"
        className="debug-panel"
      >
        <div data-test-id="debug-fps">
          FPS: {fps}
        </div>

        <div data-test-id="debug-rendered-rows">
          Rendered Rows: {visibleRows.length}
        </div>

        <div data-test-id="debug-scroll-position">
          Row {startIndex} / {transactions.length}
        </div>
      </div>

      <p>Total Rows: {transactions.length}</p>
      <p>Rendered Rows: {visibleRows.length}</p>
      <p>Start Index: {startIndex}</p>

      <div
        data-test-id="grid-scroll-container"
        className="grid-container"
        onScroll={handleScroll}
      >
        <div
          style={{
            height: totalRows * ROW_HEIGHT,
            position: "relative",
          }}
        >
          <div
            data-test-id="grid-row-window"
            className="grid-window"
            style={{
              position: "absolute",
              width: "100%",
              transform: `translateY(${offsetY}px)`,
            }}
          >
            {/* Header */}
            <div className="header-row">
              <span
                data-test-id="header-id"
                className={pinnedColumns.id ? "pinned-column" : ""}
              >
                ID
                <button
                  data-test-id="pin-column-id"
                  onClick={() => togglePinColumn("id")}
                >
                  📌
                </button>
              </span>

              <span
                className={pinnedColumns.date ? "pinned-column" : ""}
              >
                Date
                <button
                  onClick={() => togglePinColumn("date")}
                >
                  📌
                </button>
              </span>

              <span>Merchant</span>

              <span
                data-test-id="header-amount"
                onClick={handleAmountSort}
                style={{ cursor: "pointer" }}
              >
                Amount ({sortDirection})
              </span>

              <span>Status</span>
            </div>

            {/* Rows */}
            {visibleRows.map((row) => (
              <div
                key={row.id}
                className="row"
                data-test-id={`virtual-row-${row.id}`}
                data-selected={
                  selectedRows.has(row.id)
                    ? "true"
                    : "false"
                }
                onClick={(e) =>
                  handleRowClick(e, row.id)
                }
              >
                <span
                  className={pinnedColumns.id ? "pinned-column" : ""}
                >
                  {row.id}
                </span>

                <span
                  className={pinnedColumns.date ? "pinned-column" : ""}
                >
                  {new Date(row.date).toLocaleDateString()}
                </span>

                <span
                  data-test-id={`cell-${row.id}-merchant`}
                  onDoubleClick={() => {
                    setEditingCell({
                      rowId: row.id,
                    });

                    setEditValue(row.merchant);
                  }}
                >
                  {editingCell?.rowId === row.id ? (
                    <input
                      autoFocus
                      value={editValue}
                      onChange={(e) =>
                        setEditValue(e.target.value)
                      }
                      onBlur={saveEdit}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          saveEdit();
                        }
                      }}
                    />
                  ) : (
                    row.merchant
                  )}
                </span>

                <span>{row.amount}</span>

                <span>{row.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;