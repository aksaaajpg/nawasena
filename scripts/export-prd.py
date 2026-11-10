#!/usr/bin/env python3
"""Ekspor docs/05-prd.md menjadi DOCX dan PDF.

Pemakaian:
    python3 scripts/export-prd.py

Hasil:
    docs/PRD-NAWASENA-v0.1.docx
    docs/PRD-NAWASENA-v0.1.pdf

Hanya memakai pustaka standar, matplotlib, dan Pillow yang sudah tersedia.
Tidak ada dependency jaringan.
"""

from __future__ import annotations

import math
import re
import textwrap
import xml.sax.saxutils as saxutils
import zipfile
from pathlib import Path

# ---------------------------------------------------------------------------
# Konstanta bersama
# ---------------------------------------------------------------------------

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "docs" / "05-prd.md"
DOCX_OUT = ROOT / "docs" / "PRD-NAWASENA-v0.1.docx"
PDF_OUT = ROOT / "docs" / "PRD-NAWASENA-v0.1.pdf"

INK = "1F1C19"
ACCENT = "2F4A3A"
MUTED = "6B6258"
LINE = "D9CFC0"
PAPER = "F7F2E9"
WHITE = "FFFDF9"
CODE_BG = "F2EEE6"

# ---------------------------------------------------------------------------
# Parser Markdown sederhana untuk struktur yang dipakai PRD
# ---------------------------------------------------------------------------


def parse_markdown(path: Path) -> list[dict]:
    lines = path.read_text(encoding="utf-8").splitlines()
    blocks: list[dict] = []
    i = 0

    def is_block_start(line: str) -> bool:
        return (
            line.startswith("```")
            or re.match(r"^#{1,4} ", line) is not None
            or line.strip() == "---"
            or line.lstrip().startswith("|")
            or re.match(r"^\s*[-*] ", line) is not None
            or re.match(r"^\s*\d+\. ", line) is not None
        )

    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue

        if line.startswith("```"):
            i += 1
            code: list[str] = []
            while i < len(lines) and not lines[i].startswith("```"):
                code.append(lines[i])
                i += 1
            i += 1
            blocks.append({"type": "code", "text": "\n".join(code)})
            continue

        heading = re.match(r"^(#{1,4}) (.*)$", line)
        if heading:
            blocks.append(
                {"type": f"h{len(heading.group(1))}", "text": heading.group(2).strip()}
            )
            i += 1
            continue

        if line.strip() == "---":
            blocks.append({"type": "hr"})
            i += 1
            continue

        if line.lstrip().startswith("|"):
            rows: list[list[str]] = []
            while i < len(lines) and lines[i].lstrip().startswith("|"):
                raw = lines[i].strip().strip("|")
                cells = [cell.strip() for cell in raw.split("|")]
                if not all(re.fullmatch(r":?-{3,}:?", cell.replace(" ", "")) for cell in cells):
                    rows.append(cells)
                i += 1
            blocks.append({"type": "table", "rows": rows})
            continue

        bullet = re.match(r"^(\s*)[-*] (.*)$", line)
        if bullet:
            items: list[str] = []
            while i < len(lines):
                match = re.match(r"^(\s*)[-*] (.*)$", lines[i])
                if not match:
                    break
                item = match.group(2).strip()
                i += 1
                while (
                    i < len(lines)
                    and lines[i].strip()
                    and not is_block_start(lines[i])
                    and (lines[i].startswith("  ") or lines[i].startswith("\t"))
                ):
                    item += " " + lines[i].strip()
                    i += 1
                items.append(item)
            blocks.append({"type": "bullets", "items": items})
            continue

        numbered = re.match(r"^\s*(\d+)\. (.*)$", line)
        if numbered:
            items = []
            while i < len(lines):
                match = re.match(r"^\s*\d+\. (.*)$", lines[i])
                if not match:
                    break
                item = match.group(1).strip()
                i += 1
                while (
                    i < len(lines)
                    and lines[i].strip()
                    and not is_block_start(lines[i])
                    and (lines[i].startswith("  ") or lines[i].startswith("\t"))
                ):
                    item += " " + lines[i].strip()
                    i += 1
                items.append(item)
            blocks.append({"type": "numbers", "items": items})
            continue

        paragraph = [line.strip()]
        i += 1
        while i < len(lines) and lines[i].strip() and not is_block_start(lines[i]):
            paragraph.append(lines[i].strip())
            i += 1
        blocks.append({"type": "p", "text": " ".join(paragraph)})

    return blocks


def extract_metadata(text: str) -> dict[str, str]:
    metadata: dict[str, str] = {}
    for key in ["Versi", "Tanggal", "Status", "Pemilik produk", "Pembuat"]:
        match = re.search(rf"\*\*{re.escape(key)}:\*\*\s*(.+)", text)
        value = match.group(1).strip() if match else "TBD"
        metadata[key] = strip_md(value)
    return metadata


def extract_related(text: str) -> list[tuple[str, str]]:
    return re.findall(r"^- `([^`]+)` — (.+)$", text, re.MULTILINE)


def strip_md(text: str) -> str:
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    return text


def split_inline(text: str) -> list[tuple[str, str]]:
    """Pecah teks menjadi run (gaya, teks): text, bold, code."""
    pattern = re.compile(r"(\*\*.+?\*\*|`[^`]+`)")
    runs: list[tuple[str, str]] = []
    for part in pattern.split(text):
        if not part:
            continue
        if part.startswith("**") and part.endswith("**") and len(part) > 4:
            runs.append(("bold", part[2:-2]))
        elif part.startswith("`") and part.endswith("`") and len(part) > 2:
            runs.append(("code", part[1:-1]))
        else:
            runs.append(("text", part))
    return runs or [("text", text)]


# ---------------------------------------------------------------------------
# DOCX
# ---------------------------------------------------------------------------


def esc(text: str) -> str:
    return saxutils.escape(text, {'"': "&quot;"})


def docx_run(
    text: str,
    *,
    bold: bool = False,
    italic: bool = False,
    code: bool = False,
    color: str | None = None,
    size: int | None = None,
    font: str | None = None,
    char_spacing: int | None = None,
) -> str:
    props: list[str] = []
    if font:
        props.append(f'<w:rFonts w:ascii="{font}" w:hAnsi="{font}"/>')
    if bold:
        props.append("<w:b/>")
    if italic:
        props.append("<w:i/>")
    if color:
        props.append(f'<w:color w:val="{color}"/>')
    if char_spacing:
        props.append(f'<w:spacing w:val="{char_spacing}"/>')
    if size:
        props.append(f'<w:sz w:val="{size}"/><w:szCs w:val="{size}"/>')
    if code:
        props.append(f'<w:shd w:val="clear" w:color="auto" w:fill="{CODE_BG}"/>')
    rpr = f"<w:rPr>{''.join(props)}</w:rPr>" if props else ""
    return f'<w:r>{rpr}<w:t xml:space="preserve">{esc(text)}</w:t></w:r>'


def docx_inline(text: str, **kwargs) -> str:
    runs: list[str] = []
    for style, value in split_inline(text):
        if style == "bold":
            bold_kwargs = dict(kwargs)
            bold_kwargs["bold"] = True
            runs.append(docx_run(value, **bold_kwargs))
        elif style == "code":
            code_kwargs = dict(kwargs)
            code_kwargs.setdefault("font", "Consolas")
            code_kwargs.setdefault("color", ACCENT)
            runs.append(docx_run(value, code=True, **code_kwargs))
        else:
            runs.append(docx_run(value, **kwargs))
    return "".join(runs)


def docx_para(
    runs: str,
    *,
    style: str | None = None,
    before: int = 0,
    after: int = 120,
    line: int = 300,
    align: str | None = None,
    keep_next: bool = False,
    page_break_before: bool = False,
    left: int | None = None,
    hanging: int | None = None,
    border: str | None = None,
    shading: str | None = None,
    tabs_pos: int | None = None,
) -> str:
    # Urutan elemen w:pPr mengikuti skema OOXML.
    props: list[str] = []
    if style:
        props.append(f'<w:pStyle w:val="{style}"/>')
    if keep_next:
        props.append("<w:keepNext/>")
    if page_break_before:
        props.append("<w:pageBreakBefore/>")
    if border:
        props.append(border)
    if shading:
        props.append(f'<w:shd w:val="clear" w:color="auto" w:fill="{shading}"/>')
    if tabs_pos is not None:
        props.append(f'<w:tabs><w:tab w:val="left" w:pos="{tabs_pos}"/></w:tabs>')
    props.append(
        f'<w:spacing w:before="{before}" w:after="{after}" w:line="{line}" w:lineRule="auto"/>'
    )
    if left is not None or hanging is not None:
        ind = '<w:ind'
        if left is not None:
            ind += f' w:left="{left}"'
        if hanging is not None:
            ind += f' w:hanging="{hanging}"'
        ind += "/>"
        props.append(ind)
    if align:
        props.append(f'<w:jc w:val="{align}"/>')
    return f"<w:p><w:pPr>{''.join(props)}</w:pPr>{runs}</w:p>"


def docx_heading(level: int, text: str) -> str:
    style = f"Heading{min(level, 4)}"
    if level == 1:
        return docx_para(
            docx_run(text, bold=True, color=ACCENT, size=34, font="Georgia"),
            style=style,
            before=360,
            after=160,
            line=260,
            keep_next=True,
        )
    if level == 2:
        return docx_para(
            docx_run(text, bold=True, color=INK, size=26, font="Georgia"),
            style=style,
            before=300,
            after=100,
            line=260,
            keep_next=True,
        )
    if level == 3:
        return docx_para(
            docx_run(text, bold=True, color=ACCENT, size=22, font="Arial"),
            style=style,
            before=220,
            after=60,
            line=260,
            keep_next=True,
        )
    return docx_para(
        docx_run(text, bold=True, color=MUTED, size=20, font="Arial"),
        style=style,
        before=180,
        after=40,
        line=260,
        keep_next=True,
    )


def docx_bullet(text: str, checkbox: bool = False, index: int | None = None) -> str:
    if index is not None:
        marker = f"{index}."
        tab_pos = 480
        left = 480
        hanging = 300
    elif checkbox:
        marker = "☑" if text.startswith("[x]") or text.startswith("[X]") else "☐"
        text = re.sub(r"^\[[ xX]\]\s*", "", text)
        tab_pos = 360
        left = 360
        hanging = 240
    else:
        marker = "•"
        tab_pos = 360
        left = 360
        hanging = 240

    runs = (
        docx_run(marker, color=ACCENT, size=21)
        + "<w:r><w:tab/></w:r>"
        + docx_inline(text, size=21, color=INK)
    )
    return docx_para(
        runs,
        before=0,
        after=80,
        line=300,
        left=left,
        hanging=hanging,
        tabs_pos=tab_pos,
    )


def docx_hr(color: str = LINE, size: int = 4, before: int = 120, after: int = 200) -> str:
    border = (
        f'<w:pBdr><w:bottom w:val="single" w:sz="{size}" w:space="1" '
        f'w:color="{color}"/></w:pBdr>'
    )
    return docx_para("", before=before, after=after, line=240, border=border)


def docx_page_break() -> str:
    return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'


def table_widths(rows: list[list[str]], total: int = 9638) -> list[int]:
    columns = len(rows[0])
    lengths = []
    for col in range(columns):
        lengths.append(max(len(strip_md(row[col])) for row in rows if col < len(row)))
    weights = [max(8, min(55, length)) for length in lengths]
    widths = [max(1100, int(total * weight / sum(weights))) for weight in weights]
    delta = total - sum(widths)
    widths[-1] += delta
    return widths


def docx_table(
    rows: list[list[str]],
    *,
    header: bool = True,
    borders: bool = True,
    first_col_bold: bool = False,
    widths: list[int] | None = None,
) -> str:
    if not rows:
        return ""
    columns = len(rows[0])
    widths = widths or table_widths(rows)
    border_xml = (
        "".join(
            f'<w:{side} w:val="single" w:sz="4" w:space="0" w:color="{LINE}"/>'
            for side in ("top", "left", "bottom", "right", "insideH", "insideV")
        )
        if borders
        else "".join(
            f'<w:{side} w:val="nil"/>'
            for side in ("top", "left", "bottom", "right", "insideH", "insideV")
        )
    )
    parts = [
        '<w:tbl><w:tblPr>'
        f'<w:tblW w:w="9638" w:type="dxa"/>'
        f"<w:tblBorders>{border_xml}</w:tblBorders>"
        '<w:tblLayout w:type="fixed"/>'
        '<w:tblCellMar>'
        '<w:top w:w="50" w:type="dxa"/><w:left w:w="80" w:type="dxa"/>'
        '<w:bottom w:w="50" w:type="dxa"/><w:right w:w="80" w:type="dxa"/>'
        "</w:tblCellMar>"
        "</w:tblPr><w:tblGrid>"
    ]
    parts.extend(f'<w:gridCol w:w="{width}"/>' for width in widths)
    parts.append("</w:tblGrid>")

    for row_index, row in enumerate(rows):
        is_header = header and row_index == 0
        parts.append("<w:tr>")
        if is_header:
            parts.append("<w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>")
        for col, cell in enumerate(row):
            shade = ACCENT if is_header else (PAPER if row_index % 2 == 0 else WHITE)
            parts.append(
                f'<w:tc><w:tcPr><w:tcW w:w="{widths[col]}" w:type="dxa"/>'
                f'<w:shd w:val="clear" w:color="auto" w:fill="{shade}"/></w:tcPr>'
            )
            runs = docx_inline(
                cell,
                size=18,
                color=WHITE if is_header else INK,
                bold=is_header or (first_col_bold and col == 0),
            )
            parts.append(
                docx_para(
                    runs,
                    before=0,
                    after=0,
                    line=240,
                    shading=None,
                )
            )
            parts.append("</w:tc>")
        parts.append("</w:tr>")

    parts.append("</w:tbl>")
    return "".join(parts)


def docx_code(text: str) -> str:
    lines = text.splitlines() or [""]
    runs = []
    for index, line in enumerate(lines):
        if index:
            runs.append("<w:r><w:br/></w:r>")
        runs.append(
            docx_run(line if line else " ", font="Consolas", size=18, color=INK)
        )
    border = (
        '<w:pBdr>'
        f'<w:top w:val="single" w:sz="4" w:space="4" w:color="{LINE}"/>'
        f'<w:left w:val="single" w:sz="4" w:space="4" w:color="{LINE}"/>'
        f'<w:bottom w:val="single" w:sz="4" w:space="4" w:color="{LINE}"/>'
        f'<w:right w:val="single" w:sz="4" w:space="4" w:color="{LINE}"/>'
        "</w:pBdr>"
    )
    return docx_para(
        "".join(runs),
        before=80,
        after=140,
        line=260,
        border=border,
        shading=CODE_BG,
    )


def build_docx(
    blocks: list[dict],
    metadata: dict[str, str],
    related: list[tuple[str, str]],
    title: str,
    output: Path,
) -> None:
    first_h2 = next((i for i, block in enumerate(blocks) if block["type"] == "h2"), 0)
    content = blocks[first_h2:]
    h2_titles = [block["text"] for block in content if block["type"] == "h2"]

    body: list[str] = []

    # Sampul
    body.append(
        docx_para(
            docx_run(
                "PRODUCT REQUIREMENTS DOCUMENT",
                bold=True,
                color=ACCENT,
                size=18,
                font="Arial",
                char_spacing=40,
            ),
            before=1400,
            after=140,
            line=240,
        )
    )
    body.append(
        docx_para(
            docx_run(title, bold=True, color=ACCENT, size=60, font="Georgia"),
            after=180,
            line=240,
        )
    )
    body.append(
        docx_para(
            docx_run(
                "Dokumen produk untuk website katalog statis NAWASENA.",
                color=MUTED,
                size=24,
                font="Arial",
            ),
            after=120,
            line=260,
        )
    )
    body.append(docx_hr(ACCENT, size=12, before=0, after=360))

    meta_rows = [
        ["Versi", metadata["Versi"]],
        ["Tanggal", metadata["Tanggal"]],
        ["Status", metadata["Status"]],
        ["Pemilik produk", metadata["Pemilik produk"]],
        ["Pembuat", metadata["Pembuat"]],
    ]
    body.append(
        docx_table(
            meta_rows,
            header=False,
            borders=False,
            first_col_bold=True,
            widths=[2600, 7038],
        )
    )
    body.append(
        docx_para(
            docx_run("Dokumen terkait", bold=True, color=INK, size=22, font="Arial"),
            before=400,
            after=100,
            line=260,
        )
    )
    for path, description in related:
        body.append(docx_bullet(f"`{path}` — {description}"))
    body.append(docx_page_break())

    # Daftar isi
    body.append(docx_heading(2, "Daftar isi"))
    for heading in h2_titles:
        body.append(docx_bullet(heading))
    body.append(docx_page_break())

    # Isi
    for block in content:
        kind = block["type"]
        if kind == "h1":
            body.append(docx_heading(1, block["text"]))
        elif kind == "h2":
            body.append(docx_heading(2, block["text"]))
        elif kind == "h3":
            body.append(docx_heading(3, block["text"]))
        elif kind == "h4":
            body.append(docx_heading(4, block["text"]))
        elif kind == "p":
            body.append(docx_para(docx_inline(block["text"], size=21, color=INK)))
        elif kind == "bullets":
            for item in block["items"]:
                checkbox = bool(re.match(r"^\[[ xX]\]\s*", item))
                body.append(docx_bullet(item, checkbox=checkbox))
        elif kind == "numbers":
            for index, item in enumerate(block["items"], start=1):
                body.append(docx_bullet(item, index=index))
        elif kind == "table":
            body.append(docx_table(block["rows"]))
            body.append(docx_para("", before=0, after=80, line=240))
        elif kind == "code":
            body.append(docx_code(block["text"]))
        elif kind == "hr":
            body.append(docx_hr())

    sect_pr = (
        "<w:sectPr>"
        '<w:footerReference w:type="default" r:id="rId2"/>'
        '<w:footerReference w:type="first" r:id="rId3"/>'
        '<w:pgSz w:w="11906" w:h="16838"/>'
        '<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" '
        'w:header="708" w:footer="708" w:gutter="0"/>'
        "<w:titlePg/>"
        "</w:sectPr>"
    )

    document_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        "<w:body>"
        + "".join(body)
        + sect_pr
        + "</w:body></w:document>"
    )

    styles_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        "<w:docDefaults><w:rPrDefault><w:rPr>"
        '<w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>'
        '<w:sz w:val="21"/><w:szCs w:val="21"/>'
        "</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr>"
        '<w:spacing w:after="120" w:line="300" w:lineRule="auto"/>'
        "</w:pPr></w:pPrDefault></w:docDefaults>"
        '<w:style w:type="paragraph" w:default="1" w:styleId="Normal">'
        '<w:name w:val="Normal"/></w:style>'
        '<w:style w:type="paragraph" w:styleId="Heading1">'
        '<w:name w:val="heading 1"/><w:basedOn w:val="Normal"/>'
        '<w:next w:val="Normal"/><w:qFormat/>'
        '<w:pPr><w:keepNext/><w:keepLines/><w:outlineLvl w:val="0"/></w:pPr>'
        '<w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/>'
        f'<w:color w:val="{ACCENT}"/><w:sz w:val="34"/><w:szCs w:val="34"/></w:rPr>'
        "</w:style>"
        '<w:style w:type="paragraph" w:styleId="Heading2">'
        '<w:name w:val="heading 2"/><w:basedOn w:val="Normal"/>'
        '<w:next w:val="Normal"/><w:qFormat/>'
        '<w:pPr><w:keepNext/><w:keepLines/><w:outlineLvl w:val="1"/></w:pPr>'
        '<w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/>'
        f'<w:color w:val="{INK}"/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr>'
        "</w:style>"
        '<w:style w:type="paragraph" w:styleId="Heading3">'
        '<w:name w:val="heading 3"/><w:basedOn w:val="Normal"/>'
        '<w:next w:val="Normal"/><w:qFormat/>'
        '<w:pPr><w:keepNext/><w:keepLines/><w:outlineLvl w:val="2"/></w:pPr>'
        '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/>'
        f'<w:color w:val="{ACCENT}"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>'
        "</w:style>"
        '<w:style w:type="paragraph" w:styleId="Heading4">'
        '<w:name w:val="heading 4"/><w:basedOn w:val="Normal"/>'
        '<w:next w:val="Normal"/><w:qFormat/>'
        '<w:pPr><w:keepNext/><w:keepLines/><w:outlineLvl w:val="3"/></w:pPr>'
        '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/>'
        f'<w:color w:val="{MUTED}"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>'
        "</w:style>"
        "</w:styles>"
    )

    footer_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        "<w:p><w:pPr>"
        '<w:pBdr><w:top w:val="single" w:sz="4" w:space="4" w:color="D9CFC0"/></w:pBdr>'
        '<w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/>'
        "</w:pPr>"
        '<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>'
        '<w:color w:val="6B6258"/><w:sz w:val="16"/></w:rPr>'
        '<w:t xml:space="preserve">NAWASENA · PRD 0.1 · Halaman </w:t></w:r>'
        '<w:fldSimple w:instr=" PAGE "><w:r><w:rPr>'
        '<w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:color w:val="6B6258"/>'
        '<w:sz w:val="16"/></w:rPr><w:t>1</w:t></w:r></w:fldSimple>'
        "</w:p></w:ftr>"
    )

    empty_footer_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        '<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p></w:ftr>'
    )

    settings_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        '<w:zoom w:percent="100"/><w:defaultTabStop w:val="720"/>'
        '<w:characterSpacingControl w:val="doNotCompress"/>'
        "</w:settings>"
    )

    core_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/" '
        'xmlns:dcterms="http://purl.org/dc/terms/" '
        'xmlns:dcmitype="http://purl.org/dc/dcmitype/" '
        'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
        f"<dc:title>PRD — Website Katalog NAWASENA</dc:title>"
        "<dc:creator>NAWASENA</dc:creator>"
        "<cp:lastModifiedBy>NAWASENA</cp:lastModifiedBy>"
        '<dcterms:created xsi:type="dcterms:W3CDTF">2026-11-10T00:00:00Z</dcterms:created>'
        '<dcterms:modified xsi:type="dcterms:W3CDTF">2026-11-10T00:00:00Z</dcterms:modified>'
        "</cp:coreProperties>"
    )

    app_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" '
        'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'
        "<Application>NAWASENA export</Application>"
        "<DocSecurity>0</DocSecurity><ScaleCrop>false</ScaleCrop>"
        "<Company>NAWASENA</Company><LinksUpToDate>false</LinksUpToDate>"
        "<SharedDoc>false</SharedDoc><HyperlinksChanged>false</HyperlinksChanged>"
        "<AppVersion>1.0</AppVersion></Properties>"
    )

    content_types = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
        '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
        '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>'
        '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
        '<Override PartName="/word/footer2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
        '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>'
        "</Types>"
    )

    root_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
        '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>'
        "</Relationships>"
    )

    document_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'
        '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer2.xml"/>'
        '<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>'
        "</Relationships>"
    )

    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("[Content_Types].xml", content_types)
        archive.writestr("_rels/.rels", root_rels)
        archive.writestr("word/document.xml", document_xml)
        archive.writestr("word/styles.xml", styles_xml)
        archive.writestr("word/settings.xml", settings_xml)
        archive.writestr("word/footer1.xml", footer_xml)
        archive.writestr("word/footer2.xml", empty_footer_xml)
        archive.writestr("word/_rels/document.xml.rels", document_rels)
        archive.writestr("docProps/core.xml", core_xml)
        archive.writestr("docProps/app.xml", app_xml)


# ---------------------------------------------------------------------------
# PDF
# ---------------------------------------------------------------------------


def build_pdf(
    blocks: list[dict],
    metadata: dict[str, str],
    related: list[tuple[str, str]],
    title: str,
    output: Path,
    toc_pages: dict[str, int] | None = None,
) -> dict[str, int]:
    import matplotlib

    matplotlib.use("Agg")
    matplotlib.rcParams["pdf.fonttype"] = 42
    matplotlib.rcParams["ps.fonttype"] = 42
    # Tanpa ini, kerning "T"+huruf kecil membuat teks PDF sulit dicari.
    matplotlib.rcParams["text.kerning_factor"] = -1
    import matplotlib.pyplot as plt
    from matplotlib.backends.backend_pdf import PdfPages
    from matplotlib.font_manager import FontProperties, findfont
    from matplotlib.patches import Rectangle
    from PIL import ImageFont

    page_w, page_h = 8.27, 11.69
    margin_x = 0.85
    content_w = page_w - 2 * margin_x
    margin_top = 0.85
    margin_bottom = 0.85

    font_paths = {
        "sans": findfont(FontProperties(family="DejaVu Sans")),
        "sans_bold": findfont(FontProperties(family="DejaVu Sans", weight="bold")),
        "serif": findfont(FontProperties(family="DejaVu Serif")),
        "serif_bold": findfont(FontProperties(family="DejaVu Serif", weight="bold")),
        "mono": findfont(FontProperties(family="DejaVu Sans Mono")),
        "mono_bold": findfont(FontProperties(family="DejaVu Sans Mono", weight="bold")),
    }
    font_props = {
        key: FontProperties(fname=path) for key, path in font_paths.items()
    }

    def make_measurer(key: str, size: float):
        # PIL mengukur dalam piksel; konversi ke inci agar cocok dengan
        # lebar halaman matplotlib (1 pt = 1/72 inci).
        scale = 4
        image_font = ImageFont.truetype(font_paths[key], max(1, int(size * scale)))
        return lambda text: image_font.getlength(text) / (scale * 72.0)

    def wrap_text(text: str, key: str, size: float, width: float) -> list[str]:
        measure = make_measurer(key, size)
        words = text.split()
        if not words:
            return [""]
        lines: list[str] = []
        current = ""
        for word in words:
            candidate = word if not current else f"{current} {word}"
            if measure(candidate) <= width:
                current = candidate
            else:
                if current:
                    lines.append(current)
                if measure(word) <= width:
                    current = word
                else:
                    # Potong kata yang lebih lebar dari kolom.
                    chunk = ""
                    for char in word:
                        if measure(chunk + char) <= width:
                            chunk += char
                        else:
                            if chunk:
                                lines.append(chunk)
                            chunk = char
                    current = chunk
        if current:
            lines.append(current)
        return lines

    class PdfBuilder:
        def __init__(self) -> None:
            self.pdf = PdfPages(
                str(output),
                metadata={
                    "Title": "PRD — Website Katalog NAWASENA",
                    "Author": "NAWASENA",
                    "Subject": "Product Requirements Document v0.1",
                    "Creator": "NAWASENA export",
                },
            )
            self.fig = None
            self.ax = None
            self.y = 0.0
            self.page_no = 0
            self.has_content = False
            self.toc_pages: dict[str, int] = {}

        def new_page(self, cover: bool = False) -> None:
            if self.fig is not None and self.has_content:
                self.pdf.savefig(self.fig)
                plt.close(self.fig)
            self.fig = plt.figure(figsize=(page_w, page_h))
            self.ax = self.fig.add_axes([0, 0, 1, 1])
            self.ax.set_xlim(0, page_w)
            self.ax.set_ylim(0, page_h)
            self.ax.axis("off")
            self.fig.patch.set_facecolor(f"#{WHITE}")
            self.ax.add_patch(
                Rectangle((0, 0), page_w, page_h, facecolor=f"#{WHITE}", edgecolor="none")
            )
            self.page_no += 1
            self.has_content = False
            self.y = page_h - margin_top
            if not cover:
                self.draw_chrome()

        def draw_chrome(self) -> None:
            self.ax.plot(
                [margin_x, page_w - margin_x],
                [page_h - 0.55, page_h - 0.55],
                color=f"#{LINE}",
                linewidth=0.6,
            )
            self.ax.text(
                page_w - margin_x,
                page_h - 0.44,
                "NAWASENA · PRD 0.1",
                ha="right",
                va="center",
                fontsize=7,
                color=f"#{MUTED}",
                fontproperties=font_props["sans"],
            )
            self.ax.plot(
                [margin_x, page_w - margin_x],
                [0.55, 0.55],
                color=f"#{LINE}",
                linewidth=0.6,
            )
            self.ax.text(
                page_w / 2,
                0.36,
                f"Halaman {self.page_no}",
                ha="center",
                va="center",
                fontsize=7,
                color=f"#{MUTED}",
                fontproperties=font_props["sans"],
            )

        def save(self) -> None:
            if self.fig is not None and self.has_content:
                self.pdf.savefig(self.fig)
                plt.close(self.fig)
            self.pdf.close()

        def ensure(self, height: float) -> None:
            if self.y - height < margin_bottom:
                self.new_page()

        def text(
            self,
            x: float,
            y: float,
            value: str,
            *,
            key: str = "sans",
            size: float = 10,
            color: str = INK,
            ha: str = "left",
            va: str = "top",
            linespacing: float = 1.35,
            weight: str | None = None,
        ) -> None:
            self.ax.text(
                x,
                y,
                value,
                fontsize=size,
                color=f"#{color}",
                ha=ha,
                va=va,
                linespacing=linespacing,
                fontproperties=font_props[key],
            )
            self.has_content = True

        def heading(self, level: int, text: str) -> None:
            clean = strip_md(text)
            if level == 2:
                self.ensure(1.05)
                self.toc_pages[clean] = self.page_no
                self.y -= 0.12
                self.text(
                    margin_x,
                    self.y,
                    clean,
                    key="serif_bold",
                    size=18,
                    color=ACCENT,
                )
                self.y -= 0.36
                self.ax.plot(
                    [margin_x, margin_x + content_w],
                    [self.y + 0.06, self.y + 0.06],
                    color=f"#{ACCENT}",
                    linewidth=1.2,
                )
                self.y -= 0.08
                self.has_content = True
            elif level == 3:
                self.ensure(0.72)
                self.y -= 0.10
                self.text(
                    margin_x,
                    self.y,
                    clean,
                    key="sans_bold",
                    size=12.5,
                    color=INK,
                )
                self.y -= 0.30
            elif level == 4:
                self.ensure(0.55)
                self.y -= 0.06
                self.text(
                    margin_x,
                    self.y,
                    clean,
                    key="sans_bold",
                    size=10.5,
                    color=ACCENT,
                )
                self.y -= 0.25
            else:
                self.ensure(0.9)
                self.text(margin_x, self.y, clean, key="serif_bold", size=22, color=ACCENT)
                self.y -= 0.45

        def paragraph(self, text: str) -> None:
            clean = strip_md(text)
            width = content_w
            lines = wrap_text(clean, "sans", 10, width)
            line_h = 10 * 1.45 / 72
            height = len(lines) * line_h + 0.08
            self.ensure(height)
            self.text(
                margin_x,
                self.y,
                "\n".join(lines),
                key="sans",
                size=10,
                color=INK,
                linespacing=1.45,
            )
            self.y -= height

        def bullets(self, items: list[str], numbered: bool = False) -> None:
            for index, item in enumerate(items, start=1):
                checkbox = bool(re.match(r"^\[[ xX]\]\s*", item))
                if checkbox:
                    marker = "☑" if item.startswith("[x]") or item.startswith("[X]") else "☐"
                    item = re.sub(r"^\[[ xX]\]\s*", "", item)
                elif numbered:
                    marker = f"{index}."
                else:
                    marker = "•"
                clean = strip_md(item)
                text_x = margin_x + 0.24
                lines = wrap_text(clean, "sans", 9.8, content_w - 0.24)
                line_h = 9.8 * 1.42 / 72
                height = len(lines) * line_h + 0.05
                self.ensure(height)
                self.text(
                    margin_x,
                    self.y,
                    marker,
                    key="sans",
                    size=9.8,
                    color=ACCENT,
                    va="top",
                )
                self.text(
                    text_x,
                    self.y,
                    "\n".join(lines),
                    key="sans",
                    size=9.8,
                    color=INK,
                    linespacing=1.42,
                )
                self.y -= height

        def table(self, rows: list[list[str]]) -> None:
            if not rows:
                return
            columns = len(rows[0])
            max_lens = [
                max(len(strip_md(row[col])) for row in rows if col < len(row))
                for col in range(columns)
            ]
            weights = [max(8, min(55, length)) for length in max_lens]
            widths = [content_w * weight / sum(weights) for weight in weights]
            min_width = 0.7
            widths = [max(min_width, width) for width in widths]
            scale = content_w / sum(widths)
            widths = [width * scale for width in widths]

            header = [strip_md(cell) for cell in rows[0]]
            body = [[strip_md(cell) for cell in row] for row in rows[1:]]
            font_size = 8.2
            line_h = font_size * 1.3 / 72
            pad_y = 0.05
            pad_x = 0.06

            def row_height(cells: list[str], key: str) -> float:
                lines = 1
                for cell, width in zip(cells, widths):
                    lines = max(
                        lines,
                        len(wrap_text(cell, key, font_size, width - 2 * pad_x)),
                    )
                return lines * line_h + 2 * pad_y

            header_h = row_height(header, "sans_bold")
            body_heights = [row_height(row, "sans") for row in body]
            total_height = header_h + sum(body_heights) + 0.10
            full_page_height = page_h - margin_top - margin_bottom

            # Tabel kecil dipindah utuh ke halaman berikutnya, bukan dipecah.
            if (
                total_height <= full_page_height
                and self.y - total_height < margin_bottom
            ):
                self.new_page()

            def draw_header() -> None:
                nonlocal header_h
                self.ensure(header_h + 0.35)
                top = self.y
                x = margin_x
                self.ax.add_patch(
                    Rectangle(
                        (x, top - header_h),
                        content_w,
                        header_h,
                        facecolor=f"#{ACCENT}",
                        edgecolor=f"#{ACCENT}",
                        linewidth=0.5,
                    )
                )
                for cell, width in zip(header, widths):
                    lines = wrap_text(cell, "sans_bold", font_size, width - 2 * pad_x)
                    self.text(
                        x + pad_x,
                        top - pad_y,
                        "\n".join(lines),
                        key="sans_bold",
                        size=font_size,
                        color=WHITE,
                        linespacing=1.3,
                    )
                    x += width
                self.y = top - header_h
                self.has_content = True

            draw_header()
            for row_index, row in enumerate(body):
                height = body_heights[row_index]
                if self.y - height < margin_bottom:
                    self.new_page()
                    draw_header()
                top = self.y
                x = margin_x
                fill = PAPER if row_index % 2 == 0 else WHITE
                for col, (cell, width) in enumerate(zip(row, widths)):
                    self.ax.add_patch(
                        Rectangle(
                            (x, top - height),
                            width,
                            height,
                            facecolor=f"#{fill}",
                            edgecolor=f"#{LINE}",
                            linewidth=0.5,
                        )
                    )
                    lines = wrap_text(cell, "sans", font_size, width - 2 * pad_x)
                    self.text(
                        x + pad_x,
                        top - pad_y,
                        "\n".join(lines),
                        key="sans",
                        size=font_size,
                        color=INK,
                        linespacing=1.3,
                    )
                    x += width
                self.y = top - height
                self.has_content = True
            self.y -= 0.10

        def code(self, value: str) -> None:
            lines = value.splitlines() or [""]
            font_size = 8.4
            line_h = font_size * 1.4 / 72
            height = len(lines) * line_h + 0.14
            self.ensure(height + 0.1)
            top = self.y
            self.ax.add_patch(
                Rectangle(
                    (margin_x, top - height),
                    content_w,
                    height,
                    facecolor=f"#{CODE_BG}",
                    edgecolor=f"#{LINE}",
                    linewidth=0.5,
                )
            )
            self.text(
                margin_x + 0.08,
                top - 0.07,
                "\n".join(lines),
                key="mono",
                size=font_size,
                color=INK,
                linespacing=1.4,
            )
            self.y -= height + 0.10

        def hr(self) -> None:
            self.ensure(0.2)
            self.ax.plot(
                [margin_x, margin_x + content_w],
                [self.y, self.y],
                color=f"#{LINE}",
                linewidth=0.8,
            )
            self.y -= 0.16
            self.has_content = True

        def cover(self) -> None:
            self.ax.add_patch(
                Rectangle((0, page_h - 0.28), page_w, 0.28, facecolor=f"#{ACCENT}", edgecolor="none")
            )
            self.text(
                margin_x,
                page_h - 1.25,
                "PRODUCT REQUIREMENTS DOCUMENT",
                key="sans_bold",
                size=9,
                color=ACCENT,
            )
            title_lines = wrap_text(title, "serif_bold", 30, content_w)
            self.text(
                margin_x,
                page_h - 1.75,
                "\n".join(title_lines),
                key="serif_bold",
                size=30,
                color=ACCENT,
                linespacing=1.08,
            )
            self.text(
                margin_x,
                page_h - 3.05,
                "Dokumen produk untuk website katalog statis NAWASENA.",
                key="sans",
                size=12,
                color=MUTED,
            )
            self.ax.plot(
                [margin_x, margin_x + content_w],
                [page_h - 3.35, page_h - 3.35],
                color=f"#{ACCENT}",
                linewidth=1.2,
            )
            meta_rows = [
                ("Versi", metadata["Versi"]),
                ("Tanggal", metadata["Tanggal"]),
                ("Status", metadata["Status"]),
                ("Pemilik produk", metadata["Pemilik produk"]),
                ("Pembuat", metadata["Pembuat"]),
            ]
            y = page_h - 3.85
            for label, value in meta_rows:
                self.text(margin_x, y, label, key="sans_bold", size=9.2, color=MUTED)
                self.text(margin_x + 1.55, y, value, key="sans", size=9.2, color=INK)
                y -= 0.30

            self.text(
                margin_x,
                y - 0.25,
                "Dokumen terkait",
                key="sans_bold",
                size=10,
                color=INK,
            )
            y -= 0.58
            for path, description in related:
                self.text(margin_x, y, "•", key="sans", size=9, color=ACCENT)
                lines = wrap_text(f"{path} — {description}", "sans", 9, content_w - 0.25)
                self.text(
                    margin_x + 0.22,
                    y,
                    "\n".join(lines),
                    key="sans",
                    size=9,
                    color=MUTED,
                    linespacing=1.35,
                )
                y -= 0.25 + max(0, len(lines) - 1) * 0.14

            self.text(
                margin_x,
                0.75,
                "Draft 0.1 · 10 November 2026",
                key="sans",
                size=8,
                color=MUTED,
            )
            self.has_content = True

        def toc(self, titles: list[str], pages: dict[str, int] | None = None) -> None:
            self.heading(2, "Daftar isi")
            for title in titles:
                clean = strip_md(title)
                self.ensure(0.28)
                self.text(margin_x, self.y, clean, key="sans", size=10, color=INK)
                if pages and clean in pages:
                    number = str(pages[clean])
                    self.text(
                        margin_x + content_w,
                        self.y,
                        number,
                        key="sans",
                        size=10,
                        color=MUTED,
                        ha="right",
                    )
                    title_w = make_measurer("sans", 10)(clean)
                    start = margin_x + min(title_w + 0.10, content_w - 0.55)
                    self.ax.plot(
                        [start, margin_x + content_w - 0.32],
                        [self.y - 0.10, self.y - 0.10],
                        color=f"#{LINE}",
                        linewidth=0.5,
                        linestyle=(0, (1, 2)),
                    )
                self.y -= 0.27
                self.has_content = True

    builder = PdfBuilder()
    builder.new_page(cover=True)
    builder.cover()

    first_h2 = next((i for i, block in enumerate(blocks) if block["type"] == "h2"), 0)
    content = blocks[first_h2:]
    h2_titles = [block["text"] for block in content if block["type"] == "h2"]

    builder.new_page()
    builder.toc(h2_titles, pages=toc_pages)
    builder.new_page()

    for block in content:
        kind = block["type"]
        if kind == "h1":
            builder.heading(1, block["text"])
        elif kind == "h2":
            builder.heading(2, block["text"])
        elif kind == "h3":
            builder.heading(3, block["text"])
        elif kind == "h4":
            builder.heading(4, block["text"])
        elif kind == "p":
            builder.paragraph(block["text"])
        elif kind == "bullets":
            builder.bullets(block["items"])
        elif kind == "numbers":
            builder.bullets(block["items"], numbered=True)
        elif kind == "table":
            builder.table(block["rows"])
        elif kind == "code":
            builder.code(block["text"])
        elif kind == "hr":
            builder.hr()

    builder.save()
    return builder.toc_pages


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------


def main() -> None:
    source_text = SOURCE.read_text(encoding="utf-8")
    blocks = parse_markdown(SOURCE)
    metadata = extract_metadata(source_text)
    related = extract_related(source_text)
    title = next(
        (block["text"] for block in blocks if block["type"] == "h1"),
        "PRD — Website Katalog NAWASENA",
    )

    build_docx(blocks, metadata, related, title, DOCX_OUT)

    # Dua lintasan: lintasan pertama mengumpulkan nomor halaman tiap bagian,
    # lintasan kedua menuliskannya di daftar isi.
    draft_pdf = PDF_OUT.with_name(PDF_OUT.stem + ".tmp.pdf")
    toc_pages = build_pdf(blocks, metadata, related, title, draft_pdf)
    build_pdf(blocks, metadata, related, title, PDF_OUT, toc_pages=toc_pages)
    draft_pdf.unlink(missing_ok=True)

    print(f"DOCX: {DOCX_OUT.relative_to(ROOT)}")
    print(f"PDF:  {PDF_OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
