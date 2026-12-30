# Emmerlaüs en español

[Inventario bilingüe](inventario.html) de 78 entradas y 100 ejemplares. Las fuentes se enlazan en el inventario. La edición de 1996 queda pendiente de cotejo físico.

## Mesa local

Abre index.html junto a mesa.js en un navegador o publica main desde la raíz en GitHub Pages. De 2 a 10 personas comparten un dispositivo por turnos. La partida se guarda en localStorage. El relevo oculta las manos, pero cualquiera con acceso al dispositivo puede ver el estado.

La variante de prueba usa ocho tipos de carta y efectos propios. No reproduce el mazo histórico. Las reglas están en «Cómo jugar». Los cambios de pestaña y las partidas simultáneas en varias ventanas no se sincronizan.

## Pruebas

Ejecuta `node prueba.cjs` para verificar los recuentos y simular partidas de 2 y 10 personas. La prueba de interfaz `node check.cjs` requiere Playwright con Chromium instalado.
