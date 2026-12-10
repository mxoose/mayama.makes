/**
 * MAYAMA MAKES — Studio Configuration
 * Edit this file to update your Google Apps Script URL, currency, hours, lookbook items, or prices.
 */
const STUDIO_CONFIG = {
  brandName: "MAYAMA MAKES",
  locationLabel: "BY APPOINTMENT · PRIVATE ATELIER",
  studioAddress: "Private Studio — Full address shared upon fitting confirmation",
  pickupHours: "Tue–Fri 11:00 AM – 6:00 PM · Sat 11:00 AM – 4:00 PM",
  instagramHandle: "@mayama.makes",
  instagramUrl: "https://www.instagram.com/mayama.makes",
  contactEmail: "hello@mayamamakes.com",

  // Currency & Default Measurement Unit
  currencyCode: "USD",
  currencySymbol: "$",
  defaultUnit: "in", // "in" or "cm"

  // Paste your deployed Google Apps Script Web App (/exec) URL below:
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbz2_Ma7x2XOsd6yxZf3Ua3mjyFiwCDMjcapxaQguOv5-yjMWXs62Lnc4zNg9-L99OzLyA/exec",

  heroImage: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=85",

  lookbookItems: [
    {
      title: "Draped Silk Evening Gown",
      fabric: "100% Silk Charmeuse",
      description: "Bias-cut silhouette with hand-rolled hem and internal French boning.",
      image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80"
    },
    {
      title: "Structured Wool Blazer",
      fabric: "Italian Virgin Wool",
      description: "Canvas-interlined lapel, custom shoulder slope, and horn buttons.",
      image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80"
    },
    {
      title: "Pleated Linen Trousers",
      fabric: "Heavyweight Belgian Linen",
      description: "High-waisted double pleat tailored to exact break and stride.",
      image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80"
    },
    {
      title: "Corseted Bridal Bodice",
      fabric: "Silk Organza & Tulle",
      description: "Multi-fitting bespoke construction with concealed spiral steel boning.",
      image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80"
    }
  ],

  alterationServices: [
    {
      name: "Trouser & Denim Hemming",
      detail: "Original hem, blind stitch, or cuffed finish · 3–5 business days",
      startingAmount: 20
    },
    {
      name: "Waist, Seat & Taper Adjustment",
      detail: "Precision taking-in or letting-out along seams · 4–6 business days",
      startingAmount: 35
    },
    {
      name: "Blazer & Coat Tailoring",
      detail: "Sleeve shortening from crown or cuff, side suppression · 5–7 business days",
      startingAmount: 55
    },
    {
      name: "Formal & Eveningwear Alterations",
      detail: "Straps, bodice contouring, multi-layer hems · 7–10 business days",
      startingAmount: 75
    },
    {
      name: "Bridal Gown Tailoring",
      detail: "Bustle creation, structural bodice fit, train hemming · 2–4 weeks",
      startingAmount: 180
    },
    {
      name: "Zipper & Seam Restoration",
      detail: "Invisible zippers, lining replacement, invisible mending · 3–5 business days",
      startingAmount: 25
    }
  ]
};