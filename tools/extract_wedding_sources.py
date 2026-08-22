from __future__ import annotations

import json
from pathlib import Path

from docx import Document
from openpyxl import load_workbook
from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "extracted_docs"


def cell_value(cell):
    value = cell.value
    if value is None:
        return None
    if hasattr(value, "isoformat"):
        return value.isoformat()
    return value


def workbook_snapshot(path: Path) -> dict:
    workbook = load_workbook(path, data_only=False)
    snapshot = {"file": path.name, "sheets": []}
    for sheet in workbook.worksheets:
        rows = []
        for row in sheet.iter_rows():
            values = [cell_value(cell) for cell in row]
            if any(value not in (None, "") for value in values):
                rows.append(values)
        snapshot["sheets"].append(
            {
                "name": sheet.title,
                "max_row": sheet.max_row,
                "max_column": sheet.max_column,
                "rows": rows[:120],
            }
        )
    return snapshot


def docx_text(path: Path) -> dict:
    document = Document(path)
    paragraphs = [p.text.strip() for p in document.paragraphs if p.text.strip()]
    tables = []
    for table in document.tables:
        table_rows = []
        for row in table.rows:
            values = [cell.text.strip() for cell in row.cells]
            if any(values):
                table_rows.append(values)
        if table_rows:
            tables.append(table_rows)
    return {"file": path.name, "paragraphs": paragraphs, "tables": tables}


def pdf_text(path: Path) -> dict:
    reader = PdfReader(path)
    pages = []
    for idx, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        pages.append({"page": idx, "text": text.strip()})
    return {"file": path.name, "pages": pages}


def main() -> None:
    output = {
        "workbooks": [workbook_snapshot(path) for path in sorted(DOCS.glob("*.xlsx"))],
        "documents": [docx_text(path) for path in sorted(DOCS.glob("*.docx"))],
        "pdfs": [pdf_text(path) for path in sorted(DOCS.glob("*.pdf"))],
    }
    out_path = DOCS / "source_summary.json"
    out_path.write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding="utf-8")
    print(out_path)


if __name__ == "__main__":
    main()
