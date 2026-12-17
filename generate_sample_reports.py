import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_RIGHT, TA_LEFT
from PIL import Image, ImageDraw, ImageFont

output_dir = r"C:\Users\ADMIN\.gemini\antigravity\scratch\carevista\sample_reports"
os.makedirs(output_dir, exist_ok=True)

# -------------------------------------------------------------------------
# Helper function to generate PDF reports using ReportLab
# -------------------------------------------------------------------------
def create_pdf_report(filename, patient_name, age_gender, ref_doctor, test_title, test_category, date_str, table_data, comments):
    filepath = os.path.join(output_dir, filename)
    doc = SimpleDocTemplate(filepath, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    story = []

    styles = getSampleStyleSheet()
    header_title_style = ParagraphStyle(
        'HeaderTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        textColor=colors.HexColor('#0369a1'),
        alignment=TA_LEFT,
        spaceAfter=2
    )
    header_sub_style = ParagraphStyle(
        'HeaderSub',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        textColor=colors.HexColor('#64748b'),
        alignment=TA_LEFT
    )
    section_style = ParagraphStyle(
        'Section',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        textColor=colors.HexColor('#0f172a'),
        spaceBefore=10,
        spaceAfter=6
    )

    # Header with clinic branding
    story.append(Paragraph("<b>CAREVISTA CLINICAL DIAGNOSTICS & PATHOLOGY LAB</b>", header_title_style))
    story.append(Paragraph("NABL Accredited • ISO 15189:2012 Certified • Reg: CV-PATH-2026-9842<br/>Address: Medical Enclave, Sector 4, Apex Healthcare Center", header_sub_style))
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#0284c7'), spaceAfter=12))

    # Patient Details Grid
    patient_info = [
        [
            Paragraph(f"<b>Patient Name:</b> {patient_name}", styles['Normal']),
            Paragraph(f"<b>Report Date:</b> {date_str}", styles['Normal'])
        ],
        [
            Paragraph(f"<b>Age / Gender:</b> {age_gender}", styles['Normal']),
            Paragraph(f"<b>Sample Type:</b> Whole Blood (EDTA/Serum)", styles['Normal'])
        ],
        [
            Paragraph(f"<b>Referred By:</b> {ref_doctor}", styles['Normal']),
            Paragraph(f"<b>Report ID:</b> CV-{abs(hash(patient_name)) % 1000000:06d}", styles['Normal'])
        ]
    ]

    p_table = Table(patient_info, colWidths=[270, 270])
    p_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#f8fafc')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#e2e8f0')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#f1f5f9')),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(p_table)
    story.append(Spacer(1, 14))

    # Report Category Heading
    story.append(Paragraph(f"<b>DEPARTMENT OF HEMATOLOGY & BIOCHEMISTRY: {test_title.upper()}</b>", section_style))

    # Test Results Table
    # table_data structure: [ ["Test Parameter", "Observed Value", "Standard Range", "Unit", "Flag"] ]
    formatted_rows = [
        ["INVESTIGATION / TEST PARAMETER", "OBSERVED VALUE", "REFERENCE INTERVAL", "UNITS", "STATUS"]
    ]
    for row in table_data:
        param, val, ref, unit, flag = row
        flag_text = flag.upper()
        formatted_rows.append([param, val, ref, unit, flag_text])

    t = Table(formatted_rows, colWidths=[180, 95, 135, 65, 65])
    t_style = [
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#0284c7')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 9),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('ALIGN', (1,0), (-1,-1), 'CENTER'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#cbd5e1')),
        ('FONTNAME', (0,1), (-1,-1), 'Helvetica'),
        ('FONTSIZE', (0,1), (-1,-1), 8.5),
    ]

    # Alternate background shading & highlight abnormal rows
    for i in range(1, len(formatted_rows)):
        if i % 2 == 0:
            t_style.append(('BACKGROUND', (0,i), (-1,i), colors.HexColor('#f8fafc')))
        status = formatted_rows[i][4]
        if status in ['LOW', 'HIGH', 'ELEVATED']:
            t_style.append(('TEXTCOLOR', (1, i), (1, i), colors.HexColor('#b91c1c')))
            t_style.append(('FONTNAME', (1, i), (1, i), 'Helvetica-Bold'))
            t_style.append(('TEXTCOLOR', (4, i), (4, i), colors.HexColor('#b91c1c')))
            t_style.append(('FONTNAME', (4, i), (4, i), 'Helvetica-Bold'))

    t.setStyle(TableStyle(t_style))
    story.append(t)
    story.append(Spacer(1, 15))

    # Pathologist comments / clinical remarks
    story.append(Paragraph("<b>CLINICAL INTERPRETATION & PATHOLOGY NOTES:</b>", styles['Heading4']))
    for comment in comments:
        story.append(Paragraph(f"• {comment}", styles['Normal']))
        story.append(Spacer(1, 3))

    story.append(Spacer(1, 15))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#cbd5e1'), spaceAfter=8))

    # Signature Footer
    sign_table = Table([
        [
            Paragraph("<b>Dr. Sunita Kulkarni, MD</b><br/><font size='7' color='#64748b'>Consultant Pathologist (KMC 48921)</font>", styles['Normal']),
            Paragraph("<b>Dr. Vikram Mehta, MD</b><br/><font size='7' color='#64748b'>Chief of Clinical Laboratory Medicine</font>", styles['Normal']),
            Paragraph("<i>*** End of Laboratory Report ***</i><br/><font size='7' color='#64748b'>Strictly for Clinical Interpretation</font>", styles['Normal'])
        ]
    ], colWidths=[180, 180, 180])
    story.append(sign_table)

    doc.build(story)
    print(f"Generated PDF: {filepath}")

# -------------------------------------------------------------------------
# 1. Eshan Waghmare: Complete Blood Count (CBC) & Iron Panel
# -------------------------------------------------------------------------
eshan_data = [
    ["Hemoglobin (Hb)", "10.4", "13.0 - 17.5", "g/dL", "LOW"],
    ["RBC Count", "3.85", "4.5 - 5.9", "mil/uL", "LOW"],
    ["Packed Cell Volume (PCV)", "32.1", "40.0 - 52.0", "%", "LOW"],
    ["Mean Corpuscular Vol (MCV)", "72.4", "80.0 - 100.0", "fL", "LOW"],
    ["Mean Corpuscular Hb (MCH)", "24.1", "27.0 - 33.0", "pg", "LOW"],
    ["Platelet Count", "235,000", "150,000 - 450,000", "/uL", "NORMAL"],
    ["Total Leukocyte Count (WBC)", "6,900", "4,500 - 11,000", "/uL", "NORMAL"],
    ["Serum Ferritin", "14.2", "20.0 - 250.0", "ng/mL", "LOW"],
    ["Serum Iron", "42", "60 - 170", "ug/dL", "LOW"],
    ["Total Iron Binding Capacity", "420", "240 - 450", "ug/dL", "NORMAL"]
]
eshan_comments = [
    "Microcytic hypochromic red cell morphology with decreased hemoglobin and serum ferritin concentration.",
    "Findings are consistent with mild to moderate Nutritional Iron Deficiency Anemia.",
    "Recommend clinical correlation with dietary habits and consultation with prescribing physician for oral iron supplementation."
]
create_pdf_report(
    "Eshan_Waghmare_CBC_Iron_Report.pdf",
    "Eshan Waghmare",
    "24 Yrs / Male",
    "Dr. Arvind Joshi (Internal Medicine)",
    "Complete Blood Count (CBC) & Iron Panel",
    "Blood Test",
    "18-Nov-2026",
    eshan_data,
    eshan_comments
)

# -------------------------------------------------------------------------
# 2. Rahi Tupe: Lipid Panel & Glycemic Health Profile
# -------------------------------------------------------------------------
rahi_data = [
    ["Fasting Blood Glucose", "92", "70 - 99", "mg/dL", "NORMAL"],
    ["Glycated Hemoglobin (HbA1c)", "5.4", "4.0 - 5.6", "%", "NORMAL"],
    ["Total Cholesterol", "228", "< 200", "mg/dL", "HIGH"],
    ["LDL Cholesterol (Bad)", "144", "< 100", "mg/dL", "HIGH"],
    ["HDL Cholesterol (Good)", "56", "> 50", "mg/dL", "NORMAL"],
    ["Triglycerides", "165", "< 150", "mg/dL", "HIGH"],
    ["VLDL Cholesterol", "28", "5 - 30", "mg/dL", "NORMAL"],
    ["Total / HDL Ratio", "4.07", "< 4.5", "Ratio", "NORMAL"],
    ["Serum Creatinine", "0.85", "0.6 - 1.2", "mg/dL", "NORMAL"],
    ["Estimated GFR", "> 90", "> 60", "mL/min", "NORMAL"]
]
rahi_comments = [
    "Fasting glucose and HbA1c indicate normal glycemic control and insulin regulation.",
    "Lipid panel shows borderline hypercholesterolemia with elevated LDL cholesterol and mild hypertriglyceridemia.",
    "Cardiovascular risk assessment suggests initiation of lifestyle modifications: high-fiber Mediterranean diet and routine aerobic activity."
]
create_pdf_report(
    "Rahi_Tupe_Lipid_Metabolic_Profile.pdf",
    "Rahi Tupe",
    "32 Yrs / Female",
    "Dr. Sneha Patil (Endocrinology)",
    "Comprehensive Lipid & Glycemic Metabolic Panel",
    "Lipid Profile",
    "17-Nov-2026",
    rahi_data,
    rahi_comments
)

# -------------------------------------------------------------------------
# 3. Shlok Jalgi: Thyroid & Micronutrient (Vit D / B12) Panel
# -------------------------------------------------------------------------
shlok_data = [
    ["Thyroid Stimulating Hormone (TSH)", "5.82", "0.45 - 4.50", "uIU/mL", "HIGH"],
    ["Free Thyroxine (FT4)", "1.08", "0.82 - 1.77", "ng/dL", "NORMAL"],
    ["Free Triiodothyronine (FT3)", "2.95", "2.0 - 4.4", "pg/mL", "NORMAL"],
    ["25-OH Vitamin D3", "16.4", "30.0 - 100.0", "ng/mL", "LOW"],
    ["Vitamin B12 (Cyanocobalamin)", "185", "211 - 911", "pg/mL", "LOW"],
    ["Serum Calcium", "9.2", "8.6 - 10.2", "mg/dL", "NORMAL"],
    ["Serum Uric Acid", "5.4", "3.5 - 7.2", "mg/dL", "NORMAL"],
    ["Serum Potassium", "4.3", "3.5 - 5.1", "mmol/L", "NORMAL"]
]
shlok_comments = [
    "Mild isolated TSH elevation with preserved free T3 and T4 levels, suggestive of mild Subclinical Hypothyroidism.",
    "Significant 25-OH Vitamin D deficiency (<20 ng/mL) and borderline low Vitamin B12 concentration noted.",
    "Recommend clinical review for Cholecalciferol (Vitamin D3) weekly supplementation and repeating TSH in 8-12 weeks."
]
create_pdf_report(
    "Shlok_Jalgi_Thyroid_Vitamin_Panel.pdf",
    "Shlok Jalgi",
    "29 Yrs / Male",
    "Dr. Vikram Mehta (Internal Medicine)",
    "Thyroid Function & Micronutrient Health Profile",
    "Thyroid Panel",
    "19-Nov-2026",
    shlok_data,
    shlok_comments
)

print("All 3 medical reports generated successfully!")
