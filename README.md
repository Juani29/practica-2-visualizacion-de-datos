# Práctica 2 - Visualización de datos

Visualización interactiva con scroll sobre la crisis de la vivienda en España durante 2021. El proyecto compara Málaga con los municipios seleccionados para estudiar la relación entre vivienda turística, alquiler, vivienda no principal y renta.

- Beeswarm del alquiler por municipio.
- Dispersión entre turismo y alquiler.
- Cambio de eje hacia viviendas no principales.
- Buscador de municipios.
- Mapa de puntos con las coordenadas de los municipios.
- Filtros por tipología de vivienda, renta y tamaño del municipio.

El mapa se activa al llegar al último bloque de la historia, "¿Dónde está caro el alquiler?". La selección final se limita a asociaciones descriptivas y no demuestra causalidad.

## Estructura

```text
practica-2-visualizacion-de-datos/
├── index.html
├── styles.css
├── app.js
├── README.md
├── LICENSE
├── dataset_final_10_municipos_por_provincia_2021.csv
└── coordenadas.csv
```

- `index.html`: estructura y contenido narrativo.
- `styles.css`: estilos y adaptación responsive.
- `app.js`: carga del CSV, preparación de datos y visualizaciones D3.js.
- `dataset_final_10_municipos_por_provincia_2021.csv`: dataset integrado usado por la aplicación.
- `coordenadas.csv`: código, latitud y longitud de los 502 municipios.

## Datos

La aplicación carga directamente dos archivos CSV:

```text
dataset_final_10_municipos_por_provincia_2021.csv
coordenadas.csv
```

El dataset principal contiene 502 municipios y 42 variables. `app.js` convierte los campos necesarios al formato usado por la visualización:

- `viviendas_turisticas_2021_08_pct`: turismo en agosto de 2021.
- `viviendas_no_principales_pct`: porcentaje de viviendas no principales.
- `ALQM2_LV_M_VC_21`: alquiler mediano por m² en vivienda colectiva.
- `ALQM2_LV_M_VU_21`: alquiler mediano por m² en vivienda unifamiliar/rural.
- `renta_menos_10000_mujeres_pct`: mujeres con ingresos inferiores a 10.000 euros.
- `total_viviendas_censo2021`: total de viviendas del Censo de 2021.

El archivo de coordenadas contiene `codigo_municipio`, `latitud` y `longitud`. Los números con coma decimal se convierten a formato numérico. Los códigos municipales se mantienen como texto de cinco dígitos y se utilizan para unir ambos archivos.

## Mapa

El mapa utiliza puntos geográficos sobre las coordenadas municipales. Permite visualizar:

- Alquiler mediano por m² en vivienda colectiva o unifamiliar/rural.
- Porcentaje de viviendas turísticas.

Los valores se representan con una escala cuantílica de cinco colores. Los municipios sin dato aparecen como círculos huecos. Málaga se muestra mediante un anillo destacado.

El contorno territorial se carga desde `es-atlas`, y TopoJSON se utiliza para convertir la geometría provincial antes de dibujarla con D3.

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

La aplicación utiliza las siguientes dependencias cargadas desde CDN:

- D3.js 7.9.0.
- TopoJSON Client 3.1.0.
- es-atlas 0.6.0 para los contornos provinciales.
- Google Fonts.

Para ejecutar el proyecto se necesita un servidor web local y conexión a Internet para cargar las dependencias externas.

## Alcance y límites

- Los datos corresponden a 2021.
- La muestra contiene diez municipios con mayor parque inmobiliario por provincia, más Ceuta y Melilla.
- No representa a todos los municipios españoles.
- Los municipios sin dato de alquiler no se representan.
- En el mapa, los municipios sin dato aparecen como círculos huecos.
- Las comparaciones se realizan por casos completos.
- Las asociaciones no deben interpretarse como relaciones causales.

## Fuentes

- INE: viviendas turísticas, renta y Censo de 2021.
- MIVAU/SERPAVI: índices de alquiler de vivienda.
- Dataset integrado: `dataset_final_10_municipos_por_provincia_2021.csv`.
- Coordenadas municipales: Nomenclátor Geográfico de Municipios de IGN/CNIG.
- Contornos provinciales: es-atlas.

## Licencia

El código se publica bajo la licencia MIT incluida en `LICENSE`.