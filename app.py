from flask import Flask, jsonify, render_template, request

from logica import (
    posicion_bala_en_tiempo,
    posicion_mono_en_tiempo,
    simular_disparo,
)


app = Flask(__name__)


def leer_numero(datos, campo):
    valor = datos.get(campo)
    if valor is None or valor == "":
        raise ValueError(f"El campo '{campo}' es obligatorio.")
    try:
        return float(valor)
    except (TypeError, ValueError):
        raise ValueError(f"El campo '{campo}' debe ser numérico.")


def construir_muestras(x_disparo, y_disparo, x_mono, y_mono, v0, angulo, tiempo):
    pasos = 80
    instantes = [0] if tiempo == 0 else [(tiempo * i) / pasos for i in range(pasos + 1)]

    muestras = []
    for t in instantes:
        bala_x, bala_y = posicion_bala_en_tiempo(x_disparo, y_disparo, v0, angulo, t)
        mono_x, mono_y = posicion_mono_en_tiempo(x_mono, y_mono, t)
        muestras.append(
            {
                "t": t,
                "bala": {"x": bala_x, "y": bala_y},
                "mono": {"x": mono_x, "y": mono_y},
            }
        )
    return muestras


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/simular")
def simular():
    datos = request.get_json(silent=True) or {}

    try:
        x_disparo = leer_numero(datos, "x_disparo")
        y_disparo = leer_numero(datos, "y_disparo")
        x_mono = leer_numero(datos, "x_mono")
        y_mono = leer_numero(datos, "y_mono")
        v0 = leer_numero(datos, "v0")

        if v0 <= 0:
            return jsonify({"error": "La velocidad inicial debe ser mayor que cero."}), 400

        if x_disparo == x_mono and y_disparo == y_mono:
            return (
                jsonify(
                    {
                        "error": "La posición del disparo y la posición inicial del mono no deben ser iguales."
                    }
                ),
                400,
            )

        resultado = simular_disparo(x_disparo, y_disparo, x_mono, y_mono, v0)
        muestras = construir_muestras(
            x_disparo,
            y_disparo,
            x_mono,
            y_mono,
            v0,
            resultado["angulo"],
            resultado["tiempo"],
        )

        return jsonify(
            {
                "inputs": {
                    "x_disparo": x_disparo,
                    "y_disparo": y_disparo,
                    "x_mono": x_mono,
                    "y_mono": y_mono,
                    "v0": v0,
                },
                "resultado": {
                    "angulo": resultado["angulo"],
                    "tiempo": resultado["tiempo"],
                    "bala": {
                        "x": resultado["bala"][0],
                        "y": resultado["bala"][1],
                    },
                    "mono": {
                        "x": resultado["mono"][0],
                        "y": resultado["mono"][1],
                    },
                },
                "muestras": muestras,
            }
        )
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


if __name__ == "__main__":
    app.run(debug=True)
