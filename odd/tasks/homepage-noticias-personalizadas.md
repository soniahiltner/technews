# Homepage con noticias personalizadas

Objetivo: sustituir la homepage vacía por una portada editorial con noticias seleccionadas según los intereses del usuario. Branch actual. Estrategia: feature local y tests backend/frontend.

## Specs

S1. "veo la homepage muy vacía. Creo que estaría bien poner algunas noticias en esta página. Qué me sugieres?"
S2. La portada priorizará noticias según los intereses del usuario.
S3. Se mostrará una noticia destacada y noticias secundarias relacionadas, con estados accesibles de carga, error y vacío.
S4. Pausar el digest no ocultará la homepage y las noticias previamente enviadas podrán aparecer, sin alterar el comportamiento del scheduler.

## Tasks

- T1 | S2, S4 | inline | completed | Feed protegido y opciones de ranking. GREEN: 49 tests y build backend.
- T2 | S1-S3 | inline | completed | Cliente con Zod, Axios y TanStack Query. GREEN: 2 tests y build frontend.
- T3 | S1-S4 | inline | completed | Homepage editorial responsive y copy ES/EN. GREEN: 4 tests, build y revisión visual.
- T4 | S1-S4 | inline | completed | Suites completas, build y revisión visual final.

## Log

L1. Usuario: "veo la homepage [HomePage.tsx] muy vacía. Creo que estaría bien poner algunas noticias en esta página. Qué me sugieres?"
L2. Usuario eligió: noticias personalizadas según los intereses.
L3. Se creó y aprobó un plan de cuatro tareas: feed, cliente frontend, UI editorial y verificación.
L4. T1 completada: `NewsSelectionService` conserva sus defaults de digest y la homepage puede ignorar pausa y noticias ya enviadas. El endpoint `/api/news-feed` devuelve seis candidatos ordenados y resumen en el idioma preferido.
L5. T2 completada: el frontend valida el feed en la frontera, usa el cliente Axios compartido y expone un hook TanStack Query.
L6. T3 completada: masthead editorial, noticia destacada, noticias secundarias y estados de carga/error/vacío. Revisión visual en 1440px y 390px sin overflow.
L7. T4 completada: backend 49/49, frontend 39/39, build completo correcto, revisión visual desktop/móvil y `git diff --check` sin errores.
