/* ----- CONFIG ----------------------------------------------------------------- */
// endpoints Django (ajustalos si los tuviste en otra ruta)
const toDocenteBack = "/api/tareas"; // GET ?userId=UID, POST /api/tareas/, PUT /api/tareas/<id>/, DELETE /api/tareas/<id>/?userId=UID

/* ----- Helpers CSRF (necesario para Django) ---------------------------------- */
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
}
const csrftoken = getCookie('csrftoken');

/* ----- Datos y elementos DOM (sin cambios) ----------------------------------- */
const valueOpt = {
    correccion: ["Exámenes", "Trabajo Practico", "Carpetas/Cuadernos"],
    planificacion: ["Examen", "Trabajo Practico", "Clases", "Planificacion de Catedra", "Actos Institucionales", "Salidas Educativas"],
    documentacion: ["Solicitar", "Presentar", "Revisar"],
    reunion: ["Equipo Docente", "Directivos", "Padres", "Cita Particular"],
    otro: []
};

const selectCat = document.getElementById("categorias");
const selectSub = document.getElementById("subCat");
const otrosInput = document.getElementById("otro");
const instInput = document.getElementById("institucion");
const cursoInput = document.getElementById("curso");
const comentarioInput = document.getElementById("comentario");
const primerColumna = document.getElementById("firstColumn");
const segundaColumna = document.getElementById("secondColumn");
const tercerColumna = document.getElementById("thirdColumn");
const mainBtn = document.getElementById("botonPrincipal");
const modal = document.getElementById("modal");
const addBtn = document.getElementById("add");
const cancelBtn = document.getElementById("cancel");
const taskColumn = document.getElementById("taskColumns");
const global = document.querySelector(".global");

const read = localStorage.getItem("saved");
const recuperado = JSON.parse(read);
const toSave = []; // almacenamiento local en memoria

// usuario (Firebase)
const usuarioLocal = JSON.parse(localStorage.getItem("todocenteUser"));
let usuarioRegistrado = false;
let registroId = null;
if (usuarioLocal && usuarioLocal.uid) {
    usuarioRegistrado = true;
    registroId = usuarioLocal.uid;
} else {
    usuarioRegistrado = false;
}

/* ----- Eventos --------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    cargarTareas();
});

mainBtn.addEventListener("click", () => {
    modal.classList.remove("hidden");
    global.classList.add("blur");
});

selectCat.addEventListener("change", cargarSelect);
selectSub.addEventListener("change", () => instInput.focus());
otrosInput.addEventListener("keydown", (e) => { if (e.key === "Enter") instInput.focus(); });
instInput.addEventListener("keydown", (e) => { if (e.key === "Enter") cursoInput.focus(); });
cursoInput.addEventListener("keydown", (e) => { if (e.key === "Enter") comentarioInput.focus(); });
comentarioInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addBtn.focus(); } });

addBtn.addEventListener("click", agregarTarea);
cancelBtn.addEventListener("click", () => {
    resetForm();
    modal.classList.add("hidden");
    global.classList.remove("blur");
});

/* ----- Formularios / UI helpers ---------------------------------------------- */
function cargarSelect() {
    const clave = selectCat.value;
    if (!clave) {
        selectSub.disabled = true;
    } else { selectSub.disabled = false; }

    if (clave === "otro") {
        selectSub.style.display = "none";
        otrosInput.style.display = "block";
        otrosInput.focus();
    } else {
        otrosInput.style.display = "none";
        selectSub.style.display = "block";
    }

    selectSub.innerHTML = "";
    const caratula = document.createElement("option");
    caratula.textContent = "Opciones";
    selectSub.appendChild(caratula);
    caratula.selected = true;
    caratula.disabled = true;

    (valueOpt[clave] || []).forEach(opt => {
        const opcion = document.createElement("option");
        opcion.textContent = opt;
        selectSub.appendChild(opcion);
    });
}

function validarFormulario() {
    const categoriaSeleccionada = selectCat.value;
    const subcategoriaSeleccionada = selectCat.value === "otro" ? otrosInput.value.trim() : selectSub.value;

    if (!categoriaSeleccionada) {
        alert("Por favor, seleccioná una categoría.");
        return false;
    }
    if (!subcategoriaSeleccionada || subcategoriaSeleccionada === "Opciones" || subcategoriaSeleccionada === "Subcategoría") {
        alert("Por favor, seleccioná o escribí una subcategoría.");
        return false;
    }
    return true;
}

function normalizarFormulario() {
    if (instInput.value.trim() === "") instInput.value = "--";
    if (cursoInput.value.trim() === "") cursoInput.value = "--";
    if (comentarioInput.value.trim() === "") comentarioInput.value = "--";
}

/* ----- CRUD backend (Django) ------------------------------------------------- */

async function fetchTasksFromBackend() {
    try {
        const url = `${toDocenteBack}?userId=${encodeURIComponent(registroId)}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("Error al obtener tareas desde backend");
        const tareas = await response.json();
        return Array.isArray(tareas) ? tareas : [];
    } catch (error) {
        console.error(error);
        return [];
    }
}

async function saveTaskToBackend(tareaObjeto) {
    try {
        const response = await fetch(toDocenteBack + "/", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-CSRFToken": csrftoken },
            body: JSON.stringify({ ...tareaObjeto, userId: registroId }),
        });
        if (!response.ok) throw new Error("Error al guardar tarea en backend");
        const data = await response.json();
        // normalizamos id/ _id / pk
        tareaObjeto.id = data.id || data._id || data.pk || tareaObjeto.id;
        tareaObjeto._id = tareaObjeto.id;
        return data;
    } catch (error) {
        console.error(error);
        return null;
    }
}

async function actualizarBackend(tareaObjeto) {
    try {
        const id = tareaObjeto.id || tareaObjeto._id;
        const response = await fetch(`${toDocenteBack}/${encodeURIComponent(id)}/`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", "X-CSRFToken": csrftoken },
            body: JSON.stringify(tareaObjeto),
        });
        if (!response.ok) throw new Error("Error al actualizar tarea en backend");
        const data = await response.json();
        // actualizar id por si cambió
        tareaObjeto.id = data.id || data._id || data.pk || tareaObjeto.id;
        tareaObjeto._id = tareaObjeto.id;
        return data;
    } catch (error) {
        console.error(error);
        return null;
    }
}

async function deleteTaskFromBackend(tareaId) {
    try {
        const response = await fetch(`${toDocenteBack}/${encodeURIComponent(tareaId)}/?userId=${encodeURIComponent(registroId)}`, {
            method: "DELETE",
            headers: { "X-CSRFToken": csrftoken },
        });
        if (!response.ok) throw new Error("Error al eliminar tarea en backend");
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

/* ----- Lógica local / UI ----------------------------------------------------- */

async function agregarTarea(event) {
    event.preventDefault();

    // Obtener datos del formulario
    const categoria = document.getElementById('categoria').value;
    const subcategoria = document.getElementById('subcategoria').value;
    const estado = document.getElementById('estado').value;
    const institucion = document.getElementById('institucion').value;
    const curso = document.getElementById('curso').value;

    // Validar campos mínimos
    if (!categoria || !subcategoria) {
        alert("Debes completar categoría y subcategoría");
        return;
    }

    // Construir objeto tarea
    const nuevaTarea = {
        categoria,
        subcategoria,
        estado,
        institucion,
        curso,
        user: registroId  // id del usuario logueado
    };

    try {
        // POST al backend
        const response = await fetch(toDocenteBack, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevaTarea)
        });

        if (!response.ok) throw new Error("Error al agregar tarea");

        // Limpiar formulario
        event.target.reset();

        // Refrescar dashboard (cards + gráficos)
        cargarTareasDashboard();

    } catch (error) {
        console.error("Error agregando tarea:", error);
        alert("No se pudo agregar la tarea. Revisa la consola.");
    }
}

// Asignar submit del formulario
document.getElementById('formTarea').addEventListener('submit', agregarTarea);


    if (!validarFormulario()) return;
    normalizarFormulario();

    const { tarjeta, tareaObjeto } = crearTarjeta();
    primerColumna.appendChild(tarjeta);
    taskColumn.classList.remove("hidden");
    modal.classList.add("hidden");
    global.classList.remove("blur");

    moverTarea(tarjeta, tareaObjeto.estado);

    if (usuarioRegistrado) {
        tareaObjeto.userId = registroId;
        const respuesta = await saveTaskToBackend(tareaObjeto);
        if (respuesta) {
            // asignamos id devuelto por backend si existe
            tareaObjeto.id = respuesta.id || respuesta._id || respuesta.pk || tareaObjeto.id;
            tareaObjeto._id = tareaObjeto.id;
            tarjeta.dataset.id = tareaObjeto.id;
        }
    }

    toSave.push(tareaObjeto);
    localStorage.setItem("saved", JSON.stringify(toSave));

    resetForm();
    cargarTareasDashboard();
    modal.dataset.editandoId = "";


function resetForm() {
    selectCat.value = "";
    selectSub.innerHTML = '<option disabled selected>Subcategoría</option>';
    otrosInput.value = "";
    instInput.value = "";
    cursoInput.value = "";
    comentarioInput.value = "";
    otrosInput.style.display = "none";
    selectSub.style.display = "block";
    selectSub.disabled = true;
}

function crearTarjeta() {
    const tarjeta = document.createElement("li");
    tarjeta.classList.add("tarea");
    const categoriaTexto = selectCat.options[selectCat.selectedIndex].text;

    const tareaObjeto = {
        id: Date.now(),
        categoria: selectCat.value,
        subcategoria: selectCat.value === "otro" ? otrosInput.value : selectSub.value,
        institucion: instInput.value,
        curso: cursoInput.value,
        comentario: comentarioInput.value,
        estado: "todo"
    };

    tarjeta.innerHTML = `<strong>${categoriaTexto} ${tareaObjeto.subcategoria}</strong><br>
        <i class="fa-duotone fa-solid fa-school ins"></i> : ${tareaObjeto.institucion} <br>
        <i class="fa-solid fa-chalkboard-user cur"></i> : ${tareaObjeto.curso} <br>
        <i class="fa-solid fa-comment com"></i>     : ${tareaObjeto.comentario}
        <div class="dropDown">
        <button><i class="fa-solid fa-pen-to-square editIcon"></i></button>
        <button><i class="fa-solid fa-arrow-left izqIcon"></i></button>
        <button><i class="fa-solid fa-arrow-right derIcon"></i></button>
        <button><i class="fa-regular fa-trash-can deleteIcon"></i></button>
        </div>`;

    tarjeta.querySelector(".deleteIcon").addEventListener("click", () => { eliminarTarea(tarjeta) });
    tarjeta.querySelector(".editIcon").addEventListener("click", () => editarTarea(tarjeta));
    tarjeta.querySelector(".izqIcon").addEventListener("click", () => moverTarea(tarjeta, "izquierda"));
    tarjeta.querySelector(".derIcon").addEventListener("click", () => moverTarea(tarjeta, "derecha"));

    tarjeta.dataset.id = tareaObjeto.id;
    return { tarjeta, tareaObjeto };
}

function eliminarTarea(tarjeta) {
    const idTarea = tarjeta.dataset.id;
    tarjeta.remove();

    const indice = toSave.findIndex(t => (t.id == idTarea || t._id == idTarea));
    if (indice !== -1) {
        const tareaEliminada = toSave[indice];
        toSave.splice(indice, 1);

        if (usuarioRegistrado && tareaEliminada.id) {
            deleteTaskFromBackend(tareaEliminada.id);
        } else {
            localStorage.setItem("saved", JSON.stringify(toSave));
        }
    }
}

function crearTarjetaDesdeDatos(tareaObjeto) {
    const tarjeta = document.createElement("li");
    tarjeta.classList.add("tarea");

    const categoriaTexto = (tareaObjeto.categoria || "").charAt(0).toUpperCase() + (tareaObjeto.categoria || "").slice(1);

    tarjeta.innerHTML = `<strong>${categoriaTexto} / ${tareaObjeto.subcategoria}</strong><br>
        <i class="fa-duotone fa-solid fa-school ins"></i> : ${tareaObjeto.institucion} <br>
        <i class="fa-solid fa-chalkboard-user cur"></i> : ${tareaObjeto.curso} <br>
        <i class="fa-solid fa-comment com"></i>     : ${tareaObjeto.comentario}
        <div class="dropDown">
        <button><i class="fa-solid fa-pen-to-square editIcon"></i></button>
        <button><i class="fa-solid fa-arrow-left izqIcon"></i></button>
        <button><i class="fa-solid fa-arrow-right derIcon"></i></button>
        <button><i class="fa-regular fa-trash-can deleteIcon"></i></button>
        </div>`;

    tarjeta.querySelector(".deleteIcon").addEventListener("click", () => { eliminarTarea(tarjeta) });
    tarjeta.querySelector(".editIcon").addEventListener("click", () => editarTarea(tarjeta));
    tarjeta.querySelector(".izqIcon").addEventListener("click", () => moverTarea(tarjeta, "izquierda"));
    tarjeta.querySelector(".derIcon").addEventListener("click", () => moverTarea(tarjeta, "derecha"));

    // fijamos dataset id con prioridad: id (Django), _id (otros backends), fallback id local
    tarjeta.dataset.id = tareaObjeto.id || tareaObjeto._id || tareaObjeto.id;
    return tarjeta;
}

function revisarColumnas() {
    const tareas = taskColumn.querySelectorAll(".columns ul li");
    if (tareas.length === 0) {
        taskColumn.classList.add("hidden");
    }
}

function editarTarea(tarjeta) {
    const id = tarjeta.dataset.id;
    const tarea = toSave.find(t => (t.id == id || t._id == id));
    if (!tarea) return;

    modal.classList.remove("hidden");
    global.classList.add("blur");

    selectCat.value = tarea.categoria;
    cargarSelect();

    if (tarea.categoria === "otro") {
        otrosInput.value = tarea.subcategoria;
        otrosInput.style.display = "block";
        selectSub.style.display = "none";
    } else {
        selectSub.value = tarea.subcategoria;
        otrosInput.style.display = "none";
        selectSub.style.display = "block";
    }

    instInput.value = tarea.institucion === "--" ? "" : tarea.institucion;
    cursoInput.value = tarea.curso === "--" ? "" : tarea.curso;
    comentarioInput.value = tarea.comentario === "--" ? "" : tarea.comentario;

    modal.dataset.editandoId = tarea.id || tarea._id;
}

function acomodarTarea(tarjeta, estado) {
    if (estado === "todo") primerColumna.appendChild(tarjeta);
    else if (estado === "doing") segundaColumna.appendChild(tarjeta);
    else tercerColumna.appendChild(tarjeta);
}

async function moverTarea(tarjeta, direccion) {
    const id = tarjeta.dataset.id;
    const tarea = toSave.find(t => (t.id == id || t._id == id));
    if (!tarea) return;

    const status = ["todo", "doing", "done"];
    let indiceTarea = status.indexOf(tarea.estado);

    if (direccion === "izquierda" && indiceTarea > 0) indiceTarea--;
    else if (direccion === "derecha" && indiceTarea < status.length - 1) indiceTarea++;
    else return;

    tarea.estado = status[indiceTarea];
    acomodarTarea(tarjeta, tarea.estado);
    localStorage.setItem("saved", JSON.stringify(toSave));

    if (usuarioRegistrado && tarea.id) {
        await actualizarBackend(tarea);
    }
}

/* ----- Cargar tareas (local o backend) -------------------------------------- */
async function cargarTareas() {
    toSave.length = 0;
    let tareas = [];

    if (usuarioRegistrado) {
        tareas = await fetchTasksFromBackend();
    } else {
        const read = localStorage.getItem("saved");
        tareas = read ? JSON.parse(read) : [];
    }

    tareas.forEach(t => {
        // normalizamos identificador (Django retorna 'id', otros backends '_id')
        t.id = t.id || t._id || t.pk || t.id;

        if (!["todo", "doing", "done"].includes(t.estado)) t.estado = "todo";

        const tarjeta = crearTarjetaDesdeDatos(t);
        acomodarTarea(tarjeta, t.estado);
        toSave.push(t);
        taskColumn.classList.remove("hidden");
    });

    if (!usuarioRegistrado) {
        localStorage.setItem("saved", JSON.stringify(toSave));
    }
}
// Variables globales para los gráficos
let labelsEstados = [];
let valoresEstados = [];
let labelsCategorias = [];
let valoresCategorias = [];

let chartEstado = null;
let chartCategoria = null;

async function cargarTareasDashboard() {
    try {
        let tareas = [];

        if (usuarioRegistrado) {
            // Usamos los datos locales si ya están en memoria
            tareas = [...toSave];
        } else {
            const read = localStorage.getItem("saved");
            tareas = read ? JSON.parse(read) : [];
        }

        // 2️⃣ Limpiar cards y datos de gráficos
        const contenedorCards = document.querySelector('.cards');
        contenedorCards.innerHTML = '';
        labelsEstados = [];
        valoresEstados = [];
        labelsCategorias = [];
        valoresCategorias = [];

        // 3️⃣ Recorrer tareas
        tareas.forEach(tarea => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.innerHTML = `
                <h3>${tarea.categoria} / ${tarea.subcategoria}</h3>
                <p>Estado: ${tarea.estado}</p>
                <p>Institución: ${tarea.institucion || '--'}</p>
                <p>Curso: ${tarea.curso || '--'}</p>
            `;
            contenedorCards.appendChild(card);

            // --- Gráfico por estado ---
            let idxEstado = labelsEstados.indexOf(tarea.estado);
            if (idxEstado >= 0) valoresEstados[idxEstado]++;
            else {
                labelsEstados.push(tarea.estado);
                valoresEstados.push(1);
            }

            // --- Gráfico por categoría ---
            let idxCat = labelsCategorias.indexOf(tarea.categoria);
            if (idxCat >= 0) valoresCategorias[idxCat]++;
            else {
                labelsCategorias.push(tarea.categoria);
                valoresCategorias.push(1);
            }
        });

        // 4️⃣ Crear/actualizar gráficos (igual que antes)
        if (!chartEstado) {
            chartEstado = new Chart(document.getElementById('graficoEstado'), {
                type: 'doughnut',
                data: {
                    labels: labelsEstados,
                    datasets: [{ data: valoresEstados, backgroundColor: ['#f87171', '#60a5fa', '#34d399'] }]
                }
            });
        } else {
            chartEstado.data.labels = labelsEstados;
            chartEstado.data.datasets[0].data = valoresEstados;
            chartEstado.update();
        }

        if (!chartCategoria) {
            chartCategoria = new Chart(document.getElementById('graficoCategoria'), {
                type: 'bar',
                data: {
                    labels: labelsCategorias,
                    datasets: [{ data: valoresCategorias, backgroundColor: '#60a5fa' }]
                },
                options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
            });
        } else {
            chartCategoria.data.labels = labelsCategorias;
            chartCategoria.data.datasets[0].data = valoresCategorias;
            chartCategoria.update();
        }

    } catch (error) {
        console.error("Error al cargar dashboard:", error);
    }
}


// Llamar la función al iniciar la página
document.addEventListener("DOMContentLoaded", cargarTareasDashboard);
