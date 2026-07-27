import csv
import io


def normalize_header(header):
    """'Customer Name' / 'customer_name' / ' Customer-Name ' all become 'customer_name'."""
    return header.strip().lower().replace(" ", "_").replace("-", "_")


def read_csv_rows(uploaded_file):
    """
    Reads an uploaded CSV file and yields (row_number, dict) pairs, with
    headers normalized so minor spreadsheet formatting differences
    (capitalization, spaces vs underscores) don't cause an import to fail.
    row_number is 1-based and counts from the first data row (excludes the
    header row), matching what a client sees when they open the file.
    """
    raw = uploaded_file.read()
    if isinstance(raw, bytes):
        raw = raw.decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(raw))
    if reader.fieldnames:
        reader.fieldnames = [normalize_header(h) for h in reader.fieldnames]
    for i, row in enumerate(reader, start=1):
        yield i, {(k or ""): (v.strip() if isinstance(v, str) else v) for k, v in row.items()}


class ImportResult:
    """Accumulates outcomes across an import so one bad row doesn't fail the batch."""

    def __init__(self):
        self.created = 0
        self.updated = 0
        self.errors = []  # list of {"row": int, "message": str}

    def add_error(self, row_number, message):
        self.errors.append({"row": row_number, "message": message})

    def as_dict(self):
        return {"created": self.created, "updated": self.updated, "errors": self.errors}


def to_decimal(value, default="0"):
    value = (value or "").strip()
    return value if value else default
