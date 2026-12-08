# Sprint 5 - Preferencias de entrega y valoración
Objective: completar control de entrega, pausa y votos privados sin cambiar las frecuencias a otras opciones.
Branch: sprint5-delivery-votes
Delivery strategy: ask-on-risk

## Specs

S1. Mantener las opciones de frecuencia `daily`, `weekly` y `monthly`.
S2. La API de preferencias debe devolver la próxima entrega calculada y el estado de pausa actual.
S3. El usuario puede pausar temporalmente el resumen, consultar el estado y reactivarlo sin eliminar sus preferencias.
S4. El planificador y el worker no deben crear ni enviar un digest mientras el usuario esté pausado.
S5. El usuario puede votar una noticia como útil o no útil, cambiar el voto y retirarlo.
S6. Los votos influyen en el ranking futuro con un peso limitado y nunca excluyen fuentes ni categorías completas.
S7. Los votos son privados y solo el usuario propietario puede leerlos, escribirlos o retirarlos.
S8. Las operaciones por correo deben usar enlaces temporales o firmados sin exponer datos personales innecesarios.
S9. Validar el comportamiento con pruebas backend y frontend aplicables.

## Tasks

- T1 | S1-S4 | inline | done | GREEN: backend 32 tests, frontend 34 tests, full build
- T2 | S5-S7 | inline | done | GREEN: Prisma model, authenticated API, private ownership and limited ranking adjustment
- T3 | S8 | inline | done | GREEN: HMAC-SHA256 temporary actions embedded in digest emails
- T4 | S9 | inline | done | GREEN: backend suite, frontend suite and full build

## Log

L1. "creo que nos toca implementar el sprint 5 de @plan-implementacion.md"
L2. "la frecuencia está bien como está, diaria-semanal y mensual. implementa sprint 5"
L3. Alcance confirmado: conservar exactamente `daily`, `weekly` y `monthly`; implementar preferencia de próxima entrega, pausa, votos privados, influencia limitada en ranking y enlaces seguros.
L4. Verificado: backend 11 archivos / 32 tests; frontend 10 archivos / 34 tests; build completo backend y frontend correcto.
