# Práctica 2 - Visualización de datos

Visualización interactiva sobre la crisis de la vivienda en España durante 2021. El proyecto compara Málaga con los municipios seleccionados para estudiar la relación entre vivienda turística, alquiler, vivienda no principal y renta.

## Estado actual

La versión actual es un prototipo narrativo con scroll:

- Beeswarm del alquiler por municipio.
- Dispersión entre turismo y alquiler.
- Cambio de eje hacia viviendas no principales.
- Perfil de percentiles de Málaga.
- Buscador de municipios.
- Filtros por tipología de vivienda, renta y tamaño del municipio.

La visualización se limita a asociaciones descriptivas y no demuestra causalidad.

## Estructura

```text
practica2-visualizacion-de-datos/
├── index.html
├── styles.css
├── app.js
├── README.md
├── LICENSE
└── dataset_final_10_municipos_por_provincia_2021.csv
```

- `index.html`: estructura y contenido narrativo.
- `styles.css`: estilos y adaptación responsive.
- `app.js`: carga del CSV, preparación de datos y visualizaciones D3.js.
- `dataset_final_10_municipos_por_provincia_2021.csv`: dataset integrado usado por la aplicación.

## Datos

La aplicación carga directamente:

```text
dataset_final_10_municipos_por_provincia_2021.csv
```

El archivo CSV contiene 502 municipios y 42 variables. `app.js` convierte los campos necesarios al formato usado por la visualización:

- `viviendas_turisticas_2021_08_pct`: turismo en agosto de 2021.
- `viviendas_no_principales_pct`: porcentaje de viviendas no principales.
- `ALQM2_LV_M_VC_21`: alquiler mediano por m² en vivienda colectiva.
- `ALQM2_LV_M_VU_21`: alquiler mediano por m² en vivienda unifamiliar/rural.
- `renta_menos_10000_mujeres_pct`: mujeres con ingresos inferiores a 10.000 euros.
- `total_viviendas_censo2021`: total de viviendas del Censo de 2021.

Los números con coma decimal se convierten a formato numérico. Los códigos municipales se mantienen como texto de cinco dígitos.

## Ejecución local

El navegador debe cargar el CSV desde un servidor web. No se recomienda abrir `index.html` con `file://`.

Desde la carpeta del repositorio:

```powershell
python -m http.server 8000
```

Después abrir:

```text
http://localhost:8000
```

## Dependencias

La aplicación utiliza D3.js 7.9.0 cargado desde CDN y Google Fonts. Para ejecutar el proyecto se necesita únicamente un servidor web local y conexión a Internet para cargar esas dependencias.

## Alcance y límites

- Los datos corresponden a 2021.
- La muestra contiene diez municipios con mayor parque inmobiliario por provincia, más Ceuta y Melilla.
- No representa a todos los municipios españoles.
- Los municipios sin dato de alquiler no se representan.
- Las comparaciones se realizan por casos completos.
- Las asociaciones no deben interpretarse como relaciones causales.

## Fuentes

- INE: viviendas turísticas, renta y Censo de 2021.
- MIVAU/SERPAVI: índices de alquiler de vivienda.
- Dataset integrado: `dataset_final_10_municipos_por_provincia_2021.csv`.

## Licencia

El código se publica bajo la licencia MIT incluida en `LICENSE`.