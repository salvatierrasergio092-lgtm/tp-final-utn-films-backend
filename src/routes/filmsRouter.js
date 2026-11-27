import { Router } from "express"
import {
  deleteFilms,
  filterFilms,
  getFilmById,
  getFilms,
  patchFilm,
  postFilm
} from "../controllers/filmsControllers.js"

const filmsRouter = Router()

filmsRouter.get("/search", filterFilms)
filmsRouter.get("/", getFilms)
filmsRouter.get("/:id", getFilmById)
filmsRouter.post("/", postFilm)
filmsRouter.patch("/:id", patchFilm)
filmsRouter.delete("/:id", deleteFilms)

export { filmsRouter }