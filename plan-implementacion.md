# Plan de implementación del MVP — TechNews

## Alcance

Este plan transforma la propuesta del MVP en entregas agrupadas por sprints de dos semanas. Se incluyen las 19 historias de usuario marcadas en el alcance del MVP y se excluyen las 10 historias indicadas como fuera de alcance.

**Fuera del MVP:** HU-07, HU-08, HU-09, HU-14, HU-16, HU-17, HU-19, HU-20, HU-23 y HU-29.

## Supuestos

- Se desarrollará una aplicación web con una base de datos relacional.
- Las cuentas pueden usar correo y contraseña o autenticación OAuth con Google y GitHub.
- La generación y entrega de correos se ejecutará mediante tareas programadas y una cola de trabajos.
- Cada sprint tiene una duración de dos semanas.

---

## Sprint 1 — Fundaciones y autenticación

**Objetivo:** permitir crear, verificar y acceder a una cuenta.

| ID | Tarea | Historia | Entregable verificable |
|---|---|---|---|
| T1.1 | Inicializar la aplicación | — | Proyecto, configuración, variables de entorno, base de datos y migraciones. |
| T1.2 | Crear el modelo de cuentas | — | Entidad de usuario, estado de cuenta y persistencia de datos mínimos. |
| T1.3 | Implementar el registro por correo | HU-01 | Registro válido, requisitos de contraseña, validación de formato y prevención de duplicados. |
| T1.4 | Implementar el registro OAuth | HU-01 | Registro e inicio de sesión mediante Google y GitHub. |
| T1.5 | Enviar el correo de verificación | HU-02 | Envío de enlace seguro con caducidad tras el registro. |
| T1.6 | Activar la cuenta y reenviar enlaces | HU-02 | Activación por enlace válido y rechazo de enlaces usados o caducados. |
| T1.7 | Implementar inicio y cierre de sesión | HU-03 | Inicio por correo/OAuth, errores claros, expiración y cierre de sesión. |
| T1.8 | Implementar recuperación de contraseña | HU-04 | Solicitud segura, enlace temporal, contraseña nueva e invalidación de sesiones anteriores. |

**Criterio de salida:** un usuario puede registrarse, verificar su correo, iniciar sesión y recuperar su contraseña.

---

## Sprint 2 — Configuración del usuario

**Objetivo:** completar el perfil necesario para personalizar el resumen.

| ID | Tarea | Historia | Entregable verificable |
|---|---|---|---|
| T2.1 | Crear el flujo posterior al registro | — | Pantalla o flujo obligatorio para configurar intereses e idioma. |
| T2.2 | Gestionar intereses del usuario | HU-05 | Selección y persistencia de entre 3 y 5 categorías. |
| T2.3 | Permitir marcar un interés principal | HU-05 | Identificación de una categoría prioritaria por usuario. |
| T2.4 | Permitir cambiar los intereses | HU-05 | Actualización posterior aplicada al siguiente procesamiento. |
| T2.5 | Configurar el idioma inicial | HU-06 | Selección de español o inglés durante la configuración. |
| T2.6 | Cambiar el idioma desde el perfil | HU-06 | Actualización persistida de interfaz y resúmenes. |
| T2.7 | Crear el catálogo de categorías | HU-05 | Categorías iniciales disponibles y centralizadas. |

**Dependencias:** Sprint 1.

**Criterio de salida:** un usuario verificado puede seleccionar de 3 a 5 intereses e un idioma válido.

---

## Sprint 3 — Ingesta y selección de contenido

**Objetivo:** incorporar noticias aprobadas y eliminar contenido no válido.

| ID | Tarea | Historia | Entregable verificable |
|---|---|---|---|
| T3.1 | Crear el modelo de noticias | — | Título, descripción, fuente, fecha, categoría y enlace original. |
| T3.2 | Implementar el conector RSS | — | Lectura periódica de fuentes configuradas. |- Hackernews -> https://github.com/HackerNews/API
| T3.3 | Gestionar fuentes aprobadas | HU-22 | Alta y retirada manual de fuentes desde una lista cerrada. |
| T3.4 | Validar procedencia | HU-22, HU-24 | Solo se ingieren fuentes aprobadas y toda noticia conserva su procedencia. |
| T3.5 | Normalizar fechas | HU-24, HU-27 | Fechas originales normalizadas a UTC cuando no tengan zona horaria. |
| T3.6 | Aplicar el límite de antigüedad | HU-27 | Exclusión de noticias con más de siete días. |
| T3.7 | Clasificar contenido promocional u opinativo | HU-26 | Reglas iniciales, estado dudoso y revisión manual. |
| T3.8 | Detectar noticias duplicadas | HU-18 | Agrupación de variantes del mismo hecho y selección de una fuente principal. |
| T3.9 | Crear la administración de moderación | HU-26 | Proceso interno para revisar decisiones dudosas y corregir clasificaciones. |

**Criterio de salida:** el sistema dispone de un catálogo limpio, reciente, aprobado y sin duplicados.

---

## Sprint 4 — Motor de resumen y entrega

**Objetivo:** generar y enviar resúmenes personalizados.

| ID | Tarea | Historia | Entregable verificable |
|---|---|---|---|
| T4.1 | Seleccionar noticias directas | HU-10 | Noticias relacionadas con los intereses prioritarios y seleccionados. |
| T4.2 | Implementar ranking básico | HU-10, HU-21 | Priorización por interés, actualidad y votos sin exclusiones permanentes. |
| T4.3 | Evitar noticias enviadas recientemente | HU-10, HU-11 | Registro de entrega y exclusión de noticias repetidas. |
| T4.4 | Construir el digest | HU-10 | Selección de entre 3 y 5 noticias cuando existan novedades suficientes. |
| T4.5 | Completar digests con pocos contenidos | HU-11 | Relleno hasta tres noticias con contenido ligeramente relacionado y válido. |
| T4.6 | Identificar origen directo o relacionado | HU-11 | Marca visible en cada noticia de si es directa o relacionada. |
| T4.7 | Generar resúmenes ligeros | HU-25 | Resumen breve en el idioma preferido a partir de título y descripción RSS. |
| T4.8 | Crear plantillas de correo | HU-10, HU-24, HU-25 | Plantillas HTML y texto plano con fuente, fecha y enlace original. |
| T4.9 | Implementar el servicio de entrega | — | Cola, reintentos, límites y registro de cada envío. |
| T4.10 | Crear el planificador de resúmenes | HU-10 | Ejecución según la frecuencia configurada por el usuario. |

**Dependencias:** Sprints 2 y 3.

**Criterio de salida:** un usuario puede recibir un digest válido y personalizado por correo.

---

## Sprint 5 — Preferencias de entrega y valoración

**Objetivo:** controlar cuándo llega el resumen y permitir feedback sobre las noticias.

| ID | Tarea | Historia | Entregable verificable |
|---|---|---|---|
| T5.1 | Configurar la frecuencia | HU-12 | Opciones diaria, semanal, laborables y fines de semana. |
| T5.2 | Mostrar la próxima entrega | HU-12 | Cálculo y visualización clara del próximo correo. |
| T5.3 | Implementar la pausa temporal | HU-13 | Pausar, consultar el estado y reactivar sin eliminar preferencias. |
| T5.4 | Bloquear envíos pausados | HU-13 | Comprobación previa a cada envío. |
| T5.5 | Registrar votos útil/no útil | HU-21 | Alta, cambio y retirada de voto por usuario y noticia. |
| T5.6 | Ajustar el ranking con votos | HU-21 | Influencia limitada sin excluir fuentes o categorías completas. |
| T5.7 | Proteger las preferencias de ranking | HU-21 | Datos privados y no visibles públicamente. |
| T5.8 | Generar enlaces seguros de correo | — | Identificadores temporales o firmados sin exponer datos personales innecesarios. |

**Criterio de salida:** el usuario puede controlar la frecuencia, pausar el resumen y valorar noticias.

---

## Sprint 6 — Privacidad, rebotes y lanzamiento

**Objetivo:** cerrar operaciones, privacidad y criterios de aceptación del MVP.

| ID | Tarea | Historia | Entregable verificable |
|---|---|---|---|
| T6.1 | Solicitar eliminación de cuenta | HU-15 | Confirmación explícita y desactivación inmediata. |
| T6.2 | Interrumpir entregas al eliminar | HU-15 | Cancelación efectiva de trabajos futuros y pendientes. |
| T6.3 | Eliminar datos personales | HU-15 | Eliminación completa en un plazo máximo de 30 días y confirmación final. |
| T6.4 | Gestionar rebotes permanentes | HU-28 | Desactivación automática del envío a direcciones inválidas. |
| T6.5 | Gestionar rebotes temporales | HU-28 | Reintentos según una política configurable sin borrar cuentas. |
| T6.6 | Registrar solicitudes de baja operativa | HU-28 | Bloqueo inmediato de nuevos digests para direcciones dadas de baja. |
| T6.7 | Ejecutar pruebas de extremo a extremo | Todas | Registro, preferencias, generación, entrega y eliminación verificadas. |
| T6.8 | Revisar seguridad y privacidad | HU-15, HU-28 | Protección de credenciales, enlaces, logs y datos personales. |
| T6.9 | Añadir observabilidad operativa | — | Métricas técnicas, cola fallida y registro de entregas. |
| T6.10 | Preparar el despliegue | — | Entorno, copia de seguridad, migraciones y procedimiento de rollback. |

**Criterio de salida:** el MVP cumple los criterios de aceptación y puede desplegarse de manera controlada.

---

## Dependencias principales

1. **Sprint 1 → Sprint 2:** las preferencias requieren una cuenta activa.
2. **Sprint 2 → Sprint 4:** el ranking depende de intereses e idioma.
3. **Sprint 3 → Sprint 4:** el digest solo puede usar contenido validado.
4. **Sprint 5 → Sprint 4:** el planificador debe respetar frecuencia y pausa.
5. **Sprint 6 → lanzamiento:** toda baja o eliminación debe bloquear inmediatamente la entrega.

---

## Estado de la fase 1 del Sprint 6

La implementación de HU-15 incluye:

- Solicitud autenticada de eliminación con confirmación explícita `DELETE`.
- Desactivación inmediata mediante `deletedAt`.
- Revocación de todas las sesiones existentes.
- Cancelación de digests preparados y trabajos pendientes.
- Bloqueo del planificador y del worker para usuarios desactivados.
- Ventana de purga de máximo 30 días mediante `accountDeletionPurgesAt`.
- Eliminación definitiva del usuario y sus relaciones personales por cascada de Prisma.
- Conservación del catálogo público de noticias.
- Ejecución diaria del proceso de purga y confirmación final por correo.

Documentación funcional: [Sprint 6 — eliminación de cuenta](odd/tasks/sprint-6-eliminacion-cuenta.md).

## Estado de la fase 2 del Sprint 6

La implementación de HU-28 incluye:

- Estados de entrega por usuario: `active`, `temporaryBounced`, `permanentBounced`, `unsubscribed`.
- Registro trazable de eventos operativos en `email_delivery_event`.
- Endpoint webhook autenticado para registrar rebotes temporales/permanentes y bajas operativas.
- Política configurable para rebotes temporales (`DIGEST_TEMP_BOUNCE_RETRY_DELAY_MS`).
- Bloqueo inmediato de nuevos digests para rebote permanente y baja operativa.
- Bloqueo temporal de envío por rebote temporal hasta `emailDeliveryRetryAfter`.
- Enlace seguro de baja operativa incluido en el correo digest.
- Reactivación autenticada de la entrega desde preferencias.

Documentación funcional: [Sprint 6 — rebotes y bajas operativas](odd/tasks/sprint-6-rebotes-bajas-operativas.md).

## Estado de la fase 3 del Sprint 6

- `/health` informa PostgreSQL y contadores agregados de cola, reintentos y digests.
- El despliegue de Render aplica migraciones antes de iniciar y expone `/health`.
- El frontend declara `VITE_BACKEND_URL` para apuntar al backend desplegado.
- El frontend incluye una ruta SPA de fallback para navegación React Router.
- Existe una especificación E2E de registro, onboarding, pausa/reactivación y eliminación de cuenta.
- El README documenta migraciones, variables operativas y procedimiento de rollback.

Documentación funcional: [Sprint 6 — operaciones y lanzamiento](odd/tasks/sprint-6-operaciones-lanzamiento.md).


