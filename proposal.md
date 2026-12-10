# MVP TechNews

El MVP permite recibir un resumen tecnológico diario o semanal, personalizado por intereses, sin convertir la plataforma en una red social ni en un sistema complejo de fact-checking.

## Alcance incluido

| Área | Historias | Resultado |
|---|---|---|
| Cuenta | HU-01, HU-02, HU-03, HU-04 | Registro, verificación, inicio de sesión y recuperación de contraseña. |
| Personalización | HU-05, HU-06 | Selección de 3 a 5 intereses y preferencia de idioma. |
| Resumen por correo | HU-10, HU-11 | Entre 3 y 5 noticias relevantes; relleno controlado cuando hay pocas novedades. |
| Entrega | HU-12, HU-13 | Frecuencia configurable y pausa temporal del resumen. |
| Datos y privacidad | HU-15 | Eliminación solicitada de cuenta y datos personales. |
| Calidad del contenido | HU-18, HU-21, HU-22, HU-24, HU-25, HU-26, HU-27 | Detección básica de duplicados, valoración útil/no útil, fuentes aprobadas, procedencia, resúmenes ligeros, exclusión promocional/opinativa y antigüedad máxima. |
| Operación del correo | HU-28 | Gestión básica de rebotes permanentes y temporales y respeto inmediato de bajas registradas. |

El MVP incluye 19 historias de usuario y excluye 10.

## Objetivo

Permitir que un usuario:

1. Cree una cuenta y la verifique.
2. Seleccione entre 3 y 5 intereses tecnológicos.
3. Elija español o inglés.
4. Configure la frecuencia del resumen.
5. Reciba noticias recientes de fuentes aprobadas.
6. Evite duplicados y contenido promocional, opinativo o antiguo.
7. Valore las noticias que recibe.
8. Pueda pausar el resumen o eliminar su cuenta.

## Flujo principal

```text
Registro
  -> Verificación del correo
  -> Inicio de sesión
  -> Selección de intereses
  -> Selección de idioma
  -> Configuración de frecuencia
  -> Generación del resumen
  -> Entrega por correo
```

## Reglas del producto

- El usuario seleccionará entre 3 y 5 categorías.
- El contenido procederá exclusivamente de una lista cerrada de fuentes aprobadas.
- El resumen contendrá entre 3 y 5 noticias cuando existan novedades suficientes.
- Las noticias tendrán como máximo siete días de antigüedad.
- Cada noticia mostrará título, resumen breve, fuente, fecha y enlace original.
- Las noticias duplicadas se agruparán y se enviarán una sola vez.
- Las opiniones y publicaciones promocionales se excluirán mediante reglas sencillas y revisión manual.
- Los votos útil/no útil podrán cambiar o retirarse y se utilizarán para ajustar ligeramente el ranking.
- El usuario podrá recuperar su contraseña y pausar temporalmente los envíos.
- La eliminación de cuenta interrumpirá las entregas y eliminará los datos personales en un plazo máximo de 30 días.

## Fuera del MVP

Las siguientes 10 historias quedan fuera de esta primera entrega:

| Historia | Justificación |
|---|---|
| HU-07 — País y zona horaria | La entrega no necesita personalización por hora. |
| HU-08 — Hora del resumen | No se implementará selección de hora fija. |
| HU-09 — Confirmar la suscripción al correo | La suscripción se considerará activa tras completar el registro y las preferencias básicas. |
| HU-14 — Darse de baja permanentemente | No se incluye baja independiente mediante enlace o perfil en esta primera entrega. |
| HU-16 — Consultar el listado personalizado | No habrá listado web de noticias en el MVP. |
| HU-17 — Filtrar noticias por categoría, fecha y palabra clave | No se implementará un buscador web de noticias. |
| HU-19 — Guardar noticias favoritas | No habrá gestión de favoritos. |
| HU-20 — Guardar noticias para leer después | No habrá cola de lectura pendiente. |
| HU-23 — Corroborar una noticia | Se excluye la corroboración formal multi-fuente y el estado de verificación. |
| HU-29 — Medir la interacción útil | No se implementará analítica de clics ni objetivo de conversión. |

## Historias incluidas

- [x] HU-01 — Crear una cuenta
- [x] HU-02 — Verificar el correo electrónico
- [x] HU-03 — Iniciar sesión
- [x] HU-04 — Recuperar la contraseña
- [x] HU-05 — Seleccionar intereses
- [x] HU-06 — Configurar idioma
- [x] HU-10 — Recibir el resumen diario
- [x] HU-11 — Resolver un digest con pocas noticias
- [x] HU-12 — Cambiar la frecuencia
- [x] HU-13 — Pausar temporalmente el correo
- [x] HU-15 — Gestionar la cuenta y sus datos
- [x] HU-18 — Ocultar noticias duplicadas
- [x] HU-21 — Valorar una noticia
- [x] HU-22 — Recibir noticias solo de fuentes aprobadas
- [x] HU-24 — Mostrar procedencia y fecha
- [x] HU-25 — Generar un resumen ligero
- [x] HU-26 — Excluir contenido promocional u opinativo
- [x] HU-27 — Excluir noticias antiguas
- [x] HU-28 — Gestionar rebotes y bajas de correo

## Criterio de aceptación del MVP

- Un usuario puede crear, verificar y recuperar su cuenta.
- Un usuario puede seleccionar 3 a 5 intereses y un idioma.
- El sistema genera y entrega resúmenes según la frecuencia configurada.
- El correo contiene solo noticias recientes de fuentes aprobadas.
- Las noticias irrelevantes, antiguas, promocionales, opinativas o duplicadas no ocupan entradas del resumen.
- El usuario puede valorar noticias y pausar temporalmente la entrega.
- La eliminación de datos deja de generar entregas futuras.

## Estado de implementación Sprint 6

HU-15 cuenta con el flujo inicial implementado: solicitud confirmada desde el perfil,
desactivación inmediata, revocación de sesiones, cancelación de entregas y purga
definitiva dentro de un máximo de 30 días.

HU-28 cuenta con fase operativa implementada: estados de entrega por usuario,
registro de eventos de rebote/baja, bloqueo inmediato en rebote permanente y baja,
bloqueo temporal configurable en rebote temporal, enlace seguro de baja en digest
y reactivación autenticada de entrega.

El cierre operativo incluye `/health` con métricas agregadas, migraciones antes del
despliegue en Render, fallback SPA y pruebas E2E de ciclo de cuenta.
