INSERT IGNORE INTO waste_categories (name, description, base_health_risk_score, active) VALUES
('Household Waste', 'General domestic solid waste and daily household refuse', 15, true),
('Plastic Waste', 'Single-use plastics, packaging, bottles, and non-biodegradable polymers', 20, true),
('Organic Waste', 'Food scraps, garden waste, and biodegradable organic matter', 22, true),
('Construction Waste', 'Concrete debris, bricks, wood, tiles, and renovation rubble', 12, true),
('Industrial Waste', 'Manufacturing byproducts, chemical containers, and commercial scrap', 30, true),
('Other', 'Miscellaneous municipal waste not covered by standard categories', 10, true);
