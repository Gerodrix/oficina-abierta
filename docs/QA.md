# QA · Evidencia y reproducción

[Inicio](../README.md) · [Decisiones de arquitectura](CASE-STUDY.md)

## Controles ejecutables

| Riesgo | Prueba | Resultado esperado |
|---|---|---|
| «Tres» se interpreta distinto de «3» | [Casos ES/EN](../test_demo.py) | La asistencia superior al máximo baja la prioridad |
| Las dos implementaciones divergen | [Regresión compartida](../test_web.py) | Python y JavaScript cumplen las etiquetas de los mismos 30 textos |
| Una mención negada dispara una alerta | [Prueba de idioma](../test_demo.py) | «English C1 is not required» por sí solo no exige C1 |
| Aviso duplicado | [Clave normalizada](../test_web.py) y [base temporal](../test_demo.py) | Los cambios de espacios y mayúsculas no crean una segunda ficha |
| Se arrastra un estado entre ejecuciones | [Aislamiento](../test_demo.py) | Dos instancias del prototipo tienen bases independientes |
| Se cambia el archivo aprobado | [Transiciones](../test_simulation.mjs) | La versión nueva vuelve a revisión |
| Falta el comprobante | [Transiciones](../test_simulation.mjs) | El simulador impide repetir el intento |
| Se incluye un archivo operativo en Git | [Revisión de índice](../check_public.py) | Se rechazan rutas no previstas, enlaces simbólicos, binarios y patrones sensibles conocidos |

Los 30 textos forman un conjunto sintético compartido. No son 60 vacantes distintas. Las pruebas públicas del envío ejercitan un modelo de estados, sin consultar ningún proveedor real. La automatización de CI está definida en [tests.yml](../.github/workflows/tests.yml).

## Recorrido manual verificado en la compilación del portfolio

- Abrir la demo desde la portada. Cambiar el máximo de uno a tres días en el ejercicio y confirmar que sigue la alerta de inglés.
- Reimportar el ejemplo y comprobar que dos entradas generan una sola tarjeta.
- Aprobar, cambiar de versión, aprobar nuevamente y simular una respuesta perdida. Reiniciar y confirmar el caso con comprobante.
- Cambiar el idioma, abrir el recorrido en inglés y salir con Escape. Verificar que el foco regresa al botón.
- Con un ancho de 360 píxeles, revisar que el diálogo no desborda en el primer paso ni en la selección del resultado final.

La versión anterior también se probó con alta, búsqueda, cambio de etapa por selector, persistencia tras recargar y restablecimiento. Falta una prueba automatizada de navegador para el arrastre y la navegación completa por teclado. Los tests de reglas no cubren la interfaz.

## Qué se excluye del repositorio

La aplicación privada tiene pruebas independientes de preparación documental, lectura de alertas, autorización, recuperación y seguimiento. El caso técnico describe ese comportamiento. Las bases, documentos reales, integraciones, registros y resultados con identificadores no se distribuyen.

La inspección del índice debe ejecutarse **antes** de publicar. CI únicamente detecta problemas en cambios que ya han llegado al proveedor. La lista permitida y los patrones no sustituyen una lectura humana ni un análisis del historial. Para reportar un error, usar ejemplos inventados y evitar capturas de correos, enlaces de sesión o CV personales.
