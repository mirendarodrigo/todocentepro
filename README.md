ToDocente

ToDocente es una aplicación web diseñada para ayudar a docentes a organizar sus tareas diarias. Permite agregar, editar, eliminar y mover tareas entre columnas de estado: Por hacer, Haciendo, y Terminado. También incluye un dashboard con estadísticas de tareas por estado y categoría.

🔹 Características principales

Gestión de tareas:

Agregar nuevas tareas con categoría, subcategoría, institución, curso y comentario.

Editar tareas existentes.

Eliminar tareas.

Mover tareas entre las columnas Por hacer, Haciendo, y Terminado.

Persistencia de datos:

Las tareas se guardan en localStorage si el usuario no se loguea.

Si el usuario se autentica, las tareas se guardan en el backend (MongoDB o Django API según configuración).

Dashboard de estadísticas:

Gráficos que muestran la cantidad de tareas por estado y por categoría.

(Nota: la conexión del backend con los gráficos no se logró completamente, por lo que los gráficos solo reflejan los datos cargados en localStorage o desde la sesión actual.)

Modal de carga de tareas:

Formulario intuitivo para agregar tareas.

Selects dinámicos según la categoría elegida.

Campo “Otro” para subcategorías personalizadas.

🔹 Requisitos

Navegador moderno con soporte para JavaScript ES6.

Servidor local de Django para correr el backend si se quiere persistencia real.

Python 3.8+ y librerías Django (si se usa backend).

🔹 Cómo usar
1️⃣ Ingreso de usuario

Para probar la app con acceso de usuario, utiliza:

Usuario: User

Contraseña: 123user123

Nota: Esta cuenta está preconfigurada para pruebas y acceso al backend simulado.

2️⃣ Agregar tareas

Haz click en “Agregar tarea”.

Completa el formulario con categoría, subcategoría, institución, curso y comentario.

Presiona Agregar para guardar la tarea.

3️⃣ Editar tareas

Haz click en el icono de lápiz en la tarjeta de la tarea.

Modifica los campos en el modal.

Presiona Agregar para guardar los cambios.

4️⃣ Mover tareas

Usa las flechas izquierda/derecha para mover tareas entre columnas:

Por hacer → Haciendo → Terminado

Terminado → Haciendo → Por hacer

5️⃣ Eliminar tareas

Haz click en el icono de papelera para eliminar una tarea.

🔹 Información técnica

Frontend: HTML, CSS, JavaScript (con Chart.js para gráficos).

Backend: Django + API REST (opcional, permite guardar tareas en base de datos).

Base de datos: MongoDB o Django DB según configuración.

Gráficos: Actualmente solo reflejan los datos cargados en la sesión o localStorage, la integración total con el backend no se completó.