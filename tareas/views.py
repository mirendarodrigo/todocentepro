from rest_framework import viewsets
from .models import Tarea
from .serializers import TareaSerializer
from rest_framework.response import Response
from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from django.db.models import Count

@login_required(login_url='login')
def index(request):
    tareas = Tarea.objects.filter(user=request.user)

  
    por_estado = list(
        Tarea.objects.filter(user=request.user)
        .values('estado')
        .annotate(total=Count('estado'))
    )


    por_categoria = list(
        Tarea.objects.filter(user=request.user)
        .values('categoria')
        .annotate(total=Count('categoria'))
    )

   
    total_tareas = tareas.count()


    estados_posibles = ['todo', 'doing', 'done']
    por_estado_dict = {e['estado']: e['total'] for e in por_estado}
    por_estado_completo = [{'estado': e, 'total': por_estado_dict.get(e, 0)} for e in estados_posibles]


    categorias_posibles = ['correccion', 'planificacion', 'documentacion', 'reunion', 'otro']
    por_categoria_dict = {c['categoria']: c['total'] for c in por_categoria}
    por_categoria_completo = [{'categoria': c, 'total': por_categoria_dict.get(c, 0)} for c in categorias_posibles]

    return render(request, 'tareas/index.html', {
        'tareas': tareas,
        'total_tareas': total_tareas,
        'por_estado': por_estado_completo,
        'por_categoria': por_categoria_completo
    })


# ViewSet para API
class TareaViewSet(viewsets.ModelViewSet):
    serializer_class = TareaSerializer
    queryset = Tarea.objects.all()

    def get_queryset(self):
        userId = self.request.query_params.get("userId")
        if userId:
            return Tarea.objects.filter(user__id=userId)
        return Tarea.objects.none()
