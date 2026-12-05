//#region src/lib/inventory/export.ts
/** Escapes a cell value for Excel-compatible UTF-8 CSV and guards against formula injection. */
function csvCell(val) {
	if (val == null) return "";
	let s = String(val);
	if (/^[=+\-@\t\r]/.test(s) && !/^-\d+(\.\d+)?$/.test(s)) s = `'${s}`;
	if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, "\"\"")}"`;
	return s;
}
function toExcelCsv(headers, rows) {
	return "﻿" + [headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))].join("\r\n") + "\r\n";
}
function csvResponse(filename, headers, rows) {
	const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
	return new Response(toExcelCsv(headers, rows), {
		status: 200,
		headers: {
			"Content-Type": "text/csv; charset=utf-8",
			"Content-Disposition": `attachment; filename="${safeName}"`,
			"Cache-Control": "private, no-store"
		}
	});
}
//#endregion
export { csvResponse as t };
