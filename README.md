# Simulador Shoot the Monkey

Proyecto educativo de Física Aplicada que representa visualmente el problema conocido como **Shoot the Monkey**. El objetivo es mostrar por qué una bala que apunta directamente a la posición inicial del mono logra impactarlo aunque el mono comience a caer en el mismo instante del disparo.

## Fundamento teórico

El ejercicio combina dos movimientos bajo la misma aceleración gravitatoria:

- El mono cae en caída libre desde su altura inicial.
- La bala realiza un tiro parabólico desde el punto de disparo.

La altura del mono se calcula como:

```text
y_mono(t) = y_mono_inicial - 1/2 * g * t^2
```

La posición de la bala se calcula separando sus componentes:

```text
x_bala(t) = x_disparo + v0 * cos(angulo) * t
y_bala(t) = y_disparo + v0 * sin(angulo) * t - 1/2 * g * t^2
```

La clave del fenómeno es que tanto la bala como el mono tienen el mismo término vertical de gravedad:

```text
- 1/2 * g * t^2
```

Por eso, si la bala apunta a la posición inicial del mono, ambos “bajan” la misma cantidad durante el mismo intervalo de tiempo y se encuentran en el punto de impacto.

## Lógica de programación

La lógica principal vive en `logica.py`. Este archivo mantiene las funciones matemáticas del ejercicio:

- `angulo_disparo`: calcula el ángulo necesario usando arcotangente.
- `tiempo_de_impacto`: calcula el tiempo con distancia entre puntos dividida entre velocidad inicial.
- `posicion_bala_en_tiempo`: calcula la posición de la bala para un tiempo dado.
- `posicion_mono_en_tiempo`: calcula la posición del mono para un tiempo dado.
- `simular_disparo`: reúne el cálculo del ángulo, tiempo y posiciones finales.

No se agregó lógica física adicional. La aplicación web reutiliza estas funciones para calcular los resultados y para obtener posiciones en distintos instantes de la animación.

## Implementación web

La interfaz está construida con Flask, HTML, CSS y JavaScript:

- `app.py`: servidor Flask con las rutas principales.
- `templates/index.html`: estructura visual del formulario y canvas.
- `static/styles.css`: estilos de la interfaz.
- `static/app.js`: consumo del endpoint, dibujo en canvas y animación.
- `logica.py`: núcleo matemático del proyecto.

El flujo de funcionamiento es:

1. El usuario ingresa las posiciones y la velocidad inicial.
2. El navegador envía los datos a `POST /simular`.
3. Flask valida los datos y llama a `simular_disparo`.
4. Flask genera muestras temporales usando `posicion_bala_en_tiempo` y `posicion_mono_en_tiempo`.
5. JavaScript dibuja el disparo, la caída del mono, la trayectoria de la bala y el punto de impacto.

## Ejecución

Instala las dependencias:

```bash
pip install -r requirements.txt
```

Ejecuta la aplicación:

```bash
python app.py
```

Abre en el navegador:

```text
http://127.0.0.1:5000
```

## Pruebas sugeridas

Caso base:

```python
from logica import simular_disparo

resultado = simular_disparo(0, 0, 10, 5, 20)
print(resultado)
```

La posición final de la bala y del mono debe coincidir prácticamente:

```text
bala ≈ (10.00, 3.47)
mono ≈ (10.00, 3.47)
```

También se debe verificar:

- Si `v0 <= 0`, la web muestra un error.
- Si un campo está vacío o no es numérico, la web muestra un error.
- Si la posición del disparo y del mono son iguales, la web muestra un error.
- La animación coincide con los valores calculados por `logica.py`.

## Alcance del modelo

Este simulador conserva el modelo ideal del ejercicio:

- Sin resistencia del aire.
- Sin viento.
- Sin rebotes.
- Sin colisión con el suelo.
- Sin modificación manual del ángulo.

La visualización es una representación educativa del comportamiento calculado por la lógica existente.
