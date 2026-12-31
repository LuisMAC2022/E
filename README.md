# Los duelistas · Galería 3D

Abre [galeria.html](galeria.html) o elige **Ver modelos 3D** en la mesa. Mueve el control para girar los dos retratos. [Archivo visual](Archivo-visual.md) reúne las 31 referencias y separa las ediciones de las decisiones de diseño.

![Vista de los duelistas en la arena](duelistas.jpg)

# Arena 3D · Observatorio del Eclipse

Extrae todo el ZIP y abre index.html. Pulsa «Probar siguiente hechizo» para recorrer ocho escenas o «Ver partida automática» para observar cómo responde la arena a las cartas. Consulta Recursos-E.md para revisar los recursos, las decisiones y el ritmo. La prueba adicional node prueba-arena.cjs requiere @napi-rs/canvas.

# Emmerlaüs en español

[Inventario bilingüe](inventario.html) de 78 entradas y 100 ejemplares. Las fuentes se enlazan en el inventario. La edición de 1996 queda pendiente de cotejo físico.

## Mesa local

Conserva juntos index.html, estilo.css, dados.js, escena.js, taller.js, arena.js, director.js, mesa.js, galeria.html e inventario.html. Abre index.html en un navegador o publica main desde la raíz en GitHub Pages. De 2 a 10 personas comparten un dispositivo por turnos. La partida se guarda en localStorage. El relevo oculta las manos, pero cualquiera con acceso al dispositivo puede ver el estado.

La variante de prueba usa ocho tipos de carta y efectos propios. No reproduce el mazo histórico. Las reglas están en «Cómo jugar». Los cambios de pestaña y las partidas simultáneas en varias ventanas no se sincronizan.

## Pruebas

Ejecuta `node prueba.cjs` para verificar los recuentos y simular partidas de 2 y 10 personas. La prueba de interfaz `node check.cjs` requiere Playwright con Chromium instalado.

## Espectador y dados

Elige de 2 a 10 magos y pulsa «Ver partida automática». Los bots priorizan curarse por debajo de 30 de vida, subir de poder y atacar a un rival vivo al azar. Anulan si pueden. Al pausar se completa la acción en curso. Puedes seguir manualmente o reanudar el modo automático. Tras recargar, la partida se abre en modo manual.

El motor de dados.js integra movimiento y rotación en 3D a 120 pasos por segundo. La orientación y el impulso iniciales son aleatorios. Se calcula el contacto de los vértices con el suelo, con una inercia escalar aproximada, límites de mesa y colisiones esféricas entre dados. La simulación termina al asentarse o tras cinco segundos físicos, ajustando la cara más horizontal al plano. escena.js proyecta la trayectoria sobre Canvas y respeta la preferencia de reducir movimiento.

Cada mago comparte desgaste y encantamiento entre sus dados. La tabla effects en dados.js define nombre, desplazamiento del centro de masa hacia la cara máxima, restitución, fricción y tono. Los cambios de probabilidad surgen del movimiento. No hay porcentajes fijos. Las fisuras modelan un cambio de equilibrio y de superficie, sin separar el dado en fragmentos.

La escala de daño se basa en los 50 puntos de vida iniciales. Hasta el 10 % es leve, hasta el 20 % es medio y por encima es alto. El indicador se satura al 30 % y la cifra conserva el daño completo. Los umbrales están en impact en mesa.js.

## El primer duelo

Desde el menú inicial elige **Ver prólogo** o abre [prologo.html](prologo.html) junto con taller.js y prologo.js. Son seis planos de seis segundos con texto en español, sin audio ni descargas. Puedes pausar, desplazarte por la secuencia, repetirla o volver a la mesa. Con movimiento reducido comienza en pausa. Sin WebGL se conserva el relato sobre el fondo animado.

La historia de los libros rúnicos y la forja pertenece al prólogo de esta variante. La reparación y la ruptura se muestran en la historia y no cambian las reglas de la mesa. Los nuevos duelistas llevan máscaras originales de cobre y jade. Como contexto se consultó [Créations Chaos](https://creationschaos.com/). No se incluyen imágenes ni modelos descargados.

Para editar las mallas en Blender, abre [maga.glb](maga.glb) o [mago.glb](mago.glb). Para regenerarlas, ejecuta `node exportar.cjs` desde la raíz. Genera o reemplaza maga.glb y mago.glb en el directorio actual. Importa como glTF 2.0. Cada figura tiene cabeza, túnica y dos brazos con pivotes de hombro y colores por vértice. La iluminación y la animación se ejecutan en prologo.js. El navegador genera las mallas directamente desde taller.js y no necesita los GLB.

