import os
from PIL import Image, ImageDraw, ImageFont

output_dir = r"C:\Users\ADMIN\.gemini\antigravity\scratch\carevista\sample_reports"
os.makedirs(output_dir, exist_ok=True)

def render_report_image(filename, patient_name, age_gender, doctor, test_title, date_str, rows, remarks):
    width, height = 1200, 1500
    img = Image.new("RGB", (width, height), "#ffffff")
    draw = ImageDraw.Draw(img)

    try:
        font_title = ImageFont.truetype("arial.ttf", 36)
        font_sub = ImageFont.truetype("arial.ttf", 20)
        font_bold = ImageFont.truetype("arialbd.ttf", 22)
        font_regular = ImageFont.truetype("arial.ttf", 20)
        font_small = ImageFont.truetype("arial.ttf", 18)
    except:
        font_title = font_sub = font_bold = font_regular = font_small = ImageFont.load_default()

    # Top Banner
    draw.rectangle([(0, 0), (width, 140)], fill="#0369a1")
    draw.text((50, 30), "CAREVISTA CLINICAL DIAGNOSTICS & PATHOLOGY LAB", fill="#ffffff", font=font_title)
    draw.text((50, 85), "Accreditation: NABL / ISO-15189 Certified  •  Apex Healthcare Center  •  Tel: +91 20 2589 0000", fill="#bae6fd", font=font_sub)

    # Patient Details Box
    draw.rounded_rectangle([(40, 160), (width - 40, 270)], radius=12, fill="#f8fafc", outline="#cbd5e1", width=2)
    draw.text((60, 180), f"Patient Name: {patient_name}", fill="#0f172a", font=font_bold)
    draw.text((60, 220), f"Age / Gender: {age_gender}", fill="#334155", font=font_regular)
    draw.text((650, 180), f"Date of Collection: {date_str}", fill="#334155", font=font_regular)
    draw.text((650, 220), f"Referring Doctor: {doctor}", fill="#334155", font=font_regular)

    # Section Title
    draw.text((45, 300), f"DEPARTMENT OF BIOCHEMISTRY & PATHOLOGY: {test_title.upper()}", fill="#0284c7", font=font_bold)
    draw.line([(40, 335), (width - 40, 335)], fill="#0284c7", width=3)

    # Table Header
    y = 360
    draw.rectangle([(40, y), (width - 40, y + 45)], fill="#0284c7")
    draw.text((60, y + 10), "TEST PARAMETER", fill="#ffffff", font=font_bold)
    draw.text((450, y + 10), "OBSERVED VALUE", fill="#ffffff", font=font_bold)
    draw.text((700, y + 10), "REFERENCE RANGE", fill="#ffffff", font=font_bold)
    draw.text((950, y + 10), "UNITS", fill="#ffffff", font=font_bold)
    draw.text((1070, y + 10), "FLAG", fill="#ffffff", font=font_bold)

    y += 45
    for i, row in enumerate(rows):
        param, val, ref, unit, flag = row
        bg_color = "#f8fafc" if i % 2 == 0 else "#ffffff"
        draw.rectangle([(40, y), (width - 40, y + 42)], fill=bg_color, outline="#e2e8f0", width=1)

        val_color = "#b91c1c" if flag in ["LOW", "HIGH", "ELEVATED"] else "#0f172a"
        flag_color = "#b91c1c" if flag in ["LOW", "HIGH", "ELEVATED"] else "#15803d"

        draw.text((60, y + 10), param, fill="#1e293b", font=font_regular)
        draw.text((470, y + 10), val, fill=val_color, font=font_bold)
        draw.text((700, y + 10), ref, fill="#64748b", font=font_regular)
        draw.text((950, y + 10), unit, fill="#64748b", font=font_regular)
        draw.text((1070, y + 10), flag, fill=flag_color, font=font_bold)
        y += 42

    # Clinical Remarks
    y += 30
    draw.text((45, y), "CLINICAL PATHOLOGY REMARKS:", fill="#0f172a", font=font_bold)
    y += 35
    for r in remarks:
        draw.text((60, y), f"• {r}", fill="#334155", font=font_regular)
        y += 30

    # Footer
    y = height - 120
    draw.line([(40, y), (width - 40, y)], fill="#cbd5e1", width=1)
    draw.text((60, y + 20), "Dr. Sunita Kulkarni, MD (Pathology)", fill="#0f172a", font=font_bold)
    draw.text((60, y + 50), "Senior Consultant Pathologist", fill="#64748b", font=font_small)
    draw.text((700, y + 20), "Dr. Vikram Mehta, MD (Internal Medicine)", fill="#0f172a", font=font_bold)
    draw.text((700, y + 50), "Director of Clinical Diagnostic Services", fill="#64748b", font=font_small)

    filepath = os.path.join(output_dir, filename)
    img.save(filepath, "PNG", quality=95)
    print(f"Generated Image: {filepath}")

# Generate PNG for each
from generate_sample_reports import eshan_data, eshan_comments, rahi_data, rahi_comments, shlok_data, shlok_comments

render_report_image(
    "Eshan_Waghmare_CBC_Iron_Report.png",
    "Eshan Waghmare",
    "24 Yrs / Male",
    "Dr. Arvind Joshi",
    "Complete Blood Count (CBC) & Iron Panel",
    "18-Nov-2026",
    eshan_data,
    eshan_comments
)

render_report_image(
    "Rahi_Tupe_Lipid_Metabolic_Profile.png",
    "Rahi Tupe",
    "32 Yrs / Female",
    "Dr. Sneha Patil",
    "Lipid & Metabolic Profile",
    "17-Nov-2026",
    rahi_data,
    rahi_comments
)

render_report_image(
    "Shlok_Jalgi_Thyroid_Vitamin_Panel.png",
    "Shlok Jalgi",
    "29 Yrs / Male",
    "Dr. Vikram Mehta",
    "Thyroid & Micronutrient Panel",
    "19-Nov-2026",
    shlok_data,
    shlok_comments
)

print("All PNG sample report images created!")
