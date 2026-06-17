<img width="1908" height="817" alt="image" src="https://github.com/user-attachments/assets/d10e478d-4761-43b9-9e39-a0efd131f140" />

# Cosmic 

Experiencia 3D avanzada de exploración cósmica construida con Three.js.

## Inicio rápido en Windows

1. Descomprime la carpeta completa.
2. Haz doble clic en `INICIAR_NEXUS.bat`.
3. El navegador abrirá `http://localhost:5500`.
4. Para detener el servidor, vuelve a PowerShell y presiona `Ctrl + C`.

También puedes ejecutar manualmente:

```powershell
py -m http.server 5500
```

## Funciones principales

- Introducción tipo portal/zoom controlada por scroll.
- Navegación multiescala: universo, Grupo Local, Vía Láctea, Sistema Solar y Tierra.
- Galaxias vecinas, nebulosa, red cósmica, estrellas catalogadas y agujero negro.
- Planetas PBR con mapas, nubes, atmósferas, relieve, anillos y lunas.
- Sol procedural, corona, lens flare, tormentas solares y arcos de plasma.
- Campo gravitacional, zona habitable, vectores orbitales y masa solar editable.
- Sonda N-body experimental con perturbaciones de planetas gigantes.
- Supernova interactiva, tour, vuelo libre, WebXR/VR y audio procedural.
- Buscador de destinos, historia guiada, telemetría, capturas PNG y calidad adaptativa.

## Controles

- Arrastrar: orbitar.
- Rueda: zoom.
- `W A S D`: movimiento en vuelo libre.
- `R / F`: subir o bajar.
- `Espacio`: reproducir o pausar la evolución.
- `1–5`: vistas rápidas.
- `Ctrl + K`: buscador.
- `L`: laboratorio.
- `C`: captura PNG.
- `Esc`: cerrar paneles.

## Nota científica

La evolución temporal y las escalas se comprimen para crear una experiencia navegable. Los parámetros principales se inspiran en astronomía real, pero las posiciones, tamaños y velocidades visuales no están representados en una única escala física.

## Requisitos

- Navegador moderno con WebGL 2 recomendado.
- Conexión a Internet para cargar los módulos oficiales de Three.js desde CDN.
- Python 3 para el servidor local.
