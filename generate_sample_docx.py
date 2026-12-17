import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

output_dir = r"C:\Users\ADMIN\.gemini\antigravity\scratch\carevista\sample_reports"
os.makedirs(output_dir, exist_ok=True)

def set_cell_background(cell, hex_color):
    tcPr = cell._element.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), hex_color)
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._element.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        node = OxmlElement(f'w:{m}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def create_docx_report(filename, patient_name, age_gender, doctor, test_title, date_str, table_data, comments):
    doc = Document()
    
    # Page setup: 0.5 inch margins
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.5)
        section.bottom_margin = Inches(0.5)
        section.left_margin = Inches(0.6)
        section.right_margin = Inches(0.6)

    # 1. Header
    p_title = doc.add_paragraph()
    r_title = p_title.add_run("CAREVISTA CLINICAL DIAGNOSTICS & PATHOLOGY LAB")
    r_title.bold = True
    r_title.font.size = Pt(16)
    r_title.font.color.rgb = RGBColor(3, 105, 161) # #0369a1
    p_title.paragraph_format.space_after = Pt(2)

    p_sub = doc.add_paragraph()
    r_sub = p_sub.add_run("Accreditation: NABL Accredited • ISO 15189:2012 Certified • Reg: CV-PATH-2026-9842\nAddress: Medical Enclave, Sector 4, Apex Healthcare Center • Phone: +91 20 2589 0000")
    r_sub.font.size = Pt(8.5)
    r_sub.font.color.rgb = RGBColor(100, 116, 139) # #64748b
    p_sub.paragraph_format.space_after = Pt(10)

    # 2. Patient Details Table
    p_table = doc.add_table(rows=3, cols=2)
    p_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    p_table.autofit = False

    details = [
        (f"Patient Name: {patient_name}", f"Report Date: {date_str}"),
        (f"Age / Gender: {age_gender}", "Sample Type: Whole Blood (EDTA/Serum)"),
        (f"Referred By: {doctor}", f"Report ID: CV-{abs(hash(patient_name)) % 1000000:06d}")
    ]

    for row_idx, (col1, col2) in enumerate(details):
        cell1, cell2 = p_table.rows[row_idx].cells
        cell1.width = Inches(3.6)
        cell2.width = Inches(3.6)
        
        p1 = cell1.paragraphs[0]
        p1.paragraph_format.space_before = Pt(3)
        p1.paragraph_format.space_after = Pt(3)
        run1 = p1.add_run(col1)
        run1.font.size = Pt(9.5)
        if "Patient Name:" in col1:
            run1.bold = True

        p2 = cell2.paragraphs[0]
        p2.paragraph_format.space_before = Pt(3)
        p2.paragraph_format.space_after = Pt(3)
        run2 = p2.add_run(col2)
        run2.font.size = Pt(9.5)

        set_cell_background(cell1, "F8FAFC")
        set_cell_background(cell2, "F8FAFC")
        set_cell_margins(cell1, 80, 80, 120, 120)
        set_cell_margins(cell2, 80, 80, 120, 120)

    doc.add_paragraph().paragraph_format.space_after = Pt(8)

    # 3. Department Heading
    p_sec = doc.add_paragraph()
    r_sec = p_sec.add_run(f"DEPARTMENT OF HEMATOLOGY & BIOCHEMISTRY: {test_title.upper()}")
    r_sec.bold = True
    r_sec.font.size = Pt(12)
    r_sec.font.color.rgb = RGBColor(15, 23, 42)
    p_sec.paragraph_format.space_after = Pt(6)

    # 4. Results Table
    t = doc.add_table(rows=len(table_data) + 1, cols=5)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False

    col_widths = [Inches(2.6), Inches(1.1), Inches(1.7), Inches(0.9), Inches(0.9)]
    headers = ["TEST PARAMETER", "OBSERVED VALUE", "REFERENCE INTERVAL", "UNITS", "STATUS"]

    # Header Row
    hdr_row = t.rows[0]
    for i, h_text in enumerate(headers):
        cell = hdr_row.cells[i]
        cell.width = col_widths[i]
        set_cell_background(cell, "0284C7")
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT if i == 0 else WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(5)
        p.paragraph_format.space_after = Pt(5)
        r = p.add_run(h_text)
        r.bold = True
        r.font.size = Pt(9)
        r.font.color.rgb = RGBColor(255, 255, 255)
        set_cell_margins(cell, 90, 90, 100, 100)

    # Data Rows
    for row_idx, (param, val, ref, unit, flag) in enumerate(table_data, start=1):
        row = t.rows[row_idx]
        is_even = (row_idx % 2 == 0)
        bg = "F8FAFC" if is_even else "FFFFFF"
        is_abnormal = flag in ["LOW", "HIGH", "ELEVATED"]

        for i, val_text in enumerate([param, val, ref, unit, flag]):
            cell = row.cells[i]
            cell.width = col_widths[i]
            set_cell_background(cell, bg)
            set_cell_margins(cell, 60, 60, 80, 80)
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT if i == 0 else WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(3)
            p.paragraph_format.space_after = Pt(3)
            r = p.add_run(val_text)
            r.font.size = Pt(8.5)

            if is_abnormal and i in [1, 4]:
                r.bold = True
                r.font.color.rgb = RGBColor(185, 28, 28) # red #b91c1c
            elif i == 0:
                r.font.color.rgb = RGBColor(30, 41, 59)
            elif not is_abnormal and i == 4:
                r.font.color.rgb = RGBColor(21, 128, 61) # green #15803d

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # 5. Clinical Pathology Remarks
    p_rem_head = doc.add_paragraph()
    r_rem_head = p_rem_head.add_run("CLINICAL INTERPRETATION & PATHOLOGY NOTES:")
    r_rem_head.bold = True
    r_rem_head.font.size = Pt(10)
    p_rem_head.paragraph_format.space_after = Pt(4)

    for c in comments:
        p_c = doc.add_paragraph(style='List Bullet')
        r_c = p_c.add_run(c)
        r_c.font.size = Pt(8.5)
        r_c.font.color.rgb = RGBColor(51, 65, 85)
        p_c.paragraph_format.space_after = Pt(2)

    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # 6. Signature Footer
    sign_table = doc.add_table(rows=1, cols=3)
    sign_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    s1, s2, s3 = sign_table.rows[0].cells
    s1.width = Inches(2.4)
    s2.width = Inches(2.4)
    s3.width = Inches(2.4)

    p_s1 = s1.paragraphs[0]
    p_s1.add_run("Dr. Sunita Kulkarni, MD\n").bold = True
    r_sub1 = p_s1.add_run("Consultant Pathologist (KMC 48921)")
    r_sub1.font.size = Pt(7.5)
    r_sub1.font.color.rgb = RGBColor(100, 116, 139)

    p_s2 = s2.paragraphs[0]
    p_s2.add_run("Dr. Vikram Mehta, MD\n").bold = True
    r_sub2 = p_s2.add_run("Chief of Clinical Laboratory Medicine")
    r_sub2.font.size = Pt(7.5)
    r_sub2.font.color.rgb = RGBColor(100, 116, 139)

    p_s3 = s3.paragraphs[0]
    p_s3.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r_end = p_s3.add_run("*** End of Laboratory Report ***\n")
    r_end.italic = True
    r_end.font.size = Pt(8)
    r_sub3 = p_s3.add_run("Strictly for Clinical Interpretation")
    r_sub3.font.size = Pt(7.5)
    r_sub3.font.color.rgb = RGBColor(100, 116, 139)

    filepath = os.path.join(output_dir, filename)
    doc.save(filepath)
    print(f"Generated DOCX: {filepath}")

# Load test data from generate_sample_reports
from generate_sample_reports import eshan_data, eshan_comments, rahi_data, rahi_comments, shlok_data, shlok_comments

create_docx_report(
    "Eshan_Waghmare_CBC_Iron_Report.docx",
    "Eshan Waghmare",
    "24 Yrs / Male",
    "Dr. Arvind Joshi (Internal Medicine)",
    "Complete Blood Count (CBC) & Iron Panel",
    "18-Nov-2026",
    eshan_data,
    eshan_comments
)

create_docx_report(
    "Rahi_Tupe_Lipid_Metabolic_Profile.docx",
    "Rahi Tupe",
    "32 Yrs / Female",
    "Dr. Sneha Patil (Endocrinology)",
    "Comprehensive Lipid & Glycemic Metabolic Panel",
    "17-Nov-2026",
    rahi_data,
    rahi_comments
)

create_docx_report(
    "Shlok_Jalgi_Thyroid_Vitamin_Panel.docx",
    "Shlok Jalgi",
    "29 Yrs / Male",
    "Dr. Vikram Mehta (Internal Medicine)",
    "Thyroid Function & Micronutrient Health Profile",
    "19-Nov-2026",
    shlok_data,
    shlok_comments
)

print("All DOCX reports generated successfully!")
