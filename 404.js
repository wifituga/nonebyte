"use strict";
// Quien escribe /Watuy o /TACHUY con mayúsculas llega igual. Solo van a estas dos direcciones.
{
  const pedida = location.pathname.toLowerCase().replace(/\/+$/, "");
  if (pedida === "/watuy") location.replace("/watuy/");
  if (pedida === "/tachuy") location.replace("/tachuy/");
}
