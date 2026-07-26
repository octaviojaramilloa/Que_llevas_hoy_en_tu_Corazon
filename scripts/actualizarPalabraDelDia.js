import "dotenv/config";
import { actualizarPalabraDelDia } from "../server/palabraDelDia.js";

actualizarPalabraDelDia()
  .then(resultado => {
    console.log("Palabra del día actualizada:");
    console.log(resultado);
  })
  .catch(err => {
    console.error("Error actualizando la Palabra del día:", err.message);
    process.exitCode = 1;
  });
