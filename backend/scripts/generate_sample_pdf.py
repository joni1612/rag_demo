"""One-off fixture generator: writes a small multi-page sample PDF to data/sample.pdf."""

from fpdf import FPDF

OUTPUT_PATH = "data/sample.pdf"

PAGES = [
    """Orbital Coffee Roasters -Company Overview

Orbital Coffee Roasters was founded in 2014 in Portland, Oregon, by former aerospace
engineer Mira Solano. The company specializes in small-batch, direct-trade coffee
sourced from cooperatives in Ethiopia, Colombia, and Indonesia. Orbital operates three
retail locations and a wholesale roasting facility that supplies over 120 cafes across
the Pacific Northwest. The company's mission is to make traceable, high-quality coffee
accessible without the premium markup typical of specialty roasters. Orbital publishes
the exact farm, altitude, and processing method for every bag it sells, and pays
producers an average of 30 percent above the Fair Trade minimum price.""",
    """Roasting Process and Quality Control

Every batch of green coffee arriving at the Orbital facility is cupped by at least two
certified Q-graders before roasting begins. Beans are roasted in 25-kilogram batches
using a Loring Smart Roast drum roaster, chosen for its lower emissions compared to
traditional drum roasters. Roast profiles are logged digitally and can be reproduced
exactly for any bag sold, which lets the quality control team catch drift in flavor
over time. After roasting, beans rest for a minimum of 48 hours before being packed
into one-way valve bags. Random samples from each batch are cupped again post-roast
to confirm the profile matches the target before the batch is approved for sale.""",
    """Sustainability Commitments

Orbital Coffee Roasters has committed to carbon-neutral roasting operations by 2027.
Current initiatives include solar panels covering 60 percent of the roasting
facility's energy needs, a compostable packaging line introduced in 2022, and a
reusable jute-bag return program for wholesale customers. The company also funds a
shade-grown reforestation project in partnership with two of its Ethiopian supplier
cooperatives, planting native trees alongside coffee plants to improve biodiversity
and soil health. Annual sustainability reports are published on the company website
and audited by a third-party environmental consultancy.""",
    """Retail and Community Programs

Orbital's three retail cafes each host a free public cupping session on the first
Saturday of every month, where customers can taste coffees side by side with the
roasters who produced them. The company also runs a barista training program for
formerly incarcerated individuals in partnership with a local nonprofit, which has
graduated 45 participants since 2019, most of whom have gone on to paid roles at
Orbital or partner cafes. Orbital donates leftover pastries from its cafes daily to
two Portland-area shelters, and rounds up customer purchases to the nearest dollar
to fund a scholarship for hospitality students at Portland Community College.""",
]


def main() -> None:
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)

    for page_text in PAGES:
        pdf.add_page()
        pdf.set_font("Helvetica", size=12)
        pdf.multi_cell(0, 8, page_text)

    pdf.output(OUTPUT_PATH)
    print(f"Wrote {len(PAGES)} pages to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
