# Martin Vidal · Peluquerías y Estética

Página web de Martin Vidal (8 sedes en Bogotá y una en Villavicencio), con asistente de citas que arma el mensaje y lo abre en el WhatsApp de la sede.

## Archivos

- `index.html`: la página. Se genera; no se edita a mano.
- `_build/plantilla.html`: la página que sí se edita (textos, secciones, estilos).
- `_build/build.py`: convierte la plantilla en `index.html` y arma cada foto con AVIF, WebP y JPG a partir de `img/imagenes.json`.
- `asistente.js`: el asistente de citas. Arriba están los servicios (`SERVICIOS`) y las sedes con su WhatsApp y los servicios que ofrece cada una (`SEDES`).
- `img/`: solo las fotos que usa la página. El resto de la sesión de fotos está fuera del repositorio.

## Cambiar algo

```
python _build/build.py
```

Para usar una foto nueva de la sesión: copia sus archivos (`.avif`, `.webp`, `.jpg` y `-1200`) a la carpeta de su sección en `img/` y llama `{{pic ID | sizes}}` en la plantilla.

## Pendiente

- Nombres y cargos del equipo (`[Nombre]` y `[Cargo]` en la plantilla).
- Horarios de las sedes (hoy solo está el de Chicó Navarra).
- Agente de IA con Go High Level y conexión con el sistema de agenda de las sedes.
