from math import radians, cos, sin, pow 

g = 9.8



def mono_caida_libre(h, t):
    return h - 1/2 * g * pow(t, 2)

def compx_bala(v0, ang, t):
    return v0 * cos(radians(ang)) * t

def compy_bala(v0, ang, t):
    return v0 * sin(radians(ang)) * t - 1/2 * (g * pow(t, 2))
