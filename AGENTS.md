# Architecture rules
- Keep sourced name day supplements in a separate static data module with individual source URLs; this preserves offline calendar access and attribution without requiring live scraping.
- Resolve sourced movable name days against each year's Orthodox Easter, never by reusing the source year's fixed date.
- Fetch the current public daily wish through the read-only daily-wish Cloud function with a fixed source URL and short cache; do not expose source HTML or pretend it belongs to the selected calendar date.
