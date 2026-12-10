# Mejora integral UX de TechNews

Objetivo: convertir TechNews en una experiencia editorial coherente, con navegación responsive, feedback personalizado y preferencias más simples. Branch actual. Estrategia: unidades locales por fase y validación incremental.

## Specs

S1. "como puedo mejorar esta app"
S2. Unificar identidad visual y navegación responsive con una sola estructura de shell.
S3. Mostrar primero contenido y reducir el masthead de la homepage; añadir filtros y refresco útil.
S4. Conectar votos útil/no útil al ranking personalizado existente.
S5. Simplificar onboarding y perfil por pasos y secciones claras.
S6. Validar accesibilidad, responsive, bundle inicial, E2E y build.

## Tasks

- T1 | S2 | inline | completed | Sistema visual, shell de marca y menú responsive.
- T2 | S3 | inline | completed | Portada compacta con filtros, refresco y CTA de intereses.
- T3 | S4 | inline | completed | Feedback útil/no útil conectado al feed y API existente.
- T4 | S5 | inline | completed | Onboarding guiado y perfil dividido por secciones.
- T5 | S6 | inline | completed | Lazy loading, suites, build y revisión visual desktop/móvil.

## Log

L1. Usuario: "como puedo mejorar esta app"
L2. Se auditó homepage, auth, onboarding, perfil, navegación y CSS. El plan prioriza shell/editorial, feedback, preferencias y validación.
L3. Plan aprobado. Comienza implementación por T1.
L4. T1-T4 completadas con pruebas focalizadas. La homepage entra antes al contenido, la navegación colapsa a menú móvil, el feed permite feedback y el onboarding usa tres pasos.
L5. T5 completada: 49/49 tests backend, 46/46 tests frontend, build completo correcto y revisión visual de homepage/perfil a 1440px y 390px sin overflow. El bundle principal bajó de 652 KB a 591 KB con lazy loading; Vite mantiene un aviso no bloqueante por superar 500 KB.
