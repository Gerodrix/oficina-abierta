# Guía de la demo

[Tablero publicado](https://geronimo-odriozola.pages.dev/oficina-abierta/) · [Arquitectura](docs/CASE-STUDY.md) · [Instalación](README.md)

## Recorrido en una entrevista

1. Abrí **Recorrido guiado**. En Norte, compará uno y tres días. Explicá por qué la asistencia deja de bloquear la oferta mientras el inglés sigue en revisión.
2. Importá una segunda copia. Cambian los espacios y las mayúsculas pero la tarjeta representa el mismo aviso.
3. Aprobá el CV de ejemplo y cambialo. Volvé a aprobar y elegí **Sin respuesta**. El ejercicio termina en revisión. Reinicialo para ver el camino con comprobante.
4. Volvé al tablero, abrí una tarjeta y cambiala a Preparación. También podés arrastrarla. Recargá y consultá el historial.
5. En **Agregar vacante**, cargá el ejemplo. Buscá Bruma y alterná entre lista y tablero. **Restablecer** vuelve a los nueve ejemplos originales y elimina los cambios de la demo.

## Límites de la simulación

El recorrido usa una copia independiente. No altera las tarjetas. El tablero guarda hasta 50 avisos y sus etapas en localStorage. Quienes compartan el mismo perfil del navegador y origen pueden ver esos cambios. El alojamiento recibe solicitudes normales de archivos. La demo no envía los textos ingresados a un servidor ni accede a Gmail.

Las fichas permiten descargar un ejemplo TXT de QA o soporte. En Luma se oculta esa opción por una restricción de IA. Cambiar una tarjeta a Enviadas simula una etapa. La aplicación privada exige comprobantes y mantiene controles adicionales.

## Publicación segura

Publicar solo el contenido de web/ bajo la ruta oficina-abierta/ del portfolio. Conservar los demás recursos del sitio. El enlace de regreso usa la raíz del dominio. Las rutas de módulos y estilos son relativas. La interfaz sigue el idioma del portfolio en la primera visita y permite cambiarlo. El texto de cada oferta se conserva en el idioma original.
