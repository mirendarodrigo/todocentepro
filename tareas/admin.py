from django.contrib import admin
from .models import Tarea

@admin.register(Tarea)
class TareaAdmin(admin.ModelAdmin):
    list_display = ('id', 'categoria', 'subcategoria', 'estado', 'institucion', 'curso')
    list_filter = ('estado', 'categoria')
