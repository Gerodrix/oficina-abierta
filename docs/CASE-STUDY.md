# Del aviso al comprobante

[Demo interactiva](https://geronimo-odriozola.pages.dev/oficina-abierta/) · [Código y ejecución](../README.md) · [Plan de QA](QA.md)

**Objetivo.** Reducir el trabajo repetitivo de una búsqueda individual sin delegar decisiones como declarar un idioma, confirmar disponibilidad o autorizar el envío de un documento.

**Alcance.** Proyecto personal de automatización, desarrollo web y QA con asistencia de IA. La demostración pública permite reproducir decisiones con datos ficticios. La operación real se mantiene en otro entorno. Los nombres, textos y salarios de los ejemplos son ilustrativos.

![Separación entre la demostración y la operación local](architecture.svg)

## 1. Una clasificación que se puede discutir

Una oferta estaba rotulada como remota, pero el detalle pedía presencia semanal. El primer filtro descartaba oportunidades según un límite fijo. Además, los días escritos con palabras podían pasar inadvertidos. La corrección separó la extracción de hechos de la preferencia del usuario.

> Remote position in Buenos Aires. Hybrid three days a week in office. Full English fluency required.

| Evidencia | Con un día disponible | Con tres días disponibles |
|---|---|---|
| three days a week | Supera el límite | Dentro del límite |
| Remote + in office | Confirmar la modalidad | Confirmar la modalidad |
| Full English fluency | B2 por validar | B2 por validar |
| Prioridad de revisión | Baja | Posible |

[El analizador web](../web/rules.js) normaliza acentos, espacios y mayúsculas. Busca expresiones de frecuencia cerca de referencias a oficina, distingue semanas de meses y conserva fragmentos para resaltarlos. Cada regla agrega una razón. La de mayor gravedad fija la prioridad. Una condición favorable no compensa una incompatibilidad explícita.

**Límite.** Una mención no prueba que un requisito sea obligatorio. Una oferta remota puede omitir una restricción geográfica. «Recomendada» significa que las reglas implementadas no detectaron una barrera relevante. La decisión final exige leer el aviso.

<a id="sistema-privado"></a>
## 2. Sistema privado

El siguiente diagrama documenta la aplicación local. Las flechas representan responsabilidades y datos, sin direcciones internas, identificadores de cuenta ni secretos.

```mermaid
flowchart TD
  A[Fuentes de empleo] --> B[Adaptadores Python]
  C[Alertas de Gmail] --> D[n8n · lectura]
  D --> E[Clasificación de mensajes]
  B --> F[(SQLite local)]
  E --> F
  F --> G[Reglas y preferencias]
  G --> H[Kanban y evidencia del perfil]
  H --> I[CV y presentación por versión]
  I --> J{Canal}
  J -->|Portal| K[Completar formulario y verificar resultado]
  J -->|Correo| L[Revisar destinatario y aprobar versión]
  L --> M[Revalidar huella antes de enviar]
  M --> N{¿Hay comprobante?}
  K --> N
  N -->|Sí| O[Registrar y programar revisión]
  N -->|Incierto| P[Revisar sin reintento automático]
  O --> F
  P --> F
```

| Componente | Responsabilidad | Qué sucede ante un problema |
|---|---|---|
| Radar | Consulta fuentes y filtra candidatos antes de analizar el detalle | Registra fuentes fallidas y conserva resultados parciales |
| Correo entrante | n8n obtiene alertas y mensajes para clasificarlos localmente | Una coincidencia ambigua no se vincula automáticamente a una candidatura |
| SQLite | Guarda vacantes, análisis, preguntas, autorización y eventos | Las transacciones protegen las transiciones locales. Las copias se pueden validar por integridad y relaciones |
| Preparación | Selecciona evidencia del perfil y genera borradores por rol e idioma | Si se detecta una restricción de IA, se deriva a redacción personal |
| Revisión | Separa afinidad, información pendiente y permiso de envío | Una ficha recomendada puede seguir bloqueada por una pregunta sin contestar |
| Seguimiento | Asocia comprobantes y avisos posteriores | Un acuse automático no cuenta como entrevista |

La lectura de Gmail es un permiso amplio aunque se filtren alertas. El envío utiliza una autorización de Google separada. La aprobación por ficha es un control de la aplicación, no una restricción que Gmail aplique a cada destinatario. El flujo de portales tiene sus propios formularios y verificaciones.

## 3. Una tarjeta, dos fuentes

El Kanban público compara empresa, título y descripción normalizados. La prueba «Probar duplicado» recorre la misma ruta de guardado que un alta. Un aviso reescrito puede crear una segunda tarjeta. Dos puestos distintos con texto idéntico pueden parecer el mismo.

El prototipo Python calcula una huella SHA-256 de los campos normalizados y aplica una restricción única en SQLite. El sistema privado utiliza referencias del portal y señala posibles repeticiones de una empresa y puesto ya enviados. Se prefiere una revisión humana a perder una oportunidad distinta. No se afirma equivalencia completa entre los tres mecanismos.

## 4. ¿Qué se autoriza exactamente?

En la ruta privada de correo se verifica que existan un destino revisado, análisis, CV y mensaje coherentes. El sistema calcula una huella sobre la ficha, la fuente, las preferencias, la empresa, el destinatario, el asunto, el mensaje, el análisis y los bytes del PDF. La autorización guarda esa huella para una candidatura concreta.

1. En una transacción de escritura se toma una autorización pendiente y se recalcula la huella.
2. Si el contenido cambió, se consume el permiso anterior y se registra la necesidad de revisión.
3. Si coincide, la ficha pasa a envío en curso antes de llamar al proveedor.
4. Un identificador válido permite registrar el comprobante. Una respuesta incierta deriva a verificación manual.

Una huella ayuda a detectar cambios. No cifra documentos ni demuestra por sí misma quién aprobó el envío. SQLite y el proveedor externo no comparten una transacción. Una interrupción después de aceptar el correo y antes de guardar el resultado puede dejar una operación pendiente. No hay garantía distribuida de entrega exactamente una vez.

[La simulación pública](../web/simulation.js) reproduce el cambio de versión y los estados finales con un contador en memoria. No firma, calcula huellas de archivos ni transmite mensajes. Cerrar el ejercicio descarta su estado.

## 5. Decisiones y compromisos

- **Reglas locales.** Permiten inspeccionar por qué cambia una prioridad sin pagar por llamadas a un modelo. Exigen ampliar pruebas para abreviaturas, negaciones y nuevas regiones.
- **SQLite para una persona.** Reduce la operación del servicio. Un producto compartido requeriría autenticación, aislamiento entre usuarios, gestión de permisos y retención de datos.
- **JavaScript para el portfolio.** Permite probar el tablero sin instalar Python ni compartir un servidor de datos. Las reglas pueden divergir de Python. Para detectarlo se usan ejemplos comunes.
- **Datos ficticios.** El recorrido es reproducible sin acceso al buzón. No mide latencia ni tasas de éxito de proveedores externos.

## 6. Evidencia y siguiente experimento

Durante la operación privada se registraron tres postulaciones con confirmación de portales externos. Una quedó detenida por una pregunta obligatoria hasta que la persona confirmó el dato. Hubo intervención humana y asistencia de IA. Los comprobantes permanecen privados. Esta observación prueba el uso del flujo y no permite atribuirle entrevistas, contrataciones o tiempo ahorrado.

La siguiente validación propuesta es entregar avisos anonimizados a cinco personas, alternar el orden entre revisión manual y asistida, y comparar tiempo, omisiones críticas y falsas alarmas. Una reducción del tiempo solo sería favorable si no aumentan las omisiones importantes.
