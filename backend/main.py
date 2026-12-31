from __future__ import annotations

import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime
from typing import Optional
from urllib.parse import quote

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("DB_PATH", os.path.join(BASE_DIR, "bm_textiles.db"))

WHATSAPP_NUMBER = "919487976770"

app = FastAPI(
    title="B.M Textiles API",
    description="Backend API for B.M Textiles - Prestigious Textiles Showroom & Custom Tailoring",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    db_dir = os.path.dirname(os.path.abspath(DB_PATH))
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS inquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                booking_ref TEXT UNIQUE NOT NULL,
                customer_name TEXT NOT NULL,
                customer_phone TEXT NOT NULL,
                service_type TEXT NOT NULL,
                fabric_choice TEXT DEFAULT '',
                fit_preference TEXT DEFAULT 'Tailored Slim Fit',
                style_details TEXT DEFAULT '',
                notes TEXT DEFAULT '',
                preferred_date TEXT DEFAULT '',
                estimated_total INTEGER DEFAULT 0,
                created_at TEXT NOT NULL
            )
            """
        )


@app.on_event("startup")
def on_startup() -> None:
    init_db()


SHOWROOM_INFO = {
    "name": "B.M Textiles",
    "subtitle": "Prestigious Textiles Showroom",
    "tamil_name": "பி. எம். டெக்ஸ்டைல்ஸ்",
    "proprietor": "Basha",
    "phone": "9487976770",
    "phone_formatted": "+91 94879 76770",
    "secondary_phone": "94430 76531",
    "whatsapp_number": WHATSAPP_NUMBER,
    "whatsapp_url": f"https://wa.me/{WHATSAPP_NUMBER}?text="
    + quote("Hello B.M Textiles! I would like to enquire about fabrics and stitching."),
    "address": "No. 69, Chinna Subrayapillai Street (Opposite Noor Textiles), Puducherry - 605001",
    "hours": "Open Daily: 9:30 AM – 9:30 PM",
    "highlights": [
        "1,000+ Premium Shirting & Suiting Rolls",
        "In-House Master Shirt & Pant Stitching",
        "Custom Blazers, Wedding Suits & Uniforms",
        "Boxed Gift Sets (Zents, IN WORLD & More)",
    ],
}

FABRICS = [
    {
        "id": "giza-white-shirting",
        "name": "Royal Pure White & Ivory Cotton Shirting",
        "category": "shirting",
        "category_label": "Shirting",
        "material": "100% Combed Giza Cotton",
        "width": "58 inches (147 cm)",
        "price_per_meter": 480,
        "standard_cut_meters": 1.6,
        "colors": ["Pure White", "Ivory Cream", "Self-Weave White", "Pearl Stripes"],
        "badge": "Bestseller",
        "image": "/images/coat-rack.jpg",
        "description": "Crisp, breathable pure white and self-textured cotton rolls stocked in floor-to-ceiling variety—ideal for formal shirts, ceremonies, and temple wear.",
        "stitching_suggested": "Custom Shirt Stitching",
    },
    {
        "id": "printed-designer-shirting",
        "name": "Designer Digital & Geometric Printed Shirting",
        "category": "shirting",
        "category_label": "Shirting",
        "material": "Mercerized Cotton & Satin Finish",
        "width": "58 inches (147 cm)",
        "price_per_meter": 420,
        "standard_cut_meters": 1.6,
        "colors": ["Teal Botanical", "Charcoal Abstract", "Terracotta Print", "Indigo Checks"],
        "badge": "Trending",
        "image": "/images/shirting-prints.jpg",
        "description": "Vibrant contemporary prints, subtle checks, and artistic weaves ready to be cut and tailored into standout casual or party shirts.",
        "stitching_suggested": "Custom Shirt Stitching",
    },
    {
        "id": "pastel-linen-shirting",
        "name": "European Linen & Pastel Solid Shirting",
        "category": "shirting",
        "category_label": "Shirting",
        "material": "Linen-Cotton Breathable Blend",
        "width": "58 inches (147 cm)",
        "price_per_meter": 560,
        "standard_cut_meters": 1.6,
        "colors": ["Dusty Rose", "Deep Teal", "Ochre Gold", "Sky Blue", "Sage"],
        "badge": "Summer Pick",
        "image": "/images/hanging-cuts.jpg",
        "description": "Airy coastal-ready linen blends and pastel solids tailored for Puducherry weather with effortless drape and comfort.",
        "stitching_suggested": "Custom Shirt Stitching",
    },
    {
        "id": "executive-stripe-shirting",
        "name": "Executive Stripes & Office Cotton Shirting",
        "category": "shirting",
        "category_label": "Shirting",
        "material": "2-Ply Fine Twill Cotton",
        "width": "58 inches (147 cm)",
        "price_per_meter": 390,
        "standard_cut_meters": 1.6,
        "colors": ["Steel Stripe", "Powder Blue", "Mint", "Classic Check"],
        "badge": "Office Favorite",
        "image": "/images/fabrics-aisle.jpg",
        "description": "Wrinkle-resistant office stripes, micro-dots, and dobby textures designed for crisp all-day tailoring.",
        "stitching_suggested": "Custom Shirt Stitching",
    },
    {
        "id": "worsted-pant-suiting",
        "name": "Executive Worsted Trouser & Pant Suiting",
        "category": "pant",
        "category_label": "Pant & Trouser",
        "material": "Poly-Viscose & Wool-Rich Twill",
        "width": "58 inches (147 cm)",
        "price_per_meter": 620,
        "standard_cut_meters": 1.25,
        "colors": ["Charcoal", "Midnight Navy", "Espresso Brown", "Slate Grey", "Jet Black"],
        "badge": "Tailor's Choice",
        "image": "/images/suiting-collection.jpg",
        "description": "Heavy-drape, crease-retaining suiting rolls curated specifically for sharp formal pants and pleated trousers.",
        "stitching_suggested": "Custom Pant Stitching",
    },
    {
        "id": "stretch-comfort-pant",
        "name": "4-Way Comfort Stretch Formal Pant Cloth",
        "category": "pant",
        "category_label": "Pant & Trouser",
        "material": "Lycra-Infused Fine Gabardine",
        "width": "58 inches (147 cm)",
        "price_per_meter": 540,
        "standard_cut_meters": 1.25,
        "colors": ["Stone Khaki", "Olive", "Deep Navy", "Ash Grey"],
        "badge": "All-Day Comfort",
        "image": "/images/shirting-rolls.jpg",
        "description": "Flexible modern trouser fabric offering clean slim-fit lines without restricting movement.",
        "stitching_suggested": "Custom Pant Stitching",
    },
    {
        "id": "ceremonial-blazer-suiting",
        "name": "Royal Ceremonial Blazer & Tuxedo Suiting",
        "category": "blazer",
        "category_label": "Blazer & Suit",
        "material": "Super 120s Textured Suiting",
        "width": "58 inches (147 cm)",
        "price_per_meter": 980,
        "standard_cut_meters": 3.0,
        "colors": ["Royal Blue", "Plum Wine", "Midnight Black", "Steel Blue"],
        "badge": "Wedding & Party",
        "image": "/images/blazers-display.jpg",
        "description": "Richly textured ceremonial suitings with subtle sheen and structured drape—crafted into bespoke 2-piece and 3-piece coats.",
        "stitching_suggested": "Blazer & Suit Stitching",
    },
    {
        "id": "gifting-combo-boxes",
        "name": "Zents & IN WORLD Shirt-Pant Gift Combo Boxes",
        "category": "combos",
        "category_label": "Combo Boxes",
        "material": "Curated Matched Shirting + Suiting Cut",
        "width": "Pre-packed 1.6m + 1.2m Set",
        "price_per_meter": 1150,
        "standard_cut_meters": 1.0,
        "colors": ["Formal Pair", "Festive Pair", "Corporate Gift Box"],
        "badge": "Gift Ready",
        "image": "/images/shirting-prints.jpg",
        "description": "Signature presentation boxes featuring coordinated shirt and pant lengths—perfect for weddings, festivals, and corporate gifting.",
        "stitching_suggested": "Shirt + Pant Complete Set",
    },
]

STITCHING_SERVICES = [
    {
        "id": "shirt-stitching",
        "title": "Custom Shirt Stitching",
        "tag": "Precision Collar & Cuff",
        "starting_price": 450,
        "turnaround": "2–3 Days",
        "fabric_needed": "1.6m – 2.2m",
        "image": "/images/shirting-rolls.jpg",
        "description": "Hand-measured formal, casual, and festive shirts stitched with crisp interlining, balanced shoulder slope, and clean side seams.",
        "options": [
            "Slim Fit / Tailored Regular / Classic Comfort",
            "Spread, Button-Down, Semi-Cutaway & Mandarin Collars",
            "Single Pocket, Double Utility Pocket or Clean Front",
            "Round, Mitred or French Cuff Detailing",
        ],
    },
    {
        "id": "pant-stitching",
        "title": "Custom Pant & Trouser Stitching",
        "tag": "Sharp Crease & Balance",
        "starting_price": 550,
        "turnaround": "3–4 Days",
        "fabric_needed": "1.2m – 1.4m",
        "image": "/images/suiting-collection.jpg",
        "description": "Tailored trousers engineered for zero knee-bagging and a clean fall over your footwear—built for daily office wear and occasions.",
        "options": [
            "Flat-Front Slim, Straight Formal & Single/Double Pleated",
            "Side-Tab Adjusters or Classic Belt Loops",
            "Cross, Straight or Welt Back Pockets with Reinforced Grip",
            "Exact Break Hemming or Turn-Up Cuffs",
        ],
    },
    {
        "id": "shirt-pant-combo",
        "title": "Shirt + Pant Complete Pair Stitching",
        "tag": "Most Popular Package",
        "starting_price": 950,
        "turnaround": "3–4 Days",
        "fabric_needed": "2.8m – 3.5m Total",
        "image": "/images/showroom-front.jpg",
        "description": "Choose your shirting and trouser rolls from our showroom wall and get the entire outfit tailored together for harmonious fit and proportion.",
        "options": [
            "Complete Top-to-Toe Master Tailor Fitting",
            "Coordinated Thread, Button & Waistband Finishing",
            "Ideal for Weddings, Interviews, Office & Festivals",
            "Complimentary Final Press & Trial Adjustment",
        ],
    },
    {
        "id": "blazer-suit-stitching",
        "title": "Blazer, Coat & 3-Piece Suit Stitching",
        "tag": "Showroom Signature",
        "starting_price": 3200,
        "turnaround": "5–7 Days",
        "fabric_needed": "3.0m – 3.5m",
        "image": "/images/blazers-display.jpg",
        "description": "Structured coats, wedding blazers, and full suits stitched with canvas chest support, satin lining, and custom lapel piping as displayed at B.M Textiles.",
        "options": [
            "Notch, Peak & Shawl Lapel Styles",
            "2-Button Single Breasted or Ceremonial Cuts",
            "Custom Contrast Piping & Designer Buttons",
            "Mid-Stage Fitting Trial Included",
        ],
    },
    {
        "id": "kurta-ethnic-stitching",
        "title": "Kurta, Pathani & Ethnic Tailoring",
        "tag": "Festive & Wedding",
        "starting_price": 750,
        "turnaround": "3–5 Days",
        "fabric_needed": "2.2m – 2.8m",
        "image": "/images/hanging-cuts.jpg",
        "description": "Gracefully tailored kurtas, pyjamas, and bandhgalas cut from our linen, cotton, and jacquard fabrics.",
        "options": [
            "Mandarin Placket with Contrast Buttons",
            "Churidar, Straight Pyjama or Aligarh Cut",
            "Side-Slit Pocket Finishing",
        ],
    },
    {
        "id": "alterations-fit",
        "title": "Precision Alterations & Express Fit",
        "tag": "Quick Turnaround",
        "starting_price": 150,
        "turnaround": "Same / Next Day",
        "fabric_needed": "Ready Garment",
        "image": "/images/coat-rack.jpg",
        "description": "Refining sleeve lengths, shirt waist tapering, trouser hemming, and blazer shoulder/waist tuning for an immaculate silhouette.",
        "options": [
            "Trouser Waist In/Out & Length Hemming",
            "Shirt Sleeve & Body Tapering",
            "Coat Sleeve & Side Seam Adjustments",
        ],
    },
]

GALLERY = [
    {
        "id": "exterior-wide",
        "title": "B.M Textiles Showroom Frontage",
        "caption": "No. 69, Chinna Subrayapillai Street (Opposite Noor Textiles), Puducherry - 605001",
        "category": "Showroom",
        "image": "/images/showroom-exterior.jpg",
    },
    {
        "id": "blazers-mannequins",
        "title": "Tailored Blazers & Ceremonial Display",
        "caption": "Custom stitched royal blue, plum wine, and slate blazers on display",
        "category": "Tailoring",
        "image": "/images/blazers-display.jpg",
    },
    {
        "id": "shirting-prints-wall",
        "title": "Printed & Designer Shirting Collection",
        "caption": "Hundreds of contemporary prints, checks, and gift combo boxes (Zents, IN WORLD)",
        "category": "Shirting",
        "image": "/images/shirting-prints.jpg",
    },
    {
        "id": "suiting-wall",
        "title": "Executive Suiting & Pant Fabric Wall",
        "caption": "Deep charcoal, navy, olive, and twill rolls for bespoke pants and coats",
        "category": "Suiting",
        "image": "/images/suiting-collection.jpg",
    },
    {
        "id": "shirting-rolls-aisle",
        "title": "Pastel Solids, Stripes & Formal Rolls",
        "caption": "Vibrant solid cottons, vertical stripes, and crisp office wear fabrics",
        "category": "Shirting",
        "image": "/images/shirting-rolls.jpg",
    },
    {
        "id": "coat-rack-inside",
        "title": "In-House Coat Rack & Pure White Cottons",
        "caption": "Ready bespoke jackets alongside crisp white shirting rolls",
        "category": "Tailoring",
        "image": "/images/coat-rack.jpg",
    },
    {
        "id": "aisle-view",
        "title": "Air-Conditioned Fabric Showroom Aisle",
        "caption": "Comfortable shopping experience with curated shirting & suiting racks",
        "category": "Showroom",
        "image": "/images/fabrics-aisle.jpg",
    },
    {
        "id": "hanging-linens",
        "title": "Fresh Linen & Pastel Fabric Cuts",
        "caption": "Breezy pastel, teal, and ochre fabric drapes ready for custom cutting",
        "category": "Shirting",
        "image": "/images/hanging-cuts.jpg",
    },
]


class InquiryCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=100)
    customer_phone: str = Field(..., min_length=8, max_length=20)
    service_type: str = Field(..., min_length=2, max_length=80)
    fabric_choice: str = Field(default="", max_length=160)
    fit_preference: str = Field(default="Tailored Slim Fit", max_length=80)
    style_details: str = Field(default="", max_length=200)
    notes: str = Field(default="", max_length=500)
    preferred_date: str = Field(default="", max_length=40)
    estimated_total: int = Field(default=0, ge=0)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "bm-textiles-fastapi", "timestamp": datetime.utcnow().isoformat()}


@app.get("/api/showroom")
def get_showroom():
    return SHOWROOM_INFO


@app.get("/api/fabrics")
def list_fabrics(
    category: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
):
    items = FABRICS
    if category and category.lower() != "all":
        items = [f for f in items if f["category"].lower() == category.lower()]
    if q:
        needle = q.strip().lower()
        items = [
            f
            for f in items
            if needle in f["name"].lower()
            or needle in f["material"].lower()
            or needle in f["description"].lower()
            or needle in f["category_label"].lower()
        ]
    return {"count": len(items), "items": items}


@app.get("/api/stitching-services")
def list_stitching_services():
    return {"count": len(STITCHING_SERVICES), "items": STITCHING_SERVICES}


@app.get("/api/gallery")
def list_gallery(category: Optional[str] = Query(default=None)):
    items = GALLERY
    if category and category.lower() != "all":
        items = [g for g in items if g["category"].lower() == category.lower()]
    return {"count": len(items), "items": items}


@app.post("/api/inquiries", status_code=201)
def create_inquiry(payload: InquiryCreate):
    now = datetime.now()
    created_iso = now.isoformat(timespec="seconds")

    with get_db() as conn:
        cursor = conn.execute("SELECT COUNT(*) FROM inquiries")
        next_num = (cursor.fetchone()[0] or 0) + 1
        booking_ref = f"BMT-{now.strftime('%Y%m%d')}-{next_num:04d}"

        conn.execute(
            """
            INSERT INTO inquiries (
                booking_ref, customer_name, customer_phone, service_type,
                fabric_choice, fit_preference, style_details, notes,
                preferred_date, estimated_total, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                booking_ref,
                payload.customer_name.strip(),
                payload.customer_phone.strip(),
                payload.service_type.strip(),
                payload.fabric_choice.strip(),
                payload.fit_preference.strip(),
                payload.style_details.strip(),
                payload.notes.strip(),
                payload.preferred_date.strip(),
                payload.estimated_total,
                created_iso,
            ),
        )

    wa_lines = [
        f"Hello B.M Textiles! New Stitching / Fabric Enquiry ({booking_ref})",
        f"Name: {payload.customer_name.strip()}",
        f"Phone: {payload.customer_phone.strip()}",
        f"Service: {payload.service_type.strip()}",
    ]
    if payload.fabric_choice.strip():
        wa_lines.append(f"Fabric: {payload.fabric_choice.strip()}")
    if payload.fit_preference.strip():
        wa_lines.append(f"Fit: {payload.fit_preference.strip()}")
    if payload.style_details.strip():
        wa_lines.append(f"Style: {payload.style_details.strip()}")
    if payload.preferred_date.strip():
        wa_lines.append(f"Preferred Visit: {payload.preferred_date.strip()}")
    if payload.notes.strip():
        wa_lines.append(f"Notes: {payload.notes.strip()}")

    whatsapp_url = f"https://wa.me/{WHATSAPP_NUMBER}?text=" + quote("\n".join(wa_lines))

    return {
        "message": "Your enquiry has been recorded! Our master tailor will assist you shortly.",
        "booking_ref": booking_ref,
        "created_at": created_iso,
        "whatsapp_url": whatsapp_url,
    }


@app.get("/api/inquiries")
def list_inquiries(limit: int = Query(default=20, ge=1, le=100)):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM inquiries ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
    return {"count": len(rows), "items": [dict(r) for r in rows]}
