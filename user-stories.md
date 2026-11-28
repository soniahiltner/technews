# Historias de usuario del MVP

## Objetivo del producto

Permitir que desarrolladores tecnológicos reciban un resumen diario, personalizado y fiable de las noticias más relevantes, evitando la sobrecarga informativa y el ruido.

## Historias priorizadas

### HU-01 - Crear una cuenta

**Como** desarrollador tecnológico,
**quiero** crear una cuenta con correo y contraseña,
**para** personalizar las noticias que voy a recibir.

**Criterios de aceptación**
- El usuario puede registrarse con correo electrónico y contraseña.
- El usuario puede registrarse mediante Google o GitHub.
- Se valida el formato del correo electrónico.
- Se impide registrar una cuenta con un correo ya existente.
- La cuenta queda pendiente hasta que se verifica el correo.
- Se comunican claramente los requisitos mínimos de contraseña.

**Prioridad:** Alta

### HU-02 - Verificar el correo electrónico

**Como** usuario registrado,
**quiero** verificar mi dirección de correo,
**para** confirmar que soy el propietario y activar mi cuenta.

**Criterios de aceptación**
- Tras el registro se envía un enlace de verificación.
- El enlace activa la cuenta al abrirlo.
- Un enlace utilizado o caducado no puede activarla de nuevo.
- El usuario puede solicitar otro enlace.
- Sin verificar el correo no se puede activar el resumen diario.

**Prioridad:** Alta

### HU-03 - Iniciar sesión

**Como** usuario registrado,
**quiero** iniciar sesión,
**para** gestionar mis preferencias y consultar noticias.

**Criterios de aceptación**
- El usuario puede iniciar sesión con correo y contraseña.
- El usuario puede iniciar sesión mediante Google o GitHub.
- Se muestran errores claros ante credenciales incorrectas.
- Se mantiene la sesión solo durante el periodo configurado por el producto.
- El usuario puede cerrar sesión.

**Prioridad:** Alta

### HU-04 - Recuperar la contraseña

**Como** usuario,
**quiero** recuperar mi contraseña,
**para** volver a acceder si la olvido.

**Criterios de aceptación**
- El usuario puede solicitar recuperación desde el inicio de sesión.
- Se envía un enlace seguro a la dirección registrada.
- El enlace tiene expiración.
- Permite establecer una contraseña nueva.
- La respuesta no revela si el correo existe o no.
- Las sesiones anteriores se invalidan al cambiar la contraseña.

**Prioridad:** Alta

### HU-05 - Seleccionar intereses

**Como** desarrollador tecnológico,
**quiero** seleccionar entre 3 y 5 categorías,
**para** recibir noticias relacionadas con mis intereses profesionales.

**Criterios de aceptación**
- El usuario puede elegir entre las categorías disponibles del MVP.
- No puede guardar menos de 3 ni más de 5 intereses.
- El sistema permite cambiar las categorías posteriormente.
- El usuario puede marcar qué interés considera más relevante.
- Los cambios se aplican al siguiente procesamiento de noticias.

**Categorías iniciales:**
- Inteligencia artificial
- Desarrollo de software
- Ciberseguridad
- Móvil
- Startups
- Cloud
- Datos
- Hardware
- Web3
- Game development

**Prioridad:** Alta

### HU-06 - Configurar idioma

**Como** usuario,
**quiero** elegir español o inglés,
**para** recibir resúmenes e utilizar la interfaz en mi idioma preferido.

**Criterios de aceptación**
- El usuario puede elegir español o inglés durante la configuración.
- Puede cambiar el idioma desde su perfil.
- El resumen se genera en el idioma preferido.
- La interfaz utiliza el idioma seleccionado.
- El correo conserva un enlace a la noticia original.

**Prioridad:** Alta

### HU-07 - Configurar país y zona horaria

**Como** usuario,
**quiero** indicar mi país y ajustar mi zona horaria,
**para** recibir el resumen diario a una hora adecuada.

**Criterios de aceptación**
- El país es obligatorio durante la configuración.
- La zona horaria se infiere del país como valor inicial.
- El usuario puede modificar la zona horaria.
- La hora elegida se interpreta en hora local.
- El cambio afecta a los siguientes envíos.

**Prioridad:** Alta

### HU-08 - Elegir la hora del resumen

**Como** usuario,
**quiero** elegir una hora fija para el resumen diario,
**para** recibirlo en el momento más conveniente.

**Criterios de aceptación**
- La interfaz ofrece una lista de horas disponibles.
- La hora seleccionada se almacena junto con la zona horaria.
- El sistema convierte la hora local en la hora de ejecución correspondiente.
- La hora elegida se muestra al usuario en su zona horaria.

**Prioridad:** Media

### HU-09 - Confirmar la suscripción al correo

**Como** usuario,
**quiero** confirmar explícitamente mi suscripción al resumen diario,
**para** evitar recibir correos no solicitados.

**Criterios de aceptación**
- El proceso utiliza doble confirmación.
- El usuario recibe un correo con un enlace de confirmación.
- El resumen solo se activa después de confirmar.
- El enlace utilizado o caducado no puede activar dos veces la suscripción.
- El usuario puede cancelar antes de confirmar.
- Se informa al usuario de la frecuencia y hora seleccionadas.

**Prioridad:** Alta

### HU-10 - Recibir el resumen diario

**Como** suscriptor,
**quiero** recibir diariamente hasta cinco noticias relevantes,
**para** mantenerme informado sin dedicar mucho tiempo a buscar.

**Criterios de aceptación**
- El correo se envía según la frecuencia e hora configuradas.
- Contiene entre tres y cinco noticias cuando haya suficientes novedades.
- Cada noticia muestra título, resumen breve y enlace original.
- Solo incluye noticias públicas desde fuentes aprobadas.
- Solo incluye noticias con una antigüedad máxima de siete días.
- El correo no repite noticias enviadas recientemente.
- Las noticias prioritarias están relacionadas con los intereses seleccionados.

**Prioridad:** Alta

### HU-11 - Resolver un digest con pocas noticias

**Como** suscriptor,
**quiero** recibir un resumen útil aunque ese día haya pocas novedades directas,
**para** no perder el hábito de consultar la selección.

**Criterios de aceptación**
- Si existen menos de tres noticias directas, se completa hasta tres mediante contenido ligeramente relacionado.
- Las noticias añadidas siguen perteneciendo a categorías tecnológicas válidas.
- Las noticias añadidas cumplen el límite de antigüedad.
- El correo identifica si una noticia es directa o relacionada.
- No se repiten noticias ya enviadas.

**Prioridad:** Media

### HU-12 - Cambiar la frecuencia

**Como** suscriptor,
**quiero** cambiar la frecuencia del correo,
**para** adaptarlo a la cantidad de información que deseo recibir.

**Criterios de aceptación**
- Permite mantener el envío diario.
- Permite configurar el envío semanal.
- Permite configurar el envío solo en días laborables.
- Permite configurar el envío solo en fines de semana.
- Permite seleccionar días concretos si la opción se implementa.
- El cambio afecta a los siguientes envíos.
- La interfaz muestra claramente cuándo llegará el próximo correo.

**Prioridad:** Media

### HU-13 - Pausar temporalmente el correo

**Como** suscriptor,
**quiero** pausar temporalmente el resumen,
**para** evitar recibir correos durante un periodo en el que no tengo capacidad de leerlos.

**Criterios de aceptación**
- Permite pausar desde la plataforma.
- Permite reactivar el resumen sin crear una nueva suscripción.
- No elimina las preferencias del usuario.
- No se envían correos mientras la suscripción esté pausada.
- El usuario puede consultar el estado de la suscripción.

**Prioridad:** Media

### HU-14 - Darme de baja permanentemente

**Como** suscriptor,
**quiero** darme de baja del correo permanentemente,
**para** dejar de recibirlo sin perder necesariamente mi cuenta.

**Criterios de aceptación**
- Permite darse de baja desde el perfil.
- Permite darse de baja desde el enlace incluido en cada correo.
- El enlace de baja funciona sin iniciar sesión.
- Se confirma la baja al usuario.
- No se envían correos después de confirmar.
- La baja no elimina automáticamente los datos de la cuenta.

**Prioridad:** Alta

### HU-15 - Gestionar la cuenta y sus datos

**Como** usuario,
**quiero** eliminar mi cuenta y mis datos personales,
**para** dejar de formar parte del servicio.

**Criterios de aceptación**
- El usuario puede solicitar la eliminación desde su cuenta.
- La cuenta se desactiva inmediatamente.
- Se interrumpe toda futura entrega de correo.
- Los datos personales se eliminan en un plazo máximo de 30 días.
- El usuario recibe una confirmación del resultado.
- Las noticias guardadas se eliminan junto con la cuenta.

**Prioridad:** Alta

### HU-16 - Consultar el listado personalizado

**Como** usuario,
**quiero** consultar noticias personalizadas en la web,
**para** revisar información aunque no haya recibido el correo.

**Criterios de aceptación**
- El listado prioriza las categorías seleccionadas.
- Permite consultar noticias relacionadas ocasionalmente.
- Muestra fecha y fuente en cada noticia.
- Permite abrir el enlace a la noticia original.
- Permite ordenar o filtrar por fecha.

**Prioridad:** Media

### HU-17 - Filtrar noticias

**Como** usuario,
**quiero** filtrar noticias por categoría, fecha y palabra clave,
**para** encontrar rápidamente contenido concreto.

**Criterios de aceptación**
- Permite seleccionar una o varias categorías.
- Permite definir un rango de fechas.
- Permite buscar por palabra clave.
- Los filtros pueden combinarse.
- Puede restablecerse el estado inicial con un único control.
- Un listado vacío explica que no hay resultados.

**Prioridad:** Media

### HU-18 - Ocultar noticias duplicadas

**Como** usuario,
**quiero** ver una sola versión de una noticia repetida,
**para** evitar consumir varias veces el mismo hecho.

**Criterios de aceptación**
- Se agrupan variantes detectadas como el mismo hecho.
- Solo se muestra una fuente principal.
- La fuente principal se determina por origen original, reputación y nivel de corroboración.
- La interfaz permite consultar fuentes secundarias relacionadas.
- Las noticias duplicadas no generan varias entradas en el digest.

**Prioridad:** Alta

### HU-19 - Guardar una noticia como favorita

**Como** usuario,
**quiero** marcar una noticia como favorita,
**para** encontrarla fácilmente más adelante.

**Criterios de aceptación**
- Permite marcar y desmarcar una noticia.
- El estado se conserva entre sesiones.
- Permite consultar un listado de favoritas.
- Cada entrada conserva título, fuente, fecha y enlace.

**Prioridad:** Media

### HU-20 - Guardar una noticia para leer después

**Como** usuario,
**quiero** marcar una noticia como pendiente de lectura,
**para** diferir su consulta sin perderla.

**Criterios de aceptación**
- Permite marcar y desmarcar como lectura pendiente.
- Permite consultar las noticias pendientes.
- Permite eliminar una noticia ya consultada.
- El estado se conserva entre sesiones.

**Prioridad:** Media

### HU-21 - Valorar una noticia

**Como** usuario,
**quiero** indicar si una noticia me resulta útil o no útil,
**para** mejorar las recomendaciones futuras.

**Criterios de aceptación**
- Permite votar útil o no útil.
- Permite cambiar o retirar un voto.
- El voto afecta al ranking futuro.
- El voto nunca excluye una fuente completa.
- El voto nunca elimina permanentemente una categoría completa.
- Las preferencias resultantes no son visibles públicamente.

**Prioridad:** Media

### HU-22 - Recibir noticias solo de fuentes aprobadas

**Como** usuario,
**quiero** recibir noticias procedentes de fuentes conocidas y fiables,
**para** confiar más en el contenido que consumo.

**Criterios de aceptación**
- Solo se ingieren fuentes incluidas en la lista cerrada aprobada.
- El equipo puede añadir o retirar fuentes manualmente.
- Cada noticia muestra su fuente.
- Una fuente retirada deja de aparecer en nuevos resultados.
- Las noticias existentes pueden conservarse con su procedencia visible.

**Prioridad:** Alta

### HU-23 - Corroborar una noticia

**Como** usuario,
**quiero** saber cuándo una noticia ha sido corroborada,
**para** distinguir hechos respaldados de publicaciones aisladas.

**Criterios de aceptación**
- Una noticia corroborada requiere al menos otra fuente aprobada.
- Las fuentes y el hecho deben relacionarse con el mismo evento.
- Se conserva internamente la evidencia utilizada para la corroboración.
- El estado de corroboración no convierte una fuente aprobada en garantía absoluta.
- Una noticia sin corroboración suficiente no puede considerarse verificada.

**Prioridad:** Alta

### HU-24 - Mostrar procedencia y fecha

**Como** usuario,
**quiero** ver la fuente y fecha de cada noticia,
**para** evaluar su actualidad y procedencia.

**Criterios de aceptación**
- Cada tarjeta muestra nombre de la fuente.
- Cada tarjeta muestra la fecha de publicación original.
- El digest muestra también la procedencia y fecha.
- Las fechas se representan en un formato comprensible.
- Las fechas sin zona horaria se normalizan como UTC.

**Prioridad:** Alta

### HU-25 - Generar un resumen ligero

**Como** usuario,
**quiero** leer un resumen breve de la noticia,
**para** decidir rápidamente si debo abrir el artículo completo.

**Criterios de aceptación**
- El resumen se genera a partir del título y la descripción disponible en RSS.
- El resultado tiene una longitud breve y consistente.
- El resumen se presenta en el idioma preferido.
- No reproduce sustancialmente el artículo original.
- Si la generación falla, se omite el resumen o se usa la descripción RSS disponible.
- El usuario puede abrir siempre el artículo original.

**Prioridad:** Alta

### HU-26 - Excluir contenido promocional u opinativo

**Como** usuario,
**quiero** recibir noticias y no publicidad o simples opiniones,
**para** mantener el feed útil y objetivo.

**Criterios de aceptación**
- Se excluyen noticias clasificadas como opinión.
- Se excluyen noticias clasificadas como promocionales.
- La clasificación puede producirse mediante reglas iniciales y revisión manual.
- Una decisión dudosa puede mantenerse fuera del correo hasta revisarla.
- El usuario puede informar si considera que una noticia fue clasificada incorrectamente.

**Prioridad:** Media

### HU-27 - Excluir noticias antiguas

**Como** usuario,
**quiero** recibir solo noticias suficientemente recientes,
**para** no consumir contenido desactualizado.

**Criterios de aceptación**
- El digest excluye noticias con más de siete días.
- El listado web excluye noticias con más de siete días salvo que se haya solicitado explícitamente.
- Las fechas originales se conservan en la visualización.
- El comportamiento es el mismo en todos los idiomas y zonas horarias.

**Prioridad:** Alta

### HU-28 - Gestionar rebotes y bajas de correo

**Como** responsable del producto,
**quiero** detectar correos inválidos y gestionarlos automáticamente,
**para** mantener una entrega fiable y respetar las preferencias de baja.

**Criterios de aceptación**
- Los rebotes permanentes desactivan el envío a esa dirección.
- Los rebotes temporales se pueden reintentar según una política definida.
- Las solicitudes de baja se registran y se respetan inmediatamente.
- Un usuario dado de baja no puede recibir un nuevo digest hasta volver a suscribirse.
- Los errores de entrega no eliminan la cuenta ni las preferencias.

**Prioridad:** Media

### HU-29 - Medir la interacción útil

**Como** responsable del producto,
**quiero** medir el porcentaje de suscriptores que hacen al menos un clic,
**para** evaluar si el resumen aporta suficiente valor.

**Criterios de aceptación**
- La métrica cuenta suscriptores confirmados y activos.
- Un suscriptor cuenta una vez aunque haga varios clics en el mismo periodo.
- No se utiliza un píxel de seguimiento.
- Se puede calcular la interacción diaria, semanal y mensual.
- El objetivo inicial es que al menos el 50 % haga al menos un clic.
- Los datos personales necesarios no se exponen en la interfaz pública.

**Prioridad:** Media
