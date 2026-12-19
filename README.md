# Oficina Abierta

**¿Aceptarías una vacante remota que exige tres días en la oficina?** Abrí la tarjeta de Norte y cambiá el límite de uno a tres. La asistencia deja de ser un obstáculo. El requisito de inglés sigue pendiente.

[Probar la demo](https://geronimo-odriozola.pages.dev/oficina-abierta/) · [Caso técnico](docs/CASE-STUDY.md) · [Pruebas y límites](docs/QA.md) · [Guía de uso](WEB.md)

[![Diagrama de la demo en el navegador y el sistema privado en el equipo local](docs/architecture.svg)](docs/CASE-STUDY.md)

Este proyecto personal nació al intentar responder tres preguntas durante una búsqueda laboral. ¿Qué condición me perdí al leer el título? ¿Ya vi este aviso? ¿Tengo evidencia de que la postulación salió? El desarrollo y la documentación contaron con asistencia de IA.

## Usarla para tu búsqueda

Descargá el ZIP de GitHub y extraelo, o cloná el repositorio. Con Python 3.10 o superior, desde la carpeta del proyecto ejecutá

```sh
python3 -B app.py --local
```

En Windows también podés usar `py -3 -B app.py --local`. Abrí [tu evaluador](http://127.0.0.1:4337/). Usá **Analizar aviso**, pegá empresa, puesto y descripción pública, ajustá los días presenciales y guardá tu seguimiento. Cerrá con Ctrl+C y repetí el comando para continuar. No requiere Node, Docker, cuentas ni claves.

El modo personal empieza vacío. Guarda vacantes, estado, última nota y preferencias en `.oficina-abierta/vacantes.sqlite3` dentro de tu carpeta de usuario. Antes de copiar, restaurar o borrar esa base, cerrá el programa. Es SQLite sin cifrado propio. Usalo en una cuenta del sistema de confianza. No pegues credenciales, documentos de identidad ni datos privados de terceros. La base queda fuera del repositorio.

Las reglas de referencia suponen Argentina e inglés B2. El estado Enviada exige anotar evidencia y es una declaración manual. No verifica el buzón. La edición pública no conecta con Gmail ni importa automáticamente avisos. Las dos demos siguen funcionando sin alterar tus fichas.

## Qué podés probar

- **Analizar un aviso.** Compará requisitos en español o inglés con un perfil ficticio de Argentina, inglés B2 y disponibilidad configurable. La ficha resalta las frases relevantes.
- **Organizar una búsqueda.** Mové las tarjetas entre cuatro etapas, buscá por empresa o puesto y revisá el historial. Los movimientos son simulados.
- **Reproducir un fallo.** En el recorrido guiado, aprobá una versión del CV y cambiala. Después, simulá una respuesta perdida. Observá por qué hace falta verificar el resultado antes de volver a intentar.

No necesitás cuenta, clave de API ni acceso al correo. Usá ejemplos ficticios. Quien comparta tu perfil del navegador también podría ver los cambios.

## Demos para explorar sin guardar datos reales

| | Kanban web | Prototipo local |
|---|---|---|
| Entrada | [web/index.html](web/index.html) | [app.py](app.py) |
| Reglas | [JavaScript](web/rules.js) | [Python](conditions.py) |
| Estado | localStorage, nueve tarjetas iniciales | SQLite en memoria, seis ejemplos |
| Propósito | Explorar el flujo, las decisiones y los fallos | Inspeccionar la API, la persistencia temporal y los controles de entrada |
| Envío real | Ninguno | Ninguno |

El [sistema operativo privado](docs/CASE-STUDY.md#sistema-privado) usa integraciones con n8n y Gmail. Se documentan sus decisiones de diseño. Este repositorio no contiene las conexiones, los datos ni el servicio de envío.

## Ejecutar desde una copia limpia

Para usar las demos, desde la raíz, con Python 3.10 o superior y sin instalar paquetes, elegí uno de los siguientes comandos.

```sh
# Kanban de portfolio
python3 -m http.server 4350 --bind 127.0.0.1 --directory web

# Prototipo Python, en otra terminal si usás ambos
python3 -B app.py
```

Abrí [el Kanban](http://127.0.0.1:4350/) o [el prototipo](http://127.0.0.1:4337/). Detenelos con Ctrl+C. El enlace de vuelta al portfolio apunta a la raíz del servidor. No expongas ninguno de estos servidores de desarrollo a internet.

## Verificación

Con Node 24, Python y Git instalados, ejecutá desde un clon del repositorio

```sh
python3 -B -m unittest -v
node test_simulation.mjs
python3 -B check_public.py
```

[GitHub Actions](.github/workflows/tests.yml) ejecuta estos controles y revisa la sintaxis de JavaScript. Las dos implementaciones comparten 30 casos de regresión. El conjunto es sintético y no estima precisión en el mercado laboral.

Para revisar el proyecto en cinco minutos, empezá por [la prueba de cambio de versión](test_simulation.mjs), seguí con [el modelo de estados](web/simulation.js) y terminá con [las decisiones de arquitectura](docs/CASE-STUDY.md).
