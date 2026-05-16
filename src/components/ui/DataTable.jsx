import React, { useMemo, useState } from "react";
import { Box, Checkbox, IconButton, InputAdornment, MenuItem, Paper, Select, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import DownloadIcon from "@mui/icons-material/Download";
import FilterListIcon from "@mui/icons-material/FilterList";
import TableSkeleton from "./TableSkeleton";
import EmptyState from "./EmptyState";

function get(obj, path) {
  if (!path) return undefined;
  return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

function toCSV(rows, columns) {
  const header = columns.map((c) => `"${c.label.replace(/"/g, '""')}"`).join(",");
  const body = rows
    .map((r) =>
      columns
        .map((c) => {
          const v = c.csvValue ? c.csvValue(r) : get(r, c.field);
          const s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
          return `"${s.replace(/"/g, '""')}"`;
        })
        .join(",")
    )
    .join("\n");
  return `${header}\n${body}`;
}

function downloadCSV(filename, csv) {
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DataTable({
  title,
  rows = [],
  columns = [],
  loading = false,
  searchable = true,
  searchPlaceholder = "Search...",
  filters = [],
  pageSizeOptions = [10, 25, 50, 100],
  defaultPageSize = 10,
  onRowClick,
  selectable = false,
  selected = [],
  onSelectionChange,
  actions,
  emptyTitle = "No data",
  emptyDescription = "Nothing to show yet",
  emptyCTA,
  exportFilename = "export.csv",
  defaultSort,
  dense = false,
  rowKey = (r) => r._id || r.id,
}) {
  const [search, setSearch] = useState("");
  const [filterValues, setFilterValues] = useState(() => Object.fromEntries(filters.map((f) => [f.key, "all"])));
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortBy, setSortBy] = useState(defaultSort?.field || null);
  const [sortDir, setSortDir] = useState(defaultSort?.direction || "asc");

  const filtered = useMemo(() => {
    let out = rows;
    if (search.trim()) {
      const q = search.toLowerCase();
      out = out.filter((r) =>
        columns.some((c) => {
          if (c.searchable === false) return false;
          const v = c.searchValue ? c.searchValue(r) : get(r, c.field);
          return v != null && String(v).toLowerCase().includes(q);
        })
      );
    }
    for (const f of filters) {
      const v = filterValues[f.key];
      if (v && v !== "all") {
        out = out.filter((r) => (f.predicate ? f.predicate(r, v) : get(r, f.field) === v));
      }
    }
    if (sortBy) {
      const col = columns.find((c) => c.field === sortBy);
      out = [...out].sort((a, b) => {
        const av = col?.sortValue ? col.sortValue(a) : get(a, sortBy);
        const bv = col?.sortValue ? col.sortValue(b) : get(b, sortBy);
        if (av == null) return 1;
        if (bv == null) return -1;
        if (av < bv) return sortDir === "asc" ? -1 : 1;
        if (av > bv) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }
    return out;
  }, [rows, columns, search, filterValues, filters, sortBy, sortDir]);

  const paged = useMemo(() => filtered.slice(page * pageSize, page * pageSize + pageSize), [filtered, page, pageSize]);

  const handleSort = (field) => {
    if (sortBy === field) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortBy(field); setSortDir("asc"); }
  };

  const handleExport = () => {
    const csv = toCSV(filtered, columns.filter((c) => c.exportable !== false));
    downloadCSV(exportFilename, csv);
  };

  const allSelected = paged.length > 0 && paged.every((r) => selected.includes(rowKey(r)));
  const someSelected = paged.some((r) => selected.includes(rowKey(r))) && !allSelected;
  const toggleAll = () => {
    if (allSelected) onSelectionChange?.(selected.filter((id) => !paged.some((r) => rowKey(r) === id)));
    else onSelectionChange?.([...new Set([...selected, ...paged.map(rowKey)])]);
  };
  const toggleOne = (id) => {
    onSelectionChange?.(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  };

  return (
    <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden" }}>
      <Toolbar sx={{ gap: 1, flexWrap: "wrap", minHeight: 56, px: 2, borderBottom: "1px solid", borderColor: "divider" }}>
        {title && <Typography variant="subtitle1" fontWeight={600} sx={{ mr: 2 }}>{title}</Typography>}
        {searchable && (
          <TextField
            size="small" placeholder={searchPlaceholder} value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
            sx={{ minWidth: 240 }}
          />
        )}
        {filters.map((f) => (
          <Stack key={f.key} direction="row" spacing={0.5} alignItems="center">
            <FilterListIcon fontSize="small" color="action" />
            {/* Accessible name for the combobox — screen readers were seeing
                an unlabeled "select" before (axe-core aria-input-field-name). */}
            <Select
              size="small"
              value={filterValues[f.key]}
              inputProps={{ "aria-label": `Filter by ${f.label}` }}
              onChange={(e) => { setFilterValues({ ...filterValues, [f.key]: e.target.value }); setPage(0); }}
            >
              <MenuItem value="all">All {f.label}</MenuItem>
              {f.options.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </Select>
          </Stack>
        ))}
        <Box sx={{ flex: 1 }} />
        {actions}
        <Tooltip title="Export CSV">
          <IconButton size="small" onClick={handleExport}><DownloadIcon fontSize="small" /></IconButton>
        </Tooltip>
      </Toolbar>

      <TableContainer>
        <Table size={dense ? "small" : "medium"}>
          <TableHead>
            <TableRow>
              {selectable && (
                <TableCell padding="checkbox">
                  <Checkbox checked={allSelected} indeterminate={someSelected} onChange={toggleAll} />
                </TableCell>
              )}
              {columns.map((c) => (
                <TableCell key={c.field || c.label} align={c.align || "left"} sx={{ fontWeight: 600, whiteSpace: "nowrap", width: c.width }}>
                  {c.sortable !== false && c.field ? (
                    <TableSortLabel active={sortBy === c.field} direction={sortBy === c.field ? sortDir : "asc"} onClick={() => handleSort(c.field)}>
                      {c.label}
                    </TableSortLabel>
                  ) : c.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableSkeleton rows={5} cols={columns.length + (selectable ? 1 : 0)} />
            ) : paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + (selectable ? 1 : 0)} sx={{ py: 6 }}>
                  <EmptyState title={emptyTitle} description={emptyDescription} cta={emptyCTA} />
                </TableCell>
              </TableRow>
            ) : (
              paged.map((r) => {
                const id = rowKey(r);
                const isSelected = selected.includes(id);
                return (
                  <TableRow
                    key={id}
                    hover={!!onRowClick}
                    onClick={onRowClick ? () => onRowClick(r) : undefined}
                    selected={isSelected}
                    sx={{ cursor: onRowClick ? "pointer" : "default" }}
                  >
                    {selectable && (
                      <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                        <Checkbox checked={isSelected} onChange={() => toggleOne(id)} />
                      </TableCell>
                    )}
                    {columns.map((c) => (
                      <TableCell key={c.field || c.label} align={c.align || "left"} sx={{ whiteSpace: c.wrap ? "normal" : "nowrap" }}>
                        {c.render ? c.render(r) : get(r, c.field)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        onPageChange={(_, p) => setPage(p)}
        rowsPerPage={pageSize}
        onRowsPerPageChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
        rowsPerPageOptions={pageSizeOptions}
      />
    </Paper>
  );
}
