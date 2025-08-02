import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, jsonb, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const properties = pgTable("properties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(),
  location: jsonb("location").notNull(), // { city, state, pincode, address, coordinates: { lat, lng } }
  propertyType: text("property_type").notNull(), // apartment, house, villa, plot, penthouse, studio, duplex, farmhouse, commercial, office
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  area: integer("area").notNull(), // in sq ft
  amenities: jsonb("amenities").notNull().default('[]'), // array of amenities
  images: jsonb("images").notNull().default('[]'), // array of image URLs
  listedDate: timestamp("listed_date").notNull().defaultNow(),
  status: text("status").notNull().default('active'), // active, sold, rented
  pricePerSqft: decimal("price_per_sqft", { precision: 10, scale: 2 }),
  featured: boolean("featured").default(false),
});

export const nearbyAmenities = pgTable("nearby_amenities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  propertyId: varchar("property_id").notNull().references(() => properties.id),
  type: text("type").notNull(), // school, hospital, restaurant, mall, transport
  name: text("name").notNull(),
  address: text("address").notNull(),
  distance: real("distance").notNull(), // in km
  duration: text("duration"), // travel time string
  placeId: text("place_id"), // Google Places ID
  rating: real("rating"),
  userRatingsTotal: integer("user_ratings_total"),
  coordinates: jsonb("coordinates").notNull(), // { lat, lng }
  cached_at: timestamp("cached_at").notNull().defaultNow(),
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  listedDate: true,
});

export const insertNearbyAmenitySchema = createInsertSchema(nearbyAmenities).omit({
  id: true,
  cached_at: true,
});

export const propertySearchSchema = z.object({
  city: z.string().optional(),
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().min(0).optional(),
  propertyType: z.array(z.string()).optional(),
  minBedrooms: z.number().min(0).optional(),
  sortBy: z.enum(['price_low', 'price_high', 'date_new', 'date_old', 'relevance']).default('relevance'),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(50).default(12),
});

export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type NearbyAmenity = typeof nearbyAmenities.$inferSelect;
export type InsertNearbyAmenity = z.infer<typeof insertNearbyAmenitySchema>;
export type PropertySearchParams = z.infer<typeof propertySearchSchema>;
