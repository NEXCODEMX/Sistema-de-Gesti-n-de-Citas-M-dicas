
        let db = {
            medicos: [],
            pacientes: [],
            citas: [],
            horarios: {}
        };
        if (localStorage.getItem('sgcmData')) {
            db = JSON.parse(localStorage.getItem('sgcmData'));
        }
        function guardarDatos() {
            localStorage.setItem('sgcmData', JSON.stringify(db));
            actualizarDashboard();
        }
        function switchTab(tabName) {
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.querySelectorAll('.nav-tab').forEach(tab => {
                tab.classList.remove('active');
            });
            document.getElementById(tabName).classList.add('active');
            event.target.classList.add('active');
            if (tabName === 'medicos') cargarMedicos();
            if (tabName === 'pacientes') cargarPacientes();
            if (tabName === 'citas') cargarCitas();
            if (tabName === 'agenda') cargarAgendaSemanal();
            if (tabName === 'dashboard') actualizarDashboard();
        }
        function abrirModalMedico(id = null) {
            document.getElementById('modalMedico').classList.add('active');
            document.getElementById('alertMedico').innerHTML = '';
            
            if (id) {
                const medico = db.medicos.find(m => m.id === id);
                document.getElementById('tituloModalMedico').textContent = 'Editar Médico';
                document.getElementById('medicoId').value = medico.id;
                document.getElementById('medicoNombre').value = medico.nombre;
                document.getElementById('medicoEspecialidad').value = medico.especialidad;
                document.getElementById('medicoConsultorio').value = medico.consultorio;
            } else {
                document.getElementById('tituloModalMedico').textContent = 'Agregar Médico';
                document.getElementById('medicoId').value = '';
                document.getElementById('medicoNombre').value = '';
                document.getElementById('medicoEspecialidad').value = '';
                document.getElementById('medicoConsultorio').value = '';
            }
        }
        function cerrarModalMedico() {
            document.getElementById('modalMedico').classList.remove('active');
        }
        function guardarMedico(e) {
            e.preventDefault();
            const id = document.getElementById('medicoId').value;
            const medico = {
                id: id || Date.now(),
                nombre: document.getElementById('medicoNombre').value,
                especialidad: document.getElementById('medicoEspecialidad').value,
                consultorio: document.getElementById('medicoConsultorio').value,
                activo: true
            };
            if (id) {
                const index = db.medicos.findIndex(m => m.id == id);
                db.medicos[index] = medico;
            } else {
                db.medicos.push(medico);
                db.horarios[medico.id] = generarHorarioDefault();
            }
            guardarDatos();
            mostrarAlerta('alertMedico', 'Médico guardado exitosamente', 'success');
            setTimeout(() => {
                cerrarModalMedico();
                cargarMedicos();
            }, 1500);
        }
        function generarHorarioDefault() {
            const horario = {};
            const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
            dias.forEach(dia => {
                horario[dia] = {
                    activo: true,
                    inicio: '08:00',
                    fin: '17:00',
                    bloqueados: []
                };
            });
            return horario;
        }
        function cargarMedicos() {
            const tbody = document.querySelector('#tablaMedicos tbody');
            tbody.innerHTML = '';
            db.medicos.forEach(medico => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${medico.id}</td>
                    <td>${medico.nombre}</td>
                    <td>${medico.especialidad}</td>
                    <td>${medico.consultorio}</td>
                    <td><span class="badge ${medico.activo ? 'badge-active' : 'badge-inactive'}">
                        ${medico.activo ? 'Activo' : 'Inactivo'}
                    </span></td>
                    <td>
                        <button class="btn btn-warning" onclick="abrirModalMedico(${medico.id})">✏️</button>
                        <button class="btn btn-danger" onclick="toggleMedico(${medico.id})">
                            ${medico.activo ? 'no' : 'si'}
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
        function toggleMedico(id) {
            const medico = db.medicos.find(m => m.id === id);
            medico.activo = !medico.activo;
            guardarDatos();
            cargarMedicos();
        }
        function buscarMedicos() {
            const search = document.getElementById('searchMedico').value.toLowerCase();
            const tbody = document.querySelector('#tablaMedicos tbody');
            tbody.innerHTML = '';
            const filtered = db.medicos.filter(m => 
                m.nombre.toLowerCase().includes(search) ||
                m.especialidad.toLowerCase().includes(search)
            );
            filtered.forEach(medico => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${medico.id}</td>
                    <td>${medico.nombre}</td>
                    <td>${medico.especialidad}</td>
                    <td>${medico.consultorio}</td>
                    <td><span class="badge ${medico.activo ? 'badge-active' : 'badge-inactive'}">
                        ${medico.activo ? 'Activo' : 'Inactivo'}
                    </span></td>
                    <td>
                        <button class="btn btn-warning" onclick="abrirModalMedico(${medico.id})">✏️</button>
                        <button class="btn btn-danger" onclick="toggleMedico(${medico.id})">
                            ${medico.activo ? 'no' : 'si'}
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
        function abrirModalPaciente(id = null) {
            document.getElementById('modalPaciente').classList.add('active');
            document.getElementById('alertPaciente').innerHTML = '';
            if (id) {
                const paciente = db.pacientes.find(p => p.id === id);
                document.getElementById('tituloModalPaciente').textContent = 'Editar Paciente';
                document.getElementById('pacienteId').value = paciente.id;
                document.getElementById('pacienteNombre').value = paciente.nombre;
                document.getElementById('pacienteTelefono').value = paciente.telefono;
            } else {
                document.getElementById('tituloModalPaciente').textContent = 'Agregar Paciente';
                document.getElementById('pacienteId').value = '';
                document.getElementById('pacienteNombre').value = '';
                document.getElementById('pacienteTelefono').value = '';
            }
        }
        function cerrarModalPaciente() {
            document.getElementById('modalPaciente').classList.remove('active');
        }
        function guardarPaciente(e) {
            e.preventDefault();
            
            const id = document.getElementById('pacienteId').value;
            const paciente = {
                id: id || Date.now(),
                nombre: document.getElementById('pacienteNombre').value,
                telefono: document.getElementById('pacienteTelefono').value
            };

            if (id) {
                const index = db.pacientes.findIndex(p => p.id == id);
                db.pacientes[index] = paciente;
            } else {
                db.pacientes.push(paciente);
            }
            guardarDatos();
            mostrarAlerta('alertPaciente', 'Paciente guardado exitosamente', 'success');
            setTimeout(() => {
                cerrarModalPaciente();
                cargarPacientes();
            }, 1500);
        }
        function cargarPacientes() {
            const tbody = document.querySelector('#tablaPacientes tbody');
            tbody.innerHTML = '';

            db.pacientes.forEach(paciente => {
                const citas = db.citas.filter(c => c.pacienteId === paciente.id);
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${paciente.id}</td>
                    <td>${paciente.nombre}</td>
                    <td>${paciente.telefono}</td>
                    <td>${citas.length}</td>
                    <td>
                        <button class="btn btn-warning" onclick="abrirModalPaciente(${paciente.id})">✏️</button>
                        <button class="btn btn-secondary" onclick="verHistorialPaciente(${paciente.id})">📋 Historial</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
        function buscarPacientes() {
            const search = document.getElementById('searchPaciente').value.toLowerCase();
            const tbody = document.querySelector('#tablaPacientes tbody');
            tbody.innerHTML = '';

            const filtered = db.pacientes.filter(p => 
                p.nombre.toLowerCase().includes(search) ||
                p.telefono.includes(search)
            );
            filtered.forEach(paciente => {
                const citas = db.citas.filter(c => c.pacienteId === paciente.id);
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${paciente.id}</td>
                    <td>${paciente.nombre}</td>
                    <td>${paciente.telefono}</td>
                    <td>${citas.length}</td>
                    <td>
                        <button class="btn btn-warning" onclick="abrirModalPaciente(${paciente.id})">✏️</button>
                        <button class="btn btn-secondary" onclick="verHistorialPaciente(${paciente.id})">📋</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
        function verHistorialPaciente(id) {
            const paciente = db.pacientes.find(p => p.id === id);
            const citas = db.citas.filter(c => c.pacienteId === id);
            let historial = `<h3>Historial de ${paciente.nombre}</h3><ul>`;
            citas.forEach(cita => {
                const medico = db.medicos.find(m => m.id === cita.medicoId);
                historial += `<li>${cita.fecha} ${cita.hora} - ${medico.nombre} (${cita.estado})</li>`;
            });
            historial += '</ul>';
            alert(historial);
        }
        function abrirModalCita(id = null) {
            document.getElementById('modalCita').classList.add('active');
            document.getElementById('alertCita').innerHTML = '';
            const selectMedico = document.getElementById('citaMedico');
            selectMedico.innerHTML = '<option value="">Seleccione un médico</option>';
            db.medicos.filter(m => m.activo).forEach(medico => {
                selectMedico.innerHTML += `<option value="${medico.id}">${medico.nombre} - ${medico.especialidad}</option>`;
            });
            const selectPaciente = document.getElementById('citaPaciente');
            selectPaciente.innerHTML = '<option value="">Seleccione un paciente</option>';
            db.pacientes.forEach(paciente => {
                selectPaciente.innerHTML += `<option value="${paciente.id}">${paciente.nombre}</option>`;
            });
            const hoy = new Date().toISOString().split('T')[0];
            document.getElementById('citaFecha').min = hoy;
            if (id) {
                const cita = db.citas.find(c => c.id === id);
                document.getElementById('tituloModalCita').textContent = 'Editar Cita';
                document.getElementById('citaId').value = cita.id;
                document.getElementById('citaMedico').value = cita.medicoId;
                document.getElementById('citaPaciente').value = cita.pacienteId;
                document.getElementById('citaFecha').value = cita.fecha;
                document.getElementById('citaHora').value = cita.hora;
                document.getElementById('citaMotivo').value = cita.motivo || '';
                cargarHorariosDisponibles();
            } else {
                document.getElementById('tituloModalCita').textContent = 'Agendar Cita';
                document.getElementById('citaId').value = '';
                document.getElementById('citaMedico').value = '';
                document.getElementById('citaPaciente').value = '';
                document.getElementById('citaFecha').value = '';
                document.getElementById('citaHora').value = '';
                document.getElementById('citaMotivo').value = '';
                document.getElementById('horariosDisponibles').innerHTML = '';
            }
        }
        function cerrarModalCita() {
            document.getElementById('modalCita').classList.remove('active');
        }
        function cargarHorariosDisponibles() {
            const medicoId = document.getElementById('citaMedico').value;
            const fecha = document.getElementById('citaFecha').value;
            const citaIdActual = document.getElementById('citaId').value;
            if (!medicoId || !fecha) {
                document.getElementById('horariosDisponibles').innerHTML = '<p>Seleccione un médico y una fecha</p>';
                return;
            }
            const fechaObj = new Date(fecha + 'T00:00:00');
            const diaSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][fechaObj.getDay()];
            const horarioMedico = db.horarios[medicoId] || {};
            const horarioDia = horarioMedico[diaSemana];
            if (!horarioDia || !horarioDia.activo) {
                document.getElementById('horariosDisponibles').innerHTML = '<p>El médico no trabaja este día</p>';
                return;
            }
            const slots = [];
            const [horaInicio, minInicio] = horarioDia.inicio.split(':').map(Number);
            const [horaFin, minFin] = horarioDia.fin.split(':').map(Number);
            let hora = horaInicio;
            let min = minInicio;
            while (hora < horaFin || (hora === horaFin && min < minFin)) {
                const horaStr = `${hora.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
                const ocupado = db.citas.some(c => 
                    c.medicoId == medicoId && 
                    c.fecha === fecha && 
                    c.hora === horaStr && 
                    c.estado !== 'cancelada' &&
                    c.id != citaIdActual
                );
                slots.push({
                    hora: horaStr,
                    ocupado: ocupado
                });
                min += 30;
                if (min >= 60) {
                    hora++;
                    min = 0;
                }
            }
            const container = document.getElementById('horariosDisponibles');
            container.innerHTML = '';
            slots.forEach(slot => {
                const div = document.createElement('div');
                div.className = `time-slot ${slot.ocupado ? 'occupied' : ''}`;
                div.textContent = slot.hora;
                if (!slot.ocupado) {
                    div.onclick = () => seleccionarHorario(slot.hora);
                }
                container.appendChild(div);
            });
        }
        function seleccionarHorario(hora) {
            document.getElementById('citaHora').value = hora;
            document.querySelectorAll('.time-slot').forEach(slot => {
                slot.classList.remove('selected');
                if (slot.textContent === hora) {
                    slot.classList.add('selected');
                }
            });
        }
        function guardarCita(e) {
            e.preventDefault();
            
            const hora = document.getElementById('citaHora').value;
            if (!hora) {
                mostrarAlerta('alertCita', 'Por favor seleccione un horario', 'error');
                return;
            }
            const id = document.getElementById('citaId').value;
            const cita = {
                id: id || Date.now(),
                medicoId: parseInt(document.getElementById('citaMedico').value),
                pacienteId: parseInt(document.getElementById('citaPaciente').value),
                fecha: document.getElementById('citaFecha').value,
                hora: hora,
                motivo: document.getElementById('citaMotivo').value,
                estado: id ? db.citas.find(c => c.id == id).estado : 'pendiente'
            };
            const conflicto = db.citas.some(c => 
                c.medicoId === cita.medicoId && 
                c.fecha === cita.fecha && 
                c.hora === cita.hora && 
                c.estado !== 'cancelada' &&
                c.id != id
            );
            if (conflicto) {
                mostrarAlerta('alertCita', 'Ya existe una cita en ese horario', 'error');
                return;
            }
            if (id) {
                const index = db.citas.findIndex(c => c.id == id);
                db.citas[index] = cita;
            } else {
                db.citas.push(cita);
            }
            guardarDatos();
            mostrarAlerta('alertCita', 'Cita guardada exitosamente', 'success');
            setTimeout(() => {
                cerrarModalCita();
                cargarCitas();
            }, 1500);
        }
        function cargarCitas() {
            const tbody = document.querySelector('#tablaCitas tbody');
            tbody.innerHTML = '';
            const selectFiltro = document.getElementById('filtroCitaMedico');
            selectFiltro.innerHTML = '<option value="">Todos los médicos</option>';
            db.medicos.forEach(medico => {
                selectFiltro.innerHTML += `<option value="${medico.id}">${medico.nombre}</option>`;
            });
            db.citas.sort((a, b) => {
                const fechaA = new Date(a.fecha + ' ' + a.hora);
                const fechaB = new Date(b.fecha + ' ' + b.hora);
                return fechaB - fechaA;
            }).forEach(cita => {
                const medico = db.medicos.find(m => m.id === cita.medicoId);
                const paciente = db.pacientes.find(p => p.id === cita.pacienteId);
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${cita.id}</td>
                    <td>${cita.fecha}</td>
                    <td>${cita.hora}</td>
                    <td>${medico ? medico.nombre : 'N/A'}</td>
                    <td>${paciente ? paciente.nombre : 'N/A'}</td>
                    <td><span class="badge badge-${cita.estado}">${cita.estado}</span></td>
                    <td>
                        ${cita.estado !== 'cancelada' ? `
                            <button class="btn btn-warning" onclick="abrirModalCita(${cita.id})">✏️</button>
                            <button class="btn btn-success" onclick="cambiarEstadoCita(${cita.id}, 'confirmada')">✅</button>
                            <button class="btn btn-danger" onclick="cambiarEstadoCita(${cita.id}, 'cancelada')">❌</button>
                        ` : '<span>Cancelada</span>'}
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
        function filtrarCitas() {
            const medicoFiltro = document.getElementById('filtroCitaMedico').value;
            const estadoFiltro = document.getElementById('filtroCitaEstado').value;
            const tbody = document.querySelector('#tablaCitas tbody');
            tbody.innerHTML = '';
            let citasFiltradas = db.citas;
            if (medicoFiltro) {
                citasFiltradas = citasFiltradas.filter(c => c.medicoId == medicoFiltro);
            }
            
            if (estadoFiltro) {
                citasFiltradas = citasFiltradas.filter(c => c.estado === estadoFiltro);
            }
            citasFiltradas.sort((a, b) => {
                const fechaA = new Date(a.fecha + ' ' + a.hora);
                const fechaB = new Date(b.fecha + ' ' + b.hora);
                return fechaB - fechaA;
            }).forEach(cita => {
                const medico = db.medicos.find(m => m.id === cita.medicoId);
                const paciente = db.pacientes.find(p => p.id === cita.pacienteId);
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${cita.id}</td>
                    <td>${cita.fecha}</td>
                    <td>${cita.hora}</td>
                    <td>${medico ? medico.nombre : 'N/A'}</td>
                    <td>${paciente ? paciente.nombre : 'N/A'}</td>
                    <td><span class="badge badge-${cita.estado}">${cita.estado}</span></td>
                    <td>
                        ${cita.estado !== 'cancelada' ? `
                            <button class="btn btn-warning" onclick="abrirModalCita(${cita.id})">✏️</button>
                            <button class="btn btn-success" onclick="cambiarEstadoCita(${cita.id}, 'confirmada')">✅</button>
                            <button class="btn btn-danger" onclick="cambiarEstadoCita(${cita.id}, 'cancelada')">❌</button>
                        ` : '<span>Cancelada</span>'}
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
        function cambiarEstadoCita(id, estado) {
            const cita = db.citas.find(c => c.id === id);
            cita.estado = estado;
            guardarDatos();
            cargarCitas();
        }
        function cargarAgendaSemanal() {
            const medicoId = document.getElementById('agendaMedico').value;
            const fechaInput = document.getElementById('agendaFecha').value;
            const selectMedico = document.getElementById('agendaMedico');
            if (selectMedico.options.length === 1) {
                db.medicos.filter(m => m.activo).forEach(medico => {
                    selectMedico.innerHTML += `<option value="${medico.id}">${medico.nombre}</option>`;
                });
            }
            if (!medicoId) {
                document.getElementById('calendarioSemanal').innerHTML = '<p>Seleccione un médico para ver su agenda</p>';
                return;
            }
            const fecha = fechaInput ? new Date(fechaInput + 'T00:00:00') : new Date();
            const diaSemana = fecha.getDay();
            const lunes = new Date(fecha);
            lunes.setDate(fecha.getDate() - diaSemana + (diaSemana === 0 ? -6 : 1));
            const calendario = document.getElementById('calendarioSemanal');
            calendario.innerHTML = '';
            calendario.className = 'calendar';
            const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
            for (let i = 0; i < 7; i++) {
                const diaActual = new Date(lunes);
                diaActual.setDate(lunes.getDate() + i);
                const fechaStr = diaActual.toISOString().split('T')[0];
                const dayDiv = document.createElement('div');
                dayDiv.className = 'calendar-day';
                const headerDiv = document.createElement('div');
                headerDiv.className = 'calendar-day-header';
                headerDiv.textContent = `${dias[i]} ${diaActual.getDate()}/${diaActual.getMonth() + 1}`;
                dayDiv.appendChild(headerDiv);
                const citasDia = db.citas.filter(c => 
                    c.medicoId == medicoId && 
                    c.fecha === fechaStr &&
                    c.estado !== 'cancelada'
                ).sort((a, b) => a.hora.localeCompare(b.hora));
                citasDia.forEach(cita => {
                    const paciente = db.pacientes.find(p => p.id === cita.pacienteId);
                    const card = document.createElement('div');
                    card.className = 'appointment-card';
                    card.innerHTML = `
                        <strong>${cita.hora}</strong><br>
                        ${paciente ? paciente.nombre : 'N/A'}
                    `;
                    card.onclick = () => abrirModalCita(cita.id);
                    dayDiv.appendChild(card);
                });
                calendario.appendChild(dayDiv);
            }
        }
        function actualizarDashboard() {
            document.getElementById('totalMedicos').textContent = db.medicos.filter(m => m.activo).length;
            document.getElementById('totalPacientes').textContent = db.pacientes.length;
            const hoy = new Date().toISOString().split('T')[0];
            const citasHoy = db.citas.filter(c => c.fecha === hoy && c.estado !== 'cancelada').length;
            document.getElementById('citasHoy').textContent = citasHoy;
            const inicioSemana = new Date();
            inicioSemana.setDate(inicioSemana.getDate() - inicioSemana.getDay() + 1);
            const finSemana = new Date(inicioSemana);
            finSemana.setDate(inicioSemana.getDate() + 6);
            const citasSemana = db.citas.filter(c => {
                const fecha = new Date(c.fecha);
                return fecha >= inicioSemana && fecha <= finSemana && c.estado !== 'cancelada';
            }).length;
            document.getElementById('citasSemana').textContent = citasSemana;
            const listaCitas = document.getElementById('citasHoyLista');
            const citasHoyData = db.citas.filter(c => c.fecha === hoy && c.estado !== 'cancelada')
                .sort((a, b) => a.hora.localeCompare(b.hora));
            if (citasHoyData.length === 0) {
                listaCitas.innerHTML = '<p>No hay citas programadas para hoy</p>';
            } else {
                listaCitas.innerHTML = '<div class="table-container"><table><thead><tr><th>Hora</th><th>Médico</th><th>Paciente</th><th>Estado</th></tr></thead><tbody>';
                citasHoyData.forEach(cita => {
                    const medico = db.medicos.find(m => m.id === cita.medicoId);
                    const paciente = db.pacientes.find(p => p.id === cita.pacienteId);
                    listaCitas.innerHTML += `
                        <tr>
                            <td>${cita.hora}</td>
                            <td>${medico ? medico.nombre : 'N/A'}</td>
                            <td>${paciente ? paciente.nombre : 'N/A'}</td>
                            <td><span class="badge badge-${cita.estado}">${cita.estado}</span></td>
                        </tr>
                    `;
                });
                listaCitas.innerHTML += '</tbody></table></div>';
            }
        }
        function mostrarAlerta(id, mensaje, tipo) {
            const alert = document.getElementById(id);
            alert.innerHTML = `<div class="alert alert-${tipo}">${mensaje}</div>`;
        }
        document.getElementById('agendaFecha').valueAsDate = new Date();
        actualizarDashboard();
        cargarMedicos();