"use client";

import { useMemo, useState } from "react";
import {
  type LegacyColumnDef,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useLegacyTable,
} from "@tanstack/react-table/legacy";
import { flexRender } from "@tanstack/react-table";
import type { Department, Doctor } from "@hex-alsalam/domain/types";
import type { Appointment, AppointmentStatus } from "@hex-alsalam/domain/scheduling";
import { buildAppointmentIcs } from "@hex-alsalam/domain/scheduling";
import { Icon } from "@/components/AppIcon";

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  confirmed: "tag-rect tag-teal",
  pending: "tag-rect bg-amber-100 text-amber-900 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800",
  checked_in: "tag-rect tag-indigo",
  completed: "tag-rect tag-emerald",
  cancelled: "tag-rect bg-rose-100 text-rose-900 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800",
  no_show: "tag-rect tag-slate",
};

interface AppointmentsTableProps {
  appointments: Appointment[];
  doctorsById: Map<number, Doctor>;
  deptsById: Map<number, Department>;
  onStatusChange: (id: string, status: AppointmentStatus) => void;
}

function downloadIcs(apt: Appointment, doctorName: string, departmentName?: string) {
  const ics = buildAppointmentIcs({ appointment: apt, doctorName, departmentName });
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${apt.referenceCode}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function AppointmentsTable({
  appointments,
  doctorsById,
  deptsById,
  onStatusChange,
}: AppointmentsTableProps) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState([{ id: "date", desc: false }]);

  const columns = useMemo<LegacyColumnDef<Appointment, unknown>[]>(
    () => [
      {
        accessorKey: "referenceCode",
        header: "Ref",
        cell: (info) => (
          <span className="font-mono text-xs font-semibold text-teal-800 dark:text-teal-300">
            {String(info.getValue())}
          </span>
        ),
      },
      {
        accessorKey: "date",
        header: "Date / Time",
        cell: ({ row }) => (
          <div className="whitespace-nowrap">
            <p className="text-xs font-semibold text-slate-900 dark:text-white">{row.original.date}</p>
            <p className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {row.original.startTime} – {row.original.endTime}
            </p>
          </div>
        ),
      },
      {
        id: "doctor",
        header: "Physician",
        accessorFn: (row) => doctorsById.get(row.docCd)?.name.en ?? `#${row.docCd}`,
        cell: ({ row }) => {
          const doc = doctorsById.get(row.original.docCd);
          const dept = row.original.depCd !== null ? deptsById.get(row.original.depCd) : undefined;
          return (
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                {doc?.name.en ?? `Physician #${row.original.docCd}`}
              </p>
              {dept && <p className="text-[11px] text-slate-500 dark:text-slate-400">{dept.title.en}</p>}
            </div>
          );
        },
      },
      {
        accessorKey: "patientName",
        header: "Patient",
        cell: ({ row }) => (
          <div>
            <p className="text-xs font-medium text-slate-900 dark:text-white">{row.original.patientName}</p>
            <p className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">{row.original.patientPhone}</p>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <span className={STATUS_BADGE[row.original.status]}>
            {row.original.status.replace("_", " ")}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => {
          const apt = row.original;
          const docName = doctorsById.get(apt.docCd)?.name.en ?? `Physician #${apt.docCd}`;
          const deptName = apt.depCd !== null ? deptsById.get(apt.depCd)?.title.en : undefined;
          return (
            <div className="flex flex-wrap items-center gap-1 print:hidden">
              {apt.status === "pending" && (
                <button
                  type="button"
                  onClick={() => onStatusChange(apt.id, "confirmed")}
                  className="rounded-md border border-teal-300 bg-teal-50 px-2 py-1 text-[11px] font-semibold text-teal-900 hover:bg-teal-100 dark:border-teal-700 dark:bg-teal-950 dark:text-teal-200"
                >
                  Confirm
                </button>
              )}
              {apt.status === "confirmed" && (
                <button
                  type="button"
                  onClick={() => onStatusChange(apt.id, "checked_in")}
                  className="rounded-md border border-indigo-300 bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-900 hover:bg-indigo-100 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-200"
                >
                  Check In
                </button>
              )}
              {apt.status === "checked_in" && (
                <button
                  type="button"
                  onClick={() => onStatusChange(apt.id, "completed")}
                  className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-200"
                >
                  Complete
                </button>
              )}
              {apt.status !== "cancelled" && apt.status !== "completed" && (
                <button
                  type="button"
                  onClick={() => onStatusChange(apt.id, "cancelled")}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-300"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={() => downloadIcs(apt, docName, deptName)}
                title="Download .ics calendar invite"
                aria-label={`Download .ics for ${apt.referenceCode}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:border-teal-500 hover:text-teal-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                <Icon icon="lucide:calendar-plus" width={13} height={13} />
              </button>
            </div>
          );
        },
      },
    ],
    [doctorsById, deptsById, onStatusChange]
  );

  const table = useLegacyTable({
    data: appointments,
    columns,
    state: { globalFilter, sorting },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
  });

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0f1d2e]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">Appointments Ledger</h2>
          <span className="tag-rect tag-slate tabular-nums">{table.getFilteredRowModel().rows.length}</span>
        </div>
        <input
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Search ref, patient, doctor..."
          className="min-h-9 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs text-slate-900 outline-none focus:border-teal-600 sm:w-64 dark:border-slate-700 dark:bg-[#0a1624] dark:text-white print:hidden"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-start text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-[#0a1624] dark:text-slate-300">
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className={`px-4 py-3 text-start ${header.column.getCanSort() ? "cursor-pointer select-none hover:text-teal-800 dark:hover:text-teal-300" : ""}`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() === "asc" && "↑"}
                      {header.column.getIsSorted() === "desc" && "↓"}
                    </span>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 align-middle">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {table.getRowModel().rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No appointments match your current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300 print:hidden">
        <span>
          Page {table.getState().pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            className="min-h-8 rounded-lg border border-slate-200 px-3 font-semibold disabled:opacity-40 dark:border-slate-700"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            className="min-h-8 rounded-lg border border-slate-200 px-3 font-semibold disabled:opacity-40 dark:border-slate-700"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
