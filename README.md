# Valkruz 3.0

App Android (celular): la Biblia en capítulos actuados por personajes animados, con voces neuronales sin Internet,
en español, 66 niveles (uno por libro), lecciones y retos. Sin anuncios, pagos ni registro.

## Instalar
Abre `Valkruz.apk` y permite "instalar apps desconocidas". Necesita Android 5.0+, procesador ARM y unos 300 MB libres.
La primera narración de cada idioma tarda más porque la app prepara la voz.


## Personalizar
`app/assets/config.js` (modos de estudio, sagas, portadas), `lessons.js` (lo que enseña cada libro),
`i18n.js` (textos), `art.js` (personajes y escenarios), `style.css` (colores).

## Compilar
En Ubuntu/Debian: instala los paquetes indicados en `build.sh` y ejecútalo. La primera vez `tools/voces.sh` descarga
las voces y librerías (~200 MB). `lumbrera.keystore` (clave lumbrera123) firma la app: guárdala en privado.

## Créditos y licencias
- Texto: Reina-Valera 1909 (dominio público). Vía github.com/seven1m/open-bibles
- Voces Piper: es_MX claude (Apache 2.0), es_MX ald (Unlicense), pt_BR faber (CC0), en_US ryan (CC BY-NC-SA 4.0, solo uso no comercial)
- Motor: sherpa-onnx (Apache 2.0), ONNX Runtime (MIT), datos espeak-ng (GPL 3)
- Logo y algunas portadas: recortes del diseño aportado por el dueño del proyecto. Fuente Cormorant Garamond (OFL).
