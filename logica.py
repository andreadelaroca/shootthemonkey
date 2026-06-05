from math import atan2, cos, degrees, pow, radians, sin, sqrt

g = 9.8


# altura en la caída libre
def mono_caida_libre(h, t):
    return h - 1 / 2 * g * pow(t, 2)


# componente x de la bala
def compx_bala(v0, ang, t):
    return v0 * cos(radians(ang)) * t


# componente y de la bala en función de la altura
def compy_bala(v0, ang, t):
    return v0 * sin(radians(ang)) * t - 1 / 2 * (g * pow(t, 2))


# arcotangente para calcular el ángulo de disparo
def angulo_disparo(x_disparo, y_disparo, x_mono, y_mono):
    return degrees(atan2(y_mono - y_disparo, x_mono - x_disparo))


def distancia_entre_puntos(x1, y1, x2, y2):
    return sqrt(pow(x2 - x1, 2) + pow(y2 - y1, 2))


def tiempo_de_impacto(x_disparo, y_disparo, x_mono, y_mono, v0):
    return distancia_entre_puntos(x_disparo, y_disparo, x_mono, y_mono) / v0


def posicion_mono_inicial(x_mono, y_mono):
    return x_mono, y_mono


def posicion_mono_en_tiempo(x_mono, y_mono, t):
    return x_mono, mono_caida_libre(y_mono, t)


def posicion_bala_en_tiempo(x_disparo, y_disparo, v0, ang, t):
    return x_disparo + compx_bala(v0, ang, t), y_disparo + compy_bala(v0, ang, t)


def simular_disparo(x_disparo, y_disparo, x_mono, y_mono, v0):
    ang = angulo_disparo(x_disparo, y_disparo, x_mono, y_mono)
    t = tiempo_de_impacto(x_disparo, y_disparo, x_mono, y_mono, v0)
    bala_x, bala_y = posicion_bala_en_tiempo(x_disparo, y_disparo, v0, ang, t)
    mono_x, mono_y = posicion_mono_en_tiempo(x_mono, y_mono, t)

    return {
        "angulo": ang,
        "tiempo": t,
        "bala": (bala_x, bala_y),
        "mono": (mono_x, mono_y),
    }


def pedir_numero(mensaje):
    while True:
        try:
            return float(input(mensaje))
        except ValueError:
            print("Ingresa un número válido.")


def main():
    print("Simulación del disparo al mono")
    x_disparo = pedir_numero("Posición X del disparo: ")
    y_disparo = pedir_numero("Posición Y del disparo: ")
    x_mono = pedir_numero("Posición X del mono: ")
    y_mono = pedir_numero("Posición Y del mono: ")
    v0 = pedir_numero("Velocidad inicial de la bala: ")

    if v0 <= 0:
        print("La velocidad inicial debe ser mayor que cero.")
        return

    resultado = simular_disparo(x_disparo, y_disparo, x_mono, y_mono, v0)

    print(f"Ángulo de disparo: {resultado['angulo']:.2f} grados")
    print(f"Tiempo de impacto: {resultado['tiempo']:.2f} s")
    print(
        f"Posición de la bala al impacto: ({resultado['bala'][0]:.2f}, {resultado['bala'][1]:.2f})"
    )
    print(
        f"Posición del mono al impacto: ({resultado['mono'][0]:.2f}, {resultado['mono'][1]:.2f})"
    )


if __name__ == "__main__":
    main()
