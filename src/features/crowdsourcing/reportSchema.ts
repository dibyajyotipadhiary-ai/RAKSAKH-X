import { z } from "zod";

export const crowdReportSchema = z.object({
  category: z.enum(
    [
      "flood",
      "fire",
      "earthquake",
      "road_blockage",
      "building_damage",
      "bridge_damage",
      "landslide",
      "cyclone_damage",
      "power_failure",
      "other",
    ],
    {
      message: "Please select a hazard category",
    }
  ),

  severity: z.enum(["critical", "high", "medium", "low"], {
    message: "Please select a severity level",
  }),

  location: z.string().min(3, "Location landmark must be at least 3 characters"),
  district: z.string().min(2, "District is required"),
  state: z.string().min(2, "State is required"),

  latitude: z.coerce
    .number()
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90"),
  longitude: z.coerce
    .number()
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180"),

  description: z
    .string()
    .min(10, "Please provide a description of at least 10 characters")
    .max(1000, "Description cannot exceed 1000 characters"),

  reporterName: z.string().min(2, "Your name or callsign is required"),
  reporterPhone: z.string().optional(),
});

export type CrowdReportFormValues = z.infer<typeof crowdReportSchema>;