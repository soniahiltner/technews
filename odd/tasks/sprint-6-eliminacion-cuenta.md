# Sprint 6 - Eliminación de cuenta y datos
Objective: implementar la fase 1 de privacidad de HU-15 sin ampliar todavía rebotes ni observabilidad.
Branch: sprint5-delivery-votes
Delivery strategy: ask-on-risk

## Specs

S1. El usuario autenticado puede solicitar la eliminación desde su perfil con una confirmación explícita.
S2. La solicitud desactiva inmediatamente la cuenta, revoca todas las sesiones y cancela entregas futuras y pendientes.
S3. La cuenta conserva únicamente el estado mínimo necesario para la purga y se elimina definitivamente como máximo a los 30 días.
S4. La purga elimina los datos personales y las relaciones dependientes del usuario sin borrar el catálogo público de noticias.
S5. El planificador y el worker no crean ni envían digests para cuentas desactivadas o con purga vencida.
S6. El endpoint de estado permite confirmar si la solicitud está activa y cuándo vence la purga.
S7. La eliminación y su estado tienen pruebas backend y frontend aplicables.

## Tasks

- T1 | S1-S2-S3-S4-S6 | inline | done | GREEN: backend 36 tests; backend build
- T2 | S5 | inline | done | GREEN: deleted-account scheduler/worker guards and pre-send recheck
- T3 | S7 | inline | done | GREEN: frontend profile test; frontend build

## Log

L1. "implementa la fase 1 y documéntala"
L2. Alcance confirmado: HU-15, eliminación de cuenta y datos. Exclusiones explícitas: rebotes, bajas operativas, observabilidad y despliegue corresponden a fases posteriores.
L3. Riesgo: persistencia y datos personales eliminables, sesión autenticada y bloqueo de entregas.
L4. Corrección posterior a revisión independiente: purga registrada una sola vez al arrancar, inicio de sesión por correo bloqueado para cuentas desactivadas y reconsulta de cuenta inmediatamente antes del envío.
