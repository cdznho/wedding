from __future__ import annotations

import json
from pathlib import Path

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "extracted_docs"


def compact(value):
    if value is None:
        return None
    if hasattr(value, "isoformat"):
        return value.isoformat()
    return value


def print_budget() -> None:
    workbook = load_workbook(DOCS / "wedding_budget_tracker.xlsx", data_only=False)
    for sheet in workbook.worksheets:
        print(f"--- {sheet.title} ---")
        for row in sheet.iter_rows(values_only=False):
            values = [compact(cell.value) for cell in row]
            while values and values[-1] in (None, ""):
                values.pop()
            if any(value not in (None, "") for value in values):
                print(values)


def print_invitees() -> None:
    workbook = load_workbook(DOCS / "List of Wedding Invitees.xlsx", data_only=True)
    for sheet in workbook.worksheets:
        print(f"--- {sheet.title} ---")
        count = 0
        for row in sheet.iter_rows(values_only=True):
            values = [compact(value) for value in row]
            while values and values[-1] in (None, ""):
                values.pop()
            if any(value not in (None, "") for value in values):
                count += 1
                print(values[:10])
                if count >= 24:
                    print("...")
                    break


def print_docs() -> None:
    summary = json.loads((DOCS / "source_summary.json").read_text(encoding="utf-8"))
    for doc in summary["documents"]:
        print(f"--- {doc['file']} ---")
        print("\n".join(doc["paragraphs"][:100]))
    for pdf in summary["pdfs"]:
        print(f"--- {pdf['file']} ---")
        print(pdf["pages"][0]["text"][:5000])


if __name__ == "__main__":
    print_budget()
    print_invitees()
    print_docs()
