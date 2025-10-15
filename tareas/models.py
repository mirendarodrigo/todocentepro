from django.db import models
from django.contrib.auth.models import User

class Tarea(models.Model):
    CATEGORIAS = [
        ("correccion", "Corrección"),
        ("planificacion", "Planificación"),
        ("documentacion", "Documentación"),
        ("reunion", "Reunión"),
        ("otro", "Otro"),
    ]
    ESTADOS = [("todo","ToDo"),("doing","Doing"),("done","Done")]

    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    categoria = models.CharField(max_length=50, choices=CATEGORIAS)
    subcategoria = models.CharField(max_length=100)
    institucion = models.CharField(max_length=100, default="--")
    curso = models.CharField(max_length=100, default="--")
    comentario = models.TextField(default="--")
    estado = models.CharField(max_length=10, choices=ESTADOS, default="todo")

    def __str__(self):
        return f"{self.categoria} / {self.subcategoria}"
   