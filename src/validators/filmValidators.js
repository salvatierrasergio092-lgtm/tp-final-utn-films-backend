import z from "zod";

const GENRES = [
  "ciencia ficción",
  "drama",
  "acción",
  "crimen",
  "romance",
  "aventura",
  "fantasía",
  "thriller",
  "musical",
  "comedia",
  "terror",
  "animación",
];

const filmSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "El título no puede estar vacío")
    .max(150, "El título no puede superar los 150 caracteres"),

  year: z.coerce
    .number()
    .int("El año de estreno debe ser un número entero")
    .min(1888, "El año debe ser posterior a 1888")
    .max(
      new Date().getFullYear() + 5,
      "El año de estreno no puede ser tan futuro",
    ),

  genre: z.enum(GENRES, {
    error: "El género seleccionado no es válido",
  }),

  director: z
    .string()
    .trim()
    .max(100, "El nombre del director no puede superar los 100 caracteres")
    .optional()
    .default("No especificado"),

  synopsis: z
    .string()
    .trim()
    .max(1000, "La sinopsis no puede superar los 1000 caracteres")
    .optional()
    .default(""),

  posterUrl: z
    .string()
    .trim()
    .refine((val) => val === "" || /^https?:\/\/.+/.test(val), {
      message: "La URL de la portada debe comenzar con http:// o https://",
    })
    .optional()
    .default(""),
});

export { filmSchema, GENRES };
