# Mobile alternatives allergen layout — 2026-12-28
Owner screenshot 862 confirmed allergen headings and warning paragraphs were individual direct flex children beside the product photograph and body, compressing the name into a one-character-wide column.
- Allergen warnings and selected-filter notice now render as one block inside the alternative card body, just before nutrition/ingredient controls. Preserve warning text, evidence, classification and optional filters.
- Defensive responsive card flex wrapping and full-width rules prevent non-body direct children from constricting the product text. Existing narrow-screen stacked layout retained.
- Local integration/ingredient classifier tests passed; includes three warnings (wheat, soy, gluten) and selected-filter notice grouped in one block. Local Chromium executable was missing; live browser verification is required.
- No scanner, homepage or search logic changes.
